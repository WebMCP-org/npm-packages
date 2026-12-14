---
'@mcp-b/webmcp-polyfill': patch
'@mcp-b/global': patch
---

A declarative form whose `toolname` was taken by a `registerTool()` tool now registers after any
later change to the form, once the name is free.
