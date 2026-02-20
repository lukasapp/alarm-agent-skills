#!/usr/bin/env npx tsx

import {
  CloudWatchLogsClient,
  DescribeLogGroupsCommand,
} from "@aws-sdk/client-cloudwatch-logs";

interface OutputLogGroup {
  logGroupName: string;
  createdAt: string;
  retentionInDays: number | null;
  storedBytes: number;
  arn: string;
}

interface Output {
  prefix: string | null;
  region: string;
  logGroupCount: number;
  logGroups: OutputLogGroup[];
}

async function describeLogGroups(
  prefix: string | undefined,
  limit: number,
  region: string,
): Promise<OutputLogGroup[]> {
  const client = new CloudWatchLogsClient({ region });

  const allGroups: OutputLogGroup[] = [];
  let nextToken: string | undefined;

  while (allGroups.length < limit) {
    const command = new DescribeLogGroupsCommand({
      logGroupNamePrefix: prefix,
      limit: Math.min(limit - allGroups.length, 50),
      nextToken,
    });

    const result = await client.send(command);

    for (const group of result.logGroups ?? []) {
      allGroups.push({
        logGroupName: group.logGroupName ?? "",
        createdAt: group.creationTime
          ? new Date(group.creationTime).toISOString()
          : "",
        retentionInDays: group.retentionInDays ?? null,
        storedBytes: group.storedBytes ?? 0,
        arn: group.arn ?? "",
      });
    }

    nextToken = result.nextToken;
    if (!nextToken || (result.logGroups ?? []).length === 0) {
      break;
    }
  }

  return allGroups;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help")) {
    console.error(
      "Usage: cloudwatch_log_groups_search.ts [--prefix <prefix>] [--limit <n>] [--region <region>]",
    );
    console.error("");
    console.error("Arguments:");
    console.error(
      "  --prefix   Log group name prefix to filter by (e.g. /ecs/, /aws/lambda/)",
    );
    console.error(
      "  --limit    Max number of log groups to return (default: 50)",
    );
    console.error("  --region   AWS region (default: eu-central-1)");
    console.error("");
    console.error("Environment variables:");
    console.error("  AWS_ACCESS_KEY_ID       AWS access key (required)");
    console.error("  AWS_SECRET_ACCESS_KEY   AWS secret key (required)");
    console.error("  AWS_SESSION_TOKEN       AWS session token (optional)");
    console.error(
      "  AWS_REGION              AWS region (fallback if --region not set)",
    );
    process.exit(1);
  }

  let prefix: string | undefined;
  let limit = 50;
  let region = process.env.AWS_REGION ?? "eu-central-1";

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--prefix":
        prefix = args[++i];
        break;
      case "--limit":
        limit = parseInt(args[++i], 10);
        break;
      case "--region":
        region = args[++i];
        break;
    }
  }

  const logGroups = await describeLogGroups(prefix, limit, region);

  const output: Output = {
    prefix: prefix ?? null,
    region,
    logGroupCount: logGroups.length,
    logGroups,
  };

  console.log(JSON.stringify(output, null, 2));
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
