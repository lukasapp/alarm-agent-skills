---
name: cloudwatch-logs-query
description: Alarm agent skill to query AWS CloudWatch logs. Use when needing more context on an alarm related to AWS services by fetching log events from a specific log group and time period.
allowed-tools: Bash
---

# CloudWatch Logs Query

## Bundled Script

### `scripts/cloudwatch_logs_query.ts`

Queries AWS CloudWatch Logs using the `FilterLogEvents` API and outputs matching log entries as JSON.

#### Prerequisites

- AWS credentials must be configured via environment variables or the default credential chain.
  - `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (and optionally `AWS_SESSION_TOKEN`).
  - Or an IAM role / profile configured via `AWS_PROFILE`.
- `AWS_REGION` environment variable should be set (defaults to `eu-central-1`).

#### Usage

```bash
npx tsx scripts/cloudwatch_logs_query.ts <log-group-name> [--from <time>] [--to <time>] [--filter <pattern>] [--limit <n>] [--region <region>]
```

> Important: Always specify the full log group name (e.g. `/ecs/my-service-prod`) and use `--filter` to narrow results to relevant log events.

| Argument    | Description                                              | Default        |
| ----------- | -------------------------------------------------------- | -------------- |
| `log-group` | CloudWatch log group name (required)                     | —              |
| `--from`    | Start time in ISO 8601 format                            | 15 minutes ago |
| `--to`      | End time in ISO 8601 format                              | now            |
| `--filter`  | CloudWatch filter pattern (e.g. `ERROR`, `?ERROR ?WARN`) | —              |
| `--limit`   | Max number of log events to return                       | 100            |
| `--region`  | AWS region                                               | eu-central-1   |

#### Examples

```bash
# Fetch recent logs from a log group
npx tsx scripts/cloudwatch_logs_query.ts /ecs/my-service-prod

# Fetch error logs within a specific time range
npx tsx scripts/cloudwatch_logs_query.ts /ecs/my-service-prod --filter ERROR --from 2026-02-18T00:00:00Z --to 2026-02-18T01:00:00Z --limit 50

# Fetch logs matching a complex filter pattern
npx tsx scripts/cloudwatch_logs_query.ts /aws/lambda/my-function --filter '?ERROR ?TimeoutException' --region us-east-1
```
