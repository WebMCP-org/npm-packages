---
'@mcp-b/webmcp-ts-sdk': patch
---

Tools registered through `BrowserMcpServer` no longer fail when native WebMCP calls `execute`
without the options argument, as Chrome before 155 does. The callback then receives a signal
that never aborts. A native tool whose schema is a JSON string is still not exposed over MCP,
and the warning now says the browser is too old instead of calling the schema malformed.
