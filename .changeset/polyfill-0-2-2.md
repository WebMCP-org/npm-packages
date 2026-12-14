---
'@mcp-b/webmcp-polyfill': patch
'@mcp-b/webmcp-ts-sdk': patch
'@mcp-b/global': patch
---

Update `@w3c/webmcp-polyfill` to 0.2.2. `registerTool()` now rejects a description that is only
ASCII whitespace with `InvalidStateError`, as it does an empty one. A schema or `executeTool()`
input whose `toJSON()` returns a JSON primitive now rejects with `TypeError`.

A declarative form whose `toolname` was already taken now registers after any later change to the
form, once the name is free.
