#!/usr/bin/env npx tsx

import {
  CloudWatchLogsClient,
  FilterLogEventsCommand,
  type FilteredLogEvent,
} from "@aws-sdk/client-cloudwatch-logs";

interface OutputEvent {
  logStreamName: string;
  timestamp: string;
  message: string;
  eventId: string;
}

interface Output {
  logGroupName: string;
  from: string;
  to: string;
  filterPattern: string | null;
  eventCount: number;
  events: OutputEvent[];
}

async function filterLogEvents(
  logGroupName: string,
  startTime: number,
  endTime: number,
  filterPattern: string | undefined,
  limit: number,
  region: string,
): Promise<OutputEvent[]> {
  const client = new CloudWatchLogsClient({ region });

  const allEvents: OutputEvent[] = [];
  let nextToken: string | undefined;

  while (allEvents.length < limit) {
    const command = new FilterLogEventsCommand({
      logGroupName,
      startTime,
      endTime,
      filterPattern,
      limit: Math.min(limit - allEvents.length, 100),
      nextToken,
    });

    const result = await client.send(command);

    for (const event of result.events ?? []) {
      allEvents.push({
        logStreamName: event.logStreamName ?? "",
        timestamp: event.timestamp
          ? new Date(event.timestamp).toISOString()
          : "",
        message: event.message ?? "",
        eventId: event.eventId ?? "",
      });
    }

    nextToken = result.nextToken;
    if (!nextToken || (result.events ?? []).length === 0) {
      break;
    }
  }

  return allEvents;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1 || args[0] === "--help") {
    console.error(
      "Usage: cloudwatch_logs_query.ts <log-group-name> [--from <time>] [--to <time>] [--filter <pattern>] [--limit <n>] [--region <region>]",
    );
    console.error("");
    console.error("Arguments:");
    console.error(
      "  log-group-name   CloudWatch log group name (e.g. /ecs/my-service-prod)",
    );
    console.error(
      "  --from           Start time in ISO 8601 format (default: 15 minutes ago)",
    );
    console.error(
      "  --to             End time in ISO 8601 format (default: now)",
    );
    console.error(
      "  --filter         CloudWatch filter pattern (e.g. ERROR, ?ERROR ?WARN)",
    );
    console.error(
      "  --limit          Max number of log events to return (default: 100)",
    );
    console.error("  --region         AWS region (default: eu-central-1)");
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

  const logGroupName = args[0];
  let from = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  let to = new Date().toISOString();
  let filterPattern: string | undefined;
  let limit = 100;
  let region = process.env.AWS_REGION ?? "eu-central-1";

  for (let i = 1; i < args.length; i++) {
    switch (args[i]) {
      case "--from":
        from = args[++i];
        break;
      case "--to":
        to = args[++i];
        break;
      case "--filter":
        filterPattern = args[++i];
        break;
      case "--limit":
        limit = parseInt(args[++i], 10);
        break;
      case "--region":
        region = args[++i];
        break;
    }
  }

  const startTime = new Date(from).getTime();
  const endTime = new Date(to).getTime();

  if (isNaN(startTime) || isNaN(endTime)) {
    console.error(
      "Error: Invalid date format. Use ISO 8601 format (e.g. 2026-02-18T00:00:00Z)",
    );
    process.exit(1);
  }

  const events = await filterLogEvents(
    logGroupName,
    startTime,
    endTime,
    filterPattern,
    limit,
    region,
  );

  const output: Output = {
    logGroupName,
    from,
    to,
    filterPattern: filterPattern ?? null,
    eventCount: events.length,
    events,
  };

  console.log(JSON.stringify(output, null, 2));
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
