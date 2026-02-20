# Alarm Agent Skills

This repo is for creating skills to help find and react on incoming alarms by providing more context on the occured alarm.

Useable skills can be found in `./skills` folder.

## Tech Stack

- Typescript: For scripts the agent can use.
- Markdown: For providing context.
- tsx: To execute the script

## Skill Structure Guide

Each skill lives in its own directory under `./skills/<skill-name>/` and follows a consistent layout:

```
skills/
└── <skill-name>/
    ├── SKILL.md                 # Skill definition and documentation (required)
    └── scripts/                 # Executable scripts (optional)
        └── <script_name>.ts
```

### SKILL.md (required)

The `SKILL.md` is the entry point of every skill. It uses YAML frontmatter for metadata followed by Markdown documentation.

#### Frontmatter

```yaml
---
name: <skill-name>
description: <one-line description of when and why to use this skill>
allowed-tools: <comma-separated list of tools the skill needs>
---
```

| Field           | Purpose                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `name`          | Unique identifier for the skill.                                         |
| `description`   | Tells the agent **when** to pick this skill. Be specific and actionable. |
| `allowed-tools` | Tools the skill is permitted to use (e.g. `Bash`).                       |

#### Documentation body

The Markdown body after the frontmatter should contain:

1. **Title** - Short name of the skill.
2. **Bundled Script** section (if the skill includes scripts):
   - Reference the script path relative to the skill directory.
   - List prerequisites (env vars, dependencies, access).
   - Show the CLI usage signature.
   - Document all arguments/flags in a table with defaults.
   - Provide concrete examples that the agent can copy.
3. **Important notes** - Inline tips or warnings (e.g. "Always include `service` and `env` in the query").

### scripts/ directory (optional)

Contains TypeScript files the agent executes via `npx tsx`. Each script should:

- Start with the shebang `#!/usr/bin/env npx tsx`.
- Define typed interfaces for API payloads and responses.
- Read configuration from environment variables and CLI arguments.
- Print structured output (JSON) to stdout so the agent can parse results.
- Print errors to stderr and exit with a non-zero code on failure.
- Include a `--help` style usage message when called without required arguments.

### Reference: `datadog_logs_query`

```
skills/datadog_logs_query/
├── SKILL.md                          # Metadata + usage docs
└── scripts/
    └── datadog_logs_query.ts         # Queries Datadog Logs Search API
```

## Best Practices and Improvements

### Naming

- Use `snake_case` for skill directory names and script files.
- Name the skill directory after the **data source or action** it provides (e.g. `datadog_logs`, `dynamodb_query`).

### SKILL.md quality

- The `description` field in the frontmatter is the most important line — it drives skill selection. Write it from the agent's perspective: _"Use when X to achieve Y."_
- Keep examples realistic and copy-pasteable. Include the `service` / `env` / resource identifiers relevant to the data source.

### Script design

- **Output JSON only.** Avoid mixing human-readable text with structured data. The agent parses stdout, so clean JSON is essential.
- **Fail loudly.** Validate required env vars and arguments up front. Print a clear error and exit with code 1.
- **Keep scripts focused.** One script should do one thing. If a skill needs multiple operations (e.g. query + aggregate), add separate scripts rather than overloading flags.
- **Default to safe limits.** Always set sensible defaults for time ranges and result counts to avoid overly broad queries.
- **Use TypeScript interfaces.** Type the API request and response shapes so the code is self-documenting and catches mistakes at compile time.

### Skill scope

- A skill should map to a **single data source or action** (e.g. querying logs, scanning a DynamoDB table). If two operations need different credentials or APIs, split them into separate skills.
- Avoid putting shared utilities inside a skill directory. Common helpers belong in a top-level `src/` directory instead.
