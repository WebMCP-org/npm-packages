---
'@mcp-b/smart-dom-reader': patch
'@mcp-b/smart-dom-reader-server': patch
---

CSS selectors for elements inside a shadow root are now unique within that shadow root. Elements
directly under the root no longer share one selector.
