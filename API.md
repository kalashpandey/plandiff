# PlanDiff reference

Run `node cli.mjs plandiff < examples/plandiff.json` from this checkout. Send a UTF-8 JSON object to stdin. Exit code 0 indicates a valid result, 1 indicates invalid data and 2 indicates a usage error. Maximum 512 KiB per string and 2 MiB per request line.

| Tool | Required fields | Result |
|---|---|---|
| `plandiff` | `billing`, `access` | Unique customer total, counts of match, review and conflict, and reason counts |

**PlanDiff.** Use an opaque customer_id, billing status and access_status. Export one row per customer when possible. Duplicates and missing records require review. Both CSVs need at least one data row. Each accepts up to 25,000 rows, 256 columns and 65,536 characters per field. A canceled subscription with paid access counts as a conflict. Check service periods and exceptions before acting. The tool cannot verify payment settlement or modify access.

## Stdio MCP

Configure the client to start the server using an absolute path. For clients using an mcpServers object, adapt this example.

```json
{
  "mcpServers": {
    "plandiff": {
      "command": "node",
      "args": ["/absolute/path/to/server.mjs"]
    }
  }
}
```

For Codex TOML configuration, use the equivalent entry.

```toml
[mcp_servers.plandiff]
command = "node"
args = ["/absolute/path/to/server.mjs"]
```

The client sends newline-delimited JSON-RPC 2.0 over stdio. Initialize, send notifications/initialized, then use tools/list and tools/call. The server supports ping and a read-only tool subset for 2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05. Send one message per line. Tool names and arguments match the CLI. Results use text content with serialized JSON and include structuredContent for 2025-06-18 and later. Check isError before consuming a result.

Inputs stay in memory. Use only authorized, non-sensitive test data with agents and keep credentials out of requests.
