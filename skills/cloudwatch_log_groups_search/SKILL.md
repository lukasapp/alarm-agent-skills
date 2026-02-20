---
name: cloudwatch-log-groups-search
description: Alarm agent skill to search for AWS CloudWatch log groups by name prefix. Use when you need to discover or identify the correct log group name before querying logs, or when an alarm references a service but the exact log group name is unknown.
allowed-tools: Bash
---

# CloudWatch Log Group Search

## Bundled Script

### `scripts/cloudwatch_log_groups_search.ts`

Searches AWS CloudWatch log groups using the `DescribeLogGroups` API and outputs matching log groups as JSON.

#### Prerequisites

- AWS credentials must be configured via environment variables or the default credential chain.
  - `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (and optionally `AWS_SESSION_TOKEN`).
  - Or an IAM role / profile configured via `AWS_PROFILE`.
- `AWS_REGION` environment variable should be set (defaults to `eu-central-1`).

#### Usage

```bash
npx tsx scripts/cloudwatch_log_groups_search.ts [--prefix <prefix>] [--limit <n>] [--region <region>]
```

> Important: Use `--prefix` to narrow results. Common prefixes include `/ecs/`, `/aws/lambda/`, `/aws/rds/`, or a service name.

| Argument   | Description                        | Default      |
| ---------- | ---------------------------------- | ------------ |
| `--prefix` | Log group name prefix to filter by | — (all)      |
| `--limit`  | Max number of log groups to return | 50           |
| `--region` | AWS region                         | eu-central-1 |

#### Examples

```bash
# List all log groups
npx tsx scripts/cloudwatch_log_groups_search.ts

# Search for ECS service log groups
npx tsx scripts/cloudwatch_log_groups_search.ts --prefix /ecs/

# Search for a specific service
npx tsx scripts/cloudwatch_log_groups_search.ts --prefix /ecs/my-service --region us-east-1

# Search for Lambda function log groups
npx tsx scripts/cloudwatch_log_groups_search.ts --prefix /aws/lambda/ --limit 20
```
