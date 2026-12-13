---
'@mcp-b/webmcp-local-relay': patch
---

The relay no longer drops `untrustedContentHint` and `consequentialHint` from page tools. Both
stay in the tool's annotations and in `webmcp_list_tools` output, and a tool with
`consequentialHint: true` is also reported with MCP's `destructiveHint: true`.
