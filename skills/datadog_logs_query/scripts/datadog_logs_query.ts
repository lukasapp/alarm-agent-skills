#!/usr/bin/env npx tsx

interface LogsSearchFilter {
  query: string;
  from: string;
  to: string;
  indexes?: string[];
}

interface LogsSearchRequest {
  filter: LogsSearchFilter;
  sort?: "timestamp" | "-timestamp";
  page?: {
    cursor?: string;
    limit?: number;
  };
}

interface LogAttributes {
  host?: string;
  service?: string;
  status?: string;
  message?: string;
  timestamp?: string;
  tags?: string[];
  [key: string]: unknown;
}

interface LogEntry {
  id: string;
  type: string;
  attributes: LogAttributes;
}

interface LogsSearchResponse {
  data: LogEntry[];
  meta?: {
    page?: {
      after?: string;
    };
  };
}

async function queryDatadogLogs(
  query: string,
  from: string,
  to: string,
  limit: number = 50,
  site: string = "datadoghq.eu",
): Promise<LogsSearchResponse> {
  const apiKey = process.env.DD_API_KEY;
  const appKey = process.env.DD_APP_KEY;

  if (!apiKey || !appKey) {
    throw new Error(
      "Missing required environment variables: DD_API_KEY and DD_APP_KEY must be set",
    );
  }

  const url = `https://api.${site}/api/v2/logs/events/search`;

  const body: LogsSearchRequest = {
    filter: {
      query,
      from,
      to,
    },
    sort: "-timestamp",
    page: {
      limit,
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "DD-API-KEY": apiKey,
      "DD-APPLICATION-KEY": appKey,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Datadog API error (${response.status}): ${errorBody}`);
  }

  return (await response.json()) as LogsSearchResponse;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error(
      "Usage: datadog_logs_query.ts <query> [--from <time>] [--to <time>] [--limit <n>] [--site <site>]",
    );
    console.error("");
    console.error("Arguments:");
    console.error(
      "  query          Datadog log search query (e.g. 'service:web status:error')",
    );
    console.error(
      "  --from         Start time in ISO 8601 format (default: 15 minutes ago)",
    );
    console.error(
      "  --to           End time in ISO 8601 format (default: now)",
    );
    console.error(
      "  --limit        Max number of logs to return (default: 50)",
    );
    console.error("  --site         Datadog site (default: datadoghq.eu)");
    console.error("");
    console.error("Environment variables:");
    console.error("  DD_API_KEY     Datadog API key (required)");
    console.error("  DD_APP_KEY     Datadog application key (required)");
    process.exit(1);
  }

  const query = args[0];
  let from = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  let to = new Date().toISOString();
  let limit = 50;
  let site = "datadoghq.eu";

  for (let i = 1; i < args.length; i++) {
    switch (args[i]) {
      case "--from":
        from = args[++i];
        break;
      case "--to":
        to = args[++i];
        break;
      case "--limit":
        limit = parseInt(args[++i], 10);
        break;
      case "--site":
        site = args[++i];
        break;
    }
  }

  const result = await queryDatadogLogs(query, from, to, limit, site);

  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
