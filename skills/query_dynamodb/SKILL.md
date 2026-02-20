---
name: query-dynamodb
description: Alarm agent skill to query DynamoDB tables.
  Use when needing to look up items in DynamoDB for additional context on a received alarm.
allowed-tools: Bash
---

# DynamoDB query

## Bundled Script

### `scripts/query_dynamodb.ts`

Queries or scans an AWS DynamoDB table and outputs matching items as JSON.

#### Prerequisites

- AWS credentials must be available via environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) or an AWS profile (`AWS_PROFILE`).
- `AWS_REGION` environment variable should be set (defaults to `eu-central-1`).

#### Usage

```bash
npx tsx scripts/query_dynamodb.ts <table-name> --partition-key <key> --partition-value <value> [options]
npx tsx scripts/query_dynamodb.ts <table-name> --scan [--filter <expression>] [options]
```

> Important: Always specify the table name and use query mode with partition key when possible. Only fall back to `--scan` for exploratory lookups.

| Argument            | Description                                       | Default      |
| ------------------- | ------------------------------------------------- | ------------ |
| `table-name`        | Name of the DynamoDB table (required)             | —            |
| `--partition-key`   | Partition key attribute name                      | —            |
| `--partition-value` | Partition key value to look up                    | —            |
| `--sort-key`        | Sort key attribute name                           | —            |
| `--sort-value`      | Sort key value (exact match)                      | —            |
| `--filter`          | Filter expression (e.g. `attribute_exists(#err)`) | —            |
| `--scan`            | Use Scan instead of Query                         | false        |
| `--limit`           | Max number of items to return                     | 50           |
| `--region`          | AWS region                                        | eu-central-1 |

#### Examples

```bash
# Query items by partition key
npx tsx scripts/query_dynamodb.ts orders --partition-key userId --partition-value user-123

# Query with partition and sort key
npx tsx scripts/query_dynamodb.ts orders --partition-key userId --partition-value user-123 --sort-key createdAt --sort-value 2026-02-18T00:00:00Z

# Scan a table with a limit
npx tsx scripts/query_dynamodb.ts events --scan --limit 10

# Scan with a filter expression
npx tsx scripts/query_dynamodb.ts events --scan --filter "status = :s" --limit 20
```
