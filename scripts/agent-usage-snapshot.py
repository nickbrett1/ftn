#!/usr/bin/env python3
"""Snapshot per-project goose/agent LLM usage from Phoenix into R2.

Why this exists
---------------
The ftn web app is a Cloudflare Worker. Phoenix (ryzen:6006, bearer-token auth)
and LiteLLM (ryzen:4000) are on the LAN/tailnet only, so the Worker cannot
query them. Rather than punch a hole in the firewall or publish a bridge route,
this script runs where the data already is — on ryzen — and writes one JSON
document to the `wdi` R2 bucket. The Worker reads that object over its
existing `R2_WDI` binding; no new hostname, no new credential in Cloudflare.

Run it on a schedule (dagu) and it accumulates a rolling window of history.

What is measured
----------------
goose's LLM calls are attributed to a project through the A2A dispatch span:

    1. a `POST /a2a/{agent_id}` span marks a dispatch, its URL carrying the
       agent_id;
    2. every goose `chat ...` LLM span whose start_time falls inside that
       dispatch's [start_time, end_time] is attributed to that agent;
    3. agent_id -> project comes from LiteLLM's agent registry
       (`GET /v1/agents`), where devcontainer agents are named
       `<project>-dev` and described "goose in the devcontainer for <project>";
    4. host agents (ryzen-goose, mac-studio-goose, tiny-goose, nas-goose) are
       not project work, so they are reported separately as `host`.
    5. private repos are excluded.

Each agent holds exactly one project — `<project>-dev` — which is the
devcontainer project. In this build.

Note on the numbers: each LLM call emits THREE spans (`route ...`,
`chat ...`, `POST /v1/chat/completions`). Only `chat ...` carries token
counts, so the query filters `name LIKE 'chat %'`; anything else
triple-counts calls.

Configuration (environment):
    PHOENIX_BASE_URL    default http://127.0.0.1:6006
    PHOENIX_API_KEY     bearer for Phoenix (required when auth is on)
    PHOENIX_PROJECT     default `default`
    LITELLM_BASE_URL    default http://127.0.0.1:4000
    LITELLM_MASTER_KEY  bearer for /v1/agents
    R2_ENDPOINT         S3 endpoint, https://<account>.r2.cloudflarestorage.com
    R2_BUCKET           default `wdi`
    R2_ACCESS_KEY_ID
    R2_SECRET_ACCESS_KEY
    AGENT_USAGE_DRY_RUN set to 1 to print instead of uploading

Usage:
    agent-usage-snapshot.py --days 30
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys
import urllib.error
import urllib.request

# Private repos: their project agents are dropped from the snapshot entirely.
# Everything else under the owner is public and is reported.
PRIVATE_REPOS = {"tdarr-nas", "marketdata-requests", "openclaw-nas", "dagu-dags", "bd"}

# Host agents carry no project. Kept as a separate bucket so the snapshot is
# honest about how much traffic is host work rather than pretending it is a
# project's.
HOST_AGENTS = {"ryzen-goose", "mac-studio-goose", "tiny-goose", "nas-goose"}

OBJECT_KEY = "agent-usage/snapshot.json"
SOURCE = "phoenix"

# Phoenix is a SQLite/DuckDB analytics store queried over HTTP with a SQL
# dialect that rejects `json_tree`, `pragma_table_info` and `input_value`
# columns. `json_extract` and `json_each` work. Timestamps are stored as text
# in naive-UTC form and TIME_PARSE() emits non-UTF8 bytes into result columns —
# format with strftime()/date() instead.
ATTRIBUTION_SQL = """
WITH dispatch AS (
  SELECT substr(json_extract(attributes, '$."http"."target"'), 6) AS agent_id,
         start_time AS s,
         end_time   AS e
  FROM spans
  WHERE name = 'POST /a2a/{agent_id}'
    AND start_time >= :since
),
calls AS (
  SELECT id,
         start_time                    AS t,
         llm_token_count_prompt      AS prompt_tokens,
         llm_token_count_completion  AS completion_tokens
  FROM spans
  WHERE span_kind = 'LLM'
    AND name LIKE 'chat %'
    AND start_time >= :since
    AND json_extract(attributes, '$."litellm"."metadata"."user_api_key_alias"') = 'goose'
)
SELECT substr(dispatch.agent_id, 1, 8) AS agent_short,
       date(calls.t)                   AS day,
       COUNT(DISTINCT calls.id)        AS calls,
       SUM(calls.prompt_tokens)        AS prompt_tokens,
       SUM(calls.completion_tokens)    AS completion_tokens
FROM calls
JOIN dispatch ON calls.t >= dispatch.s AND calls.t <= dispatch.e
GROUP BY agent_short, day
ORDER BY agent_short, day
"""

COVERAGE_SQL = """
SELECT (SELECT COUNT(*) FROM spans
        WHERE span_kind = 'LLM' AND name LIKE 'chat %' AND start_time >= :since
          AND json_extract(attributes, '$."litellm"."metadata"."user_api_key_alias"') = 'goose') AS total_goose_calls
"""


def _env(name: str, default: str | None = None) -> str | None:
    return os.environ.get(name, default)


def _require(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        sys.stderr.write(f"{name} is not set\n")
        raise SystemExit(2)
    return value


def _http_json(url: str, headers: dict[str, str], timeout: int = 120):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:  # pragma: no cover - network path
        body = error.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"HTTP {error.code} from {url}: {body}") from error


def query_phoenix(sql: str, since: str) -> list[list]:
    base = _require("PHOENIX_BASE_URL").rstrip("/")
    project = _env("PHOENIX_PROJECT", "default")
    api_key = _env("PHOENIX_API_KEY")
    headers = {"content-type": "application/json"}
    if api_key:
        headers["authorization"] = f"Bearer {api_key}"

    payload = {
        "query": sql,
        "parameters": [{"name": "since", "type": "VARCHAR", "value": since}],
    }
    url = f"{base}/v1/projects/{project}/spans/query"
    body = _http_json(url, headers, timeout=180) if False else None  # noqa: F841
    # Use POST explicitly — urllib's default is GET.
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=180) as response:
            return json.loads(response.read().decode("utf-8"))["rows"]
    except urllib.error.HTTPError as error:  # pragma: no cover - network path
        detail = error.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"HTTP {error.code} querying Phoenix: {detail}") from error


def list_agents() -> list[dict]:
    base = _require("LITELLM_BASE_URL").rstrip("/")
    key = _env("LITELLM_MASTER_KEY") or _require("LITELLM_API_KEY")
    return _http_json(f"{base}/v1/agents", {"authorization": f"Bearer {key}"})


def project_for_agent(name: str, description: str) -> str | None:
    """Return the project a devcontainer agent belongs to, else None.

    devcontainer agents are named `<project>-dev` and described "goose in the
    devcontainer for <project>". Host agents have neither.
    """
    if name in HOST_AGENTS or not name.endswith("-dev"):
        return None
    project = name[: -len("-dev")]
    # The description is corroboration, not the source of truth.
    if "devcontainer for" in description and project not in description:
        return None
    return project


def build_snapshot(days: int) -> dict:
    since = (
        dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    ).date().isoformat() + "T00:00:00Z"

    registry = {
        agent["agent_id"][:8]: agent
        for agent in list_agents()
        if agent.get("agent_id")
    }

    rows = query_phoenix(ATTRIBUTION_SQL, since)
    coverage_rows = query_phoenix(COVERAGE_SQL, since)
    total_goose_calls = coverage_rows[0][0] or 0

    buckets: dict[str, dict] = {}
    attributed_calls = 0

    for agent_short, day, calls, prompt, completion in rows:
        agent = registry.get(agent_short, {})
        name = agent.get("agent_name", agent_short)
        description = (agent.get("agent_card_params") or {}).get("description", "")
        project = project_for_agent(name, description)
        host = name in HOST_AGENTS

        if project and project in PRIVATE_REPOS:
            continue
        if project is None and not host:
            # Unregistered agent id: we cannot attribute it to a project.
            continue

        bucket_id = project if project else "host"
        bucket = buckets.setdefault(
            bucket_id,
            {"id": bucket_id, "kind": "project" if project else "host", "agents": {}}
        )
        agent_entry = bucket["agents"].setdefault(
            agent_short,
            {
                "agent_id": agent.get("agent_id"),
                "agent_name": name,
                "project": project,
                "days": {}
            }
        )
        agent_entry["days"][day] = {
            "calls": int(calls),
            "prompt_tokens": int(prompt or 0),
            "completion_tokens": int(completion or 0),
        }
        attributed_calls += int(calls)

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
        bucket["days"] = [
            {"day": day, **series[day]} for day in sorted(series)
        ]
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
        "since": since,
        "source": SOURCE,
        "attribution": {
            "method": "a2a-dispatch-window",
            "totalGooseCalls": int(total_goose_calls),
            "attributedCalls": int(attributed_calls),
            # goose traffic that bypasses A2A (direct CLI use) cannot be
            # attributed to a project. Reported rather than hidden.
            "unattributedCalls": int(total_goose_calls) - int(attributed_calls),
        },
        "excludedPrivateRepos": sorted(PRIVATE_REPOS),
        "buckets": [
            {**bucket, "agents": sorted(bucket["agents"].values(), key=lambda a: a["agent_name"])}
            for bucket in sorted(buckets.values(), key=lambda b: (-b["totals"]["calls"], b["id"]))
        ],
    }


def upload(snapshot: dict) -> None:
    import boto3  # imported lazily so --dry-run works without boto3

    client = boto3.client(
        "s3",
        endpoint_url=_require("R2_ENDPOINT"),
        aws_access_key_id=_require("R2_ACCESS_KEY_ID"),
        aws_secret_access_key=_require("R2_SECRET_ACCESS_KEY"),
        region_name="auto",
    )
    client.put_object(
        Bucket=_env("R2_BUCKET", "wdi"),
        Key=OBJECT_KEY,
        Body=json.dumps(snapshot, separators=(",", ":")).encode("utf-8"),
        ContentType="application/json",
    )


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
