---
name: query-datadog-logs
description: Alarm agent skill to query datadog logs. Use if possible when needing more context on a received alarm.
allowed-tools: Bash
---

# Datadog logs query

## Bundled Script

### `scripts/query_datadog_logs.ts`

Queries the Datadog Logs Search API (`POST /api/v2/logs/events/search`) and outputs matching log entries as JSON.

#### Prerequisites

- `DD_API_KEY` and `DD_APP_KEY` environment variables must be set.

#### Usage

```bash
npx tsx scripts/query_datadog_logs.ts <query> [--from <time>] [--to <time>] [--limit <n>] [--site <site>]
```

> Important: Always include the `service` and `env` to the query to make sure to only get relavent logs.

| Argument  | Description                         | Default        |
| --------- | ----------------------------------- | -------------- |
| `query`   | Datadog log search query (required) | —              |
| `--from`  | Start time in ISO 8601 format       | 15 minutes ago |
| `--to`    | End time in ISO 8601 format         | now            |
| `--limit` | Max number of logs to return        | 50             |
| `--site`  | Datadog site                        | datadoghq.eu   |

#### Examples

```bash
# Fetch recent error logs for a service
npx tsx scripts/query_datadog_logs.ts 'service:web status:error'

# Fetch logs within a specific time range
npx tsx scripts/query_datadog_logs.ts 'host:prod-1' --from 2026-02-18T00:00:00Z --to 2026-02-18T01:00:00Z --limit 20
```
