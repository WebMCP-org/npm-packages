---
'@mcp-b/webmcp-polyfill': patch
'@mcp-b/global': patch
'@mcp-b/webmcp-ts-sdk': patch
'@mcp-b/transports': patch
'@mcp-b/mcp-iframe': patch
'@mcp-b/react-webmcp': patch
'@mcp-b/webmcp-extension': patch
'@mcp-b/webmcp-local-relay': patch
'@mcp-b/smart-dom-reader-server': patch
---

Update `@w3c/webmcp-polyfill` to 0.2.2 and the MCP SDK to 2.5.0. The polyfill now rejects a
whitespace-only tool description, and a schema or input whose `toJSON()` returns a JSON
primitive rejects with `TypeError` instead of `DataError`.
