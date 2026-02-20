#!/usr/bin/env npx tsx

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import type {
  QueryCommandInput,
  ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";

interface QueryResult {
  items: Record<string, unknown>[];
  count: number;
  scannedCount: number;
}

function printUsage(): void {
  console.error(
    "Usage: query_dynamodb.ts <table-name> --partition-key <key> --partition-value <value> [options]",
  );
  console.error(
    "       query_dynamodb.ts <table-name> --scan [--filter <expression>] [options]",
  );
  console.error("");
  console.error("Arguments:");
  console.error("  table-name          DynamoDB table name (required)");
  console.error("  --partition-key     Partition key attribute name");
  console.error("  --partition-value   Partition key value to look up");
  console.error("  --sort-key          Sort key attribute name");
  console.error("  --sort-value        Sort key value (exact match)");
  console.error(
    '  --filter            Filter expression (e.g. "status = :s")',
  );
  console.error("  --scan              Use Scan instead of Query");
  console.error(
    "  --limit             Max number of items to return (default: 50)",
  );
  console.error(
    "  --region            AWS region (default: eu-central-1)",
  );
  console.error("");
  console.error("Environment variables:");
  console.error(
    "  AWS_ACCESS_KEY_ID      AWS access key (or use AWS_PROFILE)",
  );
  console.error("  AWS_SECRET_ACCESS_KEY  AWS secret key");
  console.error(
    "  AWS_REGION             AWS region (overridden by --region flag)",
  );
}

function parseArgs(argv: string[]) {
  const args = argv.slice(2);

  if (args.length < 1 || args[0] === "--help" || args[0] === "-h") {
    printUsage();
    process.exit(1);
  }

  const tableName = args[0];
  let partitionKey: string | undefined;
  let partitionValue: string | undefined;
  let sortKey: string | undefined;
  let sortValue: string | undefined;
  let filter: string | undefined;
  let useScan = false;
  let limit = 50;
  let region = process.env.AWS_REGION || "eu-central-1";

  for (let i = 1; i < args.length; i++) {
    switch (args[i]) {
      case "--partition-key":
        partitionKey = args[++i];
        break;
      case "--partition-value":
        partitionValue = args[++i];
        break;
      case "--sort-key":
        sortKey = args[++i];
        break;
      case "--sort-value":
        sortValue = args[++i];
        break;
      case "--filter":
        filter = args[++i];
        break;
      case "--scan":
        useScan = true;
        break;
      case "--limit":
        limit = parseInt(args[++i], 10);
        break;
      case "--region":
        region = args[++i];
        break;
    }
  }

  return {
    tableName,
    partitionKey,
    partitionValue,
    sortKey,
    sortValue,
    filter,
    useScan,
    limit,
    region,
  };
}

async function queryTable(
  client: DynamoDBDocumentClient,
  tableName: string,
  partitionKey: string,
  partitionValue: string,
  sortKey?: string,
  sortValue?: string,
  filter?: string,
  limit: number = 50,
): Promise<QueryResult> {
  const expressionAttributeValues: Record<string, unknown> = {
    ":pk": partitionValue,
  };
  let keyConditionExpression = `#pk = :pk`;
  const expressionAttributeNames: Record<string, string> = {
    "#pk": partitionKey,
  };

  if (sortKey && sortValue) {
    keyConditionExpression += ` AND #sk = :sk`;
    expressionAttributeNames["#sk"] = sortKey;
    expressionAttributeValues[":sk"] = sortValue;
  }

  const params: QueryCommandInput = {
    TableName: tableName,
    KeyConditionExpression: keyConditionExpression,
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
    Limit: limit,
  };

  if (filter) {
    params.FilterExpression = filter;
  }

  const result = await client.send(new QueryCommand(params));

  return {
    items: (result.Items as Record<string, unknown>[]) || [],
    count: result.Count || 0,
    scannedCount: result.ScannedCount || 0,
  };
}

async function scanTable(
  client: DynamoDBDocumentClient,
  tableName: string,
  filter?: string,
  limit: number = 50,
): Promise<QueryResult> {
  const params: ScanCommandInput = {
    TableName: tableName,
    Limit: limit,
  };

  if (filter) {
    params.FilterExpression = filter;
  }

  const result = await client.send(new ScanCommand(params));

  return {
    items: (result.Items as Record<string, unknown>[]) || [],
    count: result.Count || 0,
    scannedCount: result.ScannedCount || 0,
  };
}

async function main() {
  const config = parseArgs(process.argv);

  if (!config.useScan && (!config.partitionKey || !config.partitionValue)) {
    console.error(
      "Error: --partition-key and --partition-value are required for query mode. Use --scan for scan mode.",
    );
    process.exit(1);
  }

  const dynamoClient = new DynamoDBClient({ region: config.region });
  const docClient = DynamoDBDocumentClient.from(dynamoClient);

  let result: QueryResult;

  if (config.useScan) {
    result = await scanTable(
      docClient,
      config.tableName,
      config.filter,
      config.limit,
    );
  } else {
    result = await queryTable(
      docClient,
      config.tableName,
      config.partitionKey!,
      config.partitionValue!,
      config.sortKey,
      config.sortValue,
      config.filter,
      config.limit,
    );
  }

  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
