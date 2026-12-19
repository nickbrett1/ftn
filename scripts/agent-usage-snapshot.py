#!/usr/bin/env python3
"""Snapshot per-project goose/agent LLM usage from Phoenix as a static JSON file.

Why this exists
---------------
Phoenix (ryzen:6006, bearer-token auth) and LiteLLM (ryzen:4000) are on the
LAN/tailnet only, so the ftn web app (a Cloudflare Worker) cannot query them.
This script runs on ryzen, where the data already is, and prints one JSON
document to stdout.

The numbers are a frozen snapshot, not a live feed: the output is committed to
the webapp as `webapp/src/lib/data/agent_usage.json`, so the site needs no new
hostname, no credential and no runtime query. Re-run by hand when a fresh
number is wanted, and commit the result again.

What is measured
----------------
goose's LLM calls are attributed to a project through the A2A dispatch span:

    1. a `POST /a2a/{agent_id}` span marks a dispatch; the agent_id is the
       last path segment of its URL;
    2. every goose `chat ...` LLM span whose start_time falls inside that
       dispatch's [start_time, end_time] is attributed to that agent;
    3. agent_id -> project comes from LiteLLM's agent registry
       (`GET /v1/agents`), where devcontainer agents are named `<project>-dev`
       and described "goose in the devcontainer for <project>";
    4. host agents (ryzen-goose, mac-studio-goose, tiny-goose, nas-goose) are
       not project work, so they are reported separately under `host`;
    5. private repos are excluded.

Each agent holds exactly one project — `<project>-dev` — in this build.

Note on the numbers: each LLM call emits THREE spans (`route ...`,
`chat ...`, `POST /v1/chat/completions`). Only `chat ...` carries token
counts, so the query filters on that name; anything else triple-counts.

Attribution is by window geometry, because the goose chat span itself carries
no agent identity (one API key alias `goose`, no user agent, no a2a attrs).
When dispatch windows overlap, the NARROWEST enclosing window wins:

    - in a strict containment chain the inner window is the callee, and the
      caller is blocked in the synchronous A2A call while the callee runs, so
      the inner window is the one making LLM calls;
    - checked against the one independent signal that exists (the trace-root
      `http.user_agent`, host-level and present on ~31% of calls), narrowest
      matched 87/98 ambiguous calls, outermost only 71/98.

Calls claimed by more than one distinct agent are reported in
`attribution.ambiguousCalls`, so the doubt is visible. Note this is a subset
of reportedCalls + excludedCalls + unknownAgentCalls, i.e. of every call a
window claimed.

Phoenix's HTTP API has no SQL endpoint (verified against its openapi.json), so
this walks `GET /v1/projects/{project}/spans` page by page and joins in
Python. A 30-day window is ~25k `chat ...` spans and ~700 dispatch spans, i.e.
tens of pages at 1000 rows.

Every goose call lands in exactly one of four buckets, so the arithmetic is
honest: reported (in a public project or `host` bucket), excluded by a private
repo, unknown agent id, or unattributed (no dispatch window claims it — direct
goose CLI use that bypasses A2A — or its timestamp could not be parsed).

Python 3 standard library only: no third-party package is needed to query
Phoenix or LiteLLM. The optional R2 upload also hand-rolls SigV4, so the
script stays dependency-free.

Configuration (environment):
    PHOENIX_BASE_URL      default http://127.0.0.1:6006
    PHOENIX_API_KEY       bearer for Phoenix (required when auth is on)
    PHOENIX_API_KEY_FILE  read the bearer from a file instead (e.g. a secret
                          bind-mount), used when PHOENIX_API_KEY is not set
    PHOENIX_PROJECT       default `default`
    LITELLM_BASE_URL      default http://127.0.0.1:4000
    LITELLM_MASTER_KEY    bearer for /v1/agents
    LITELLM_MASTER_KEY_FILE  read that bearer from a file instead
    AGENT_USAGE_PRIVATE_REPOS  comma-separated private repo names to exclude;
                          supplied from the environment so the list is not
                          published in this repository
    R2_ENDPOINT           S3 endpoint, https://<account>.r2.cloudflarestorage.com
    R2_BUCKET             default `wdi`
    R2_ACCESS_KEY_ID
    R2_SECRET_ACCESS_KEY
    AGENT_USAGE_DRY_RUN   set to 1 to print instead of uploading

Usage:
    AGENT_USAGE_PRIVATE_REPOS=... PHOENIX_API_KEY_FILE=... \
    LITELLM_MASTER_KEY_FILE=... AGENT_USAGE_DRY_RUN=1 \
        python3 scripts/agent-usage-snapshot.py --days 60 \
        > webapp/src/lib/data/agent_usage.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import hmac
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

# Private repos: their project agents are dropped from the snapshot entirely.
# Supplied by the operator (comma-separated) rather than listed here, so the
# names are not published in this public repository.
def private_repos() -> set[str]:
    raw = _env("AGENT_USAGE_PRIVATE_REPOS") or ""
    return {name.strip() for name in raw.split(",") if name.strip()}

# Host agents carry no project. Kept as a separate bucket so the snapshot is
# honest about how much traffic is host work rather than pretending it is a
# project's.
HOST_AGENTS = {"ryzen-goose", "mac-studio-goose", "tiny-goose", "nas-goose"}

OBJECT_KEY = "agent-usage/snapshot.json"
SOURCE = "phoenix"

PAGE_SIZE = 1000  # Phoenix's maximum; larger is rejected with 422.
GOOSE_ALIAS = "goose"
DISPATCH_SPAN_NAME = "POST /a2a/{agent_id}"

# Look this far before `since` for dispatches: a dispatch that started before
# the window can still be running inside it, and dropping it would make its
# goose calls look unattributed. Longest observed dispatch is ~900 s.
DISPATCH_LOOKBACK = dt.timedelta(hours=2)


def _env(name: str, default: str | None = None) -> str | None:
    return os.environ.get(name, default)


def _secret(name: str, file_var: str | None = None) -> str | None:
    """A secret from the environment, or from a file named by *_FILE.

    The dagu container mounts some credentials as read-only files
    (e.g. /run/secrets/phoenix-api-key) rather than env vars.
    """
    value = os.environ.get(name)
    if value:
        return value
    if file_var:
        path = os.environ.get(file_var)
        if path:
            try:
                with open(path, "r", encoding="utf-8") as handle:
                    text = handle.read().strip()
            except OSError:
                return None
            return text or None
    return None


def _require(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        sys.stderr.write(f"{name} is not set\n")
        raise SystemExit(2)
    return value


def _http_json(url: str, headers: dict[str, str], timeout: int = 120):
    request = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:  # pragma: no cover - network path
        body = error.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"HTTP {error.code} from {url}: {body}") from error


def _attr(span: dict, path: str):
    """Read an attribute by dotted path, tolerating flat or nested storage."""
    attributes = span.get("attributes") or {}
    if path in attributes:
        return attributes[path]
    node = attributes
    for part in path.split("."):
        if not isinstance(node, dict) or part not in node:
            return None
        node = node[part]
    return node


def _to_iso(value) -> str | None:
    """Normalise a span timestamp (ISO string or epoch number) to UTC ISO."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        seconds = float(value)
        if seconds > 1e11:  # milliseconds
            seconds /= 1000.0
        return dt.datetime.fromtimestamp(seconds, tz=dt.timezone.utc).isoformat()
    text = str(value).strip()
    if not text:
        return None
    # fromisoformat only understands a trailing Z from Python 3.11; normalise
    # it so an older interpreter does not silently reject every timestamp.
    if text.endswith(("Z", "z")):
        text = text[:-1] + "+00:00"
    try:
        parsed = dt.datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    return parsed.astimezone(dt.timezone.utc).isoformat()


def _num(value) -> int:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return 0


def fetch_spans(since: str, **filters) -> list[dict]:
    """Fully paginate `GET /v1/projects/{project}/spans` from `since` to now.

    Bounds filter on span start time; `next_cursor` is passed back as `cursor`.
    """
    base = _require("PHOENIX_BASE_URL").rstrip("/")
    project = _env("PHOENIX_PROJECT", "default")
    api_key = _secret("PHOENIX_API_KEY", "PHOENIX_API_KEY_FILE")
    headers = {"accept": "application/json"}
    if api_key:
        headers["authorization"] = f"Bearer {api_key}"

    url = f"{base}/v1/projects/{urllib.parse.quote(project, safe='')}/spans"
    params: dict = {"start_time": since, "limit": PAGE_SIZE, **filters}

    spans: list[dict] = []
    cursor = None
    while True:
        if cursor:
            params["cursor"] = cursor
        else:
            params.pop("cursor", None)
        body = _http_json(f"{url}?{urllib.parse.urlencode(params, doseq=True)}", headers, timeout=180)
        data = body.get("data") or []
        spans.extend(data)
        cursor = body.get("next_cursor")
        if not cursor:
            break
        if len(spans) > 200_000:  # safety valve
            sys.stderr.write("span fetch exceeded 200k cap; stopping\n")
            break
    return spans


def list_agents() -> list[dict]:
    base = _require("LITELLM_BASE_URL").rstrip("/")
    key = _secret("LITELLM_MASTER_KEY") or _secret(
        "LITELLM_API_KEY", "LITELLM_MASTER_KEY_FILE"
    )
    if not key:
        sys.stderr.write("LITELLM_MASTER_KEY or LITELLM_API_KEY must be set\n")
        raise SystemExit(2)
    return _http_json(f"{base}/v1/agents", {"authorization": f"Bearer {key}"})


def project_for_agent(name: str, description: str) -> str | None:
    """Return the project a devcontainer agent belongs to, else None.

    devcontainer agents are named `<project>-dev` and described "goose in the
    devcontainer for <project>". A `<project>-dev` agent whose description does
    not mention the devcontainer is not assumed to be a project (it becomes an
    unknown agent), so a stray name cannot invent a project.
    """
    if name in HOST_AGENTS or not name.endswith("-dev"):
        return None
    lowered = description.lower()
    if "devcontainer" not in lowered:
        return None
    project = name[: -len("-dev")]
    if "devcontainer for" in lowered and project.lower() not in lowered:
        return None
    return project


def _dispatch_agent_id(span: dict) -> str | None:
    """The agent UUID a `POST /a2a/{agent_id}` span dispatched to."""
    target = _attr(span, 'http.target') or _attr(span, 'http.url')
    if not target:
        return None
    path = urllib.parse.urlparse(str(target)).path  # drops any query string
    parts = [part for part in path.strip('/').split('/') if part]
    return parts[-1] if parts else None


def _claim(moment: dt.datetime, dispatches: list) -> tuple[str | None, bool]:
    """Find the dispatch window claiming `moment`.

    Returns (agent_id, ambiguous). The narrowest enclosing window wins — in a
    strict containment chain it is the callee actually executing, and it is
    the most specific claim. Ties are broken deterministically by latest start
    time, then agent id, so pagination order never decides.

    `ambiguous` is True when windows of more than one distinct agent enclose
    the moment, so the caller can expose that doubt.
    """
    matches = [
        (end - start, start, candidate)
        for candidate, start, end in dispatches
        if start <= moment <= end
    ]
    if not matches:
        return None, False
    # Narrowest (smallest duration) first; then latest start; then agent id.
    matches.sort(key=lambda triple: (triple[0], -triple[1].timestamp(), triple[2]))
    ambiguous = len({candidate for _, _, candidate in matches}) > 1
    return matches[0][2], ambiguous


def build_snapshot(days: int) -> dict:
    private = private_repos()
    since = (
        dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    ).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    dispatch_since = (
        dt.datetime.fromisoformat(since.replace("Z", "+00:00")) - DISPATCH_LOOKBACK
    ).replace(microsecond=0).isoformat().replace("+00:00", "Z")

    registry = {
        agent["agent_id"]: agent
        for agent in list_agents()
        if agent.get("agent_id")
    }

    # Dispatch windows: (agent_id, start, end). Containment against each goose
    # call is a linear scan; ~700 windows over ~25k calls is fine.
    dispatches: list[tuple[str, dt.datetime, dt.datetime]] = []
    for span in fetch_spans(dispatch_since, name=DISPATCH_SPAN_NAME):
        agent_id = _dispatch_agent_id(span)
        start = _to_iso(span.get("start_time"))
        end = _to_iso(span.get("end_time"))
        if agent_id and start and end:
            dispatches.append((
                agent_id,
                dt.datetime.fromisoformat(start),
                dt.datetime.fromisoformat(end),
            ))

    goose_spans = fetch_spans(
        since,
        span_kind="LLM",
        attribute=f"litellm.metadata.user_api_key_alias:{GOOSE_ALIAS}",
    )
    # Only `chat ...` spans carry token counts; `route ...` and the POST span
    # have none. Filtering here keeps the counts from being inflated 3x.
    chat_spans = [s for s in goose_spans if str(s.get("name", "")).startswith("chat ")]
    total_goose_calls = len(chat_spans)
    first_call = min(
        (iso for iso in (_to_iso(s.get("start_time")) for s in chat_spans) if iso),
        default=None,
    )

    per_agent_day: dict[tuple[str, str], dict] = {}
    unattributed_calls = 0
    ambiguous_calls = 0
    for span in chat_spans:
        started = _to_iso(span.get("start_time"))
        if not started:
            unattributed_calls += 1
            continue
        moment = dt.datetime.fromisoformat(started)
        day = moment.date().isoformat()

        agent_id, ambiguous = _claim(moment, dispatches)
        if agent_id is None:
            unattributed_calls += 1
            continue
        if ambiguous:
            ambiguous_calls += 1

        prompt = _num(_attr(span, 'llm.token_count.prompt')) or _num(
            _attr(span, 'gen_ai.usage.input_tokens')
        )
        completion = _num(_attr(span, 'llm.token_count.completion')) or _num(
            _attr(span, 'gen_ai.usage.output_tokens')
        )
        slot = per_agent_day.setdefault(
            (agent_id, day),
            {"calls": 0, "prompt_tokens": 0, "completion_tokens": 0}
        )
        slot["calls"] += 1
        slot["prompt_tokens"] += prompt
        slot["completion_tokens"] += completion

    buckets: dict[str, dict] = {}
    reported_calls = 0
    excluded_calls = 0
    unknown_agent_calls = 0

    for (agent_id, day), usage in per_agent_day.items():
        agent = registry.get(agent_id, {})
        name = agent.get("agent_name", agent_id[:8])
        description = (agent.get("agent_card_params") or {}).get("description", "")
        project = project_for_agent(name, description)
        host = name in HOST_AGENTS

        if project and project in private:
            excluded_calls += usage["calls"]
            continue
        if project is None and not host:
            unknown_agent_calls += usage["calls"]
            continue

        bucket_id = project if project else "host"
        bucket = buckets.setdefault(
            bucket_id,
            {"id": bucket_id, "kind": "project" if project else "host", "agents": {}}
        )
        agent_entry = bucket["agents"].setdefault(
            agent_id,
            {
                "agent_id": agent_id,
                "agent_name": name,
                "project": project,
                "days": {}
            }
        )
        agent_entry["days"][day] = dict(usage)
        reported_calls += usage["calls"]

    # Roll agents up into a per-bucket day series so a consumer does not have
    # to walk every agent to draw a chart.
    for bucket in buckets.values():
        series: dict[str, dict] = {}
        for agent in bucket["agents"].values():
            for day, usage in agent["days"].items():
                slot = series.setdefault(
                    day,
                    {"calls": 0, "prompt_tokens": 0, "completion_tokens": 0}
                )
                for key in ("calls", "prompt_tokens", "completion_tokens"):
                    slot[key] += usage[key]
        bucket["days"] = [{"day": day, **series[day]} for day in sorted(series)]
        bucket["totals"] = {
            key: sum(day[key] for day in bucket["days"])
            for key in ("calls", "prompt_tokens", "completion_tokens")
        }

    return {
        "generatedAt": dt.datetime.now(dt.timezone.utc)
        .replace(microsecond=0)
        .isoformat()
        .replace("+00:00", "Z"),
        "windowDays": days,
        "firstCall": first_call,
        "since": since,
        "source": SOURCE,
        "attribution": {
            "method": "a2a-dispatch-window",
            "totalGooseCalls": total_goose_calls,
            "reportedCalls": reported_calls,
            # Calls whose dispatch went to a private repo's agent, dropped on
            # purpose.
            "excludedCalls": excluded_calls,
            # Calls inside a dispatch window whose agent_id is not in the
            # registry — we cannot say which project they belong to.
            "unknownAgentCalls": unknown_agent_calls,
            # goose traffic that bypasses A2A (direct CLI use), or an
            # unparsable timestamp — no dispatch window claims it.
            "unattributedCalls": unattributed_calls,
            # Subset of the calls a window claimed (reported + excluded +
            # unknown): the moment sat inside dispatch windows of more than one
            # agent and the narrowest window was used.
            "ambiguousCalls": ambiguous_calls,
        },
        "excludedPrivateProjects": len(private),
        "buckets": [
            {**bucket, "agents": sorted(bucket["agents"].values(), key=lambda a: a["agent_name"])}
            for bucket in sorted(buckets.values(), key=lambda b: (-b["totals"]["calls"], b["id"]))
        ],
    }


def _sigv4_headers(method: str, url: str, body: bytes) -> dict[str, str]:
    """AWS Signature Version 4 headers for an R2 S3 request.

    Hand-rolled so the script needs no third-party package (the dagu container
    has no boto3). R2 accepts `region = auto`; payload hashing is SHA-256 of
    the body, which is the format the S3 PutObject API expects.
    """
    access_key = _require("R2_ACCESS_KEY_ID")
    secret_key = _require("R2_SECRET_ACCESS_KEY")
    region = "auto"
    service = "s3"

    parsed = urllib.parse.urlparse(url)
    host = parsed.netloc
    canonical_uri = urllib.parse.quote(parsed.path or "/", safe="/~")
    canonical_query = parsed.query  # empty for a plain PUT

    now = dt.datetime.now(dt.timezone.utc)
    amz_date = now.strftime("%Y%m%dT%H%M%SZ")
    date_stamp = now.strftime("%Y%m%d")

    payload_hash = hashlib.sha256(body).hexdigest()
    headers = {
        "host": host,
        "content-type": "application/json",
        "x-amz-content-sha256": payload_hash,
        "x-amz-date": amz_date,
    }
    signed_headers = ";".join(sorted(headers))
    canonical_headers = "".join(
        f"{key}:{headers[key]}\n" for key in sorted(headers)
    )
    canonical_request = "\n".join([
        method,
        canonical_uri,
        canonical_query,
        canonical_headers,
        signed_headers,
        payload_hash,
    ])
    scope = f"{date_stamp}/{region}/{service}/aws4_request"
    string_to_sign = "\n".join([
        "AWS4-HMAC-SHA256",
        amz_date,
        scope,
        hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
    ])

    def _sign(key: bytes, msg: str) -> bytes:
        return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()

    signing_key = _sign(
        _sign(_sign(_sign(f"AWS4{secret_key}".encode("utf-8"), date_stamp), region), service),
        "aws4_request",
    )
    signature = hmac.new(
        signing_key, string_to_sign.encode("utf-8"), hashlib.sha256
    ).hexdigest()

    return {
        "host": host,
        "content-type": "application/json",
        "x-amz-content-sha256": payload_hash,
        "x-amz-date": amz_date,
        "authorization": (
            f"AWS4-HMAC-SHA256 Credential={access_key}/{scope}, "
            f"SignedHeaders={signed_headers}, Signature={signature}"
        ),
    }


def upload(snapshot: dict) -> None:
    """PUT the snapshot to R2 over the S3 API, no third-party packages."""
    endpoint = _require("R2_ENDPOINT").rstrip("/")
    bucket = _env("R2_BUCKET", "wdi")
    body = json.dumps(snapshot, separators=(",", ":")).encode("utf-8")
    key_path = urllib.parse.quote(OBJECT_KEY, safe="/")
    url = f"{endpoint}/{bucket}/{key_path}"

    headers = _sigv4_headers("PUT", url, body)
    request = urllib.request.Request(url, data=body, headers=headers, method="PUT")
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            if response.status not in (200, 201, 204):
                raise SystemExit(
                    f"R2 upload returned HTTP {response.status}: "
                    f"{response.read().decode('utf-8', 'replace')[:500]}"
                )
    except urllib.error.HTTPError as error:  # pragma: no cover - network path
        detail = error.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"R2 upload failed: HTTP {error.code}: {detail}") from error


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=30, help="rolling window in days")
    args = parser.parse_args()

    snapshot = build_snapshot(args.days)

    if _env("AGENT_USAGE_DRY_RUN") == "1":
        json.dump(snapshot, sys.stdout, indent=2)
        sys.stdout.write("\n")
        return 0

    upload(snapshot)
    print(f"wrote {OBJECT_KEY}: {len(snapshot['buckets'])} buckets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
