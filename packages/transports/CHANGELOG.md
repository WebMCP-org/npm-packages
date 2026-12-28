# @mcp-b/transports

## 7.1.3

## 7.1.2

## 7.1.1

## 7.1.0

### Patch Changes

- 9471c84: Update the MCP SDK to 2.5.0.

## 7.0.0

## 6.2.0

## 6.1.0

### Minor Changes

- 17852d4: Update the MCP TypeScript SDK (`@modelcontextprotocol/client`, `core` and `server`) to 2.4.0
  and Zod to 4.6.7. Every package now depends on the same SDK version.

## 6.0.3

## 6.0.2

## 6.0.1

## 6.0.0

### Patch Changes

- 160acc3: Tighten browser extraction and extension-port types during the TypeScript cleanup.
  These packages join the coordinated MCP-B major release; their changes below are
  separate from the WebMCP core API migration.
  - **`@mcp-b/smart-dom-reader`:** the browser bundle's `executeExtraction(method, args)`
    signature now correlates each method with its argument type using a tuple union.
    Remove explicit generic arguments from calls such as
    `executeExtraction<'extractStructure'>(...)`; pass the method literal and let
    TypeScript infer the arguments. Code passing a union of methods must narrow the
    method before selecting its arguments. `ContentDetection.detectLandmarks()` now
    exposes its known landmark keys; use `keyof ReturnType<typeof ContentDetection.detectLandmarks>`
    instead of an arbitrary string when indexing its result. SVG selector paths also
    read class attributes correctly.
  - **`@mcp-b/smart-dom-reader-server`:** browser extraction dispatch and package-version
    loading use checked types. Existing MCP tool names, input schemas, and launch
    configuration remain unchanged; no configuration migration is needed.
  - **`@mcp-b/transports`:** `ExtensionPort.postMessage` now describes MCP JSON-RPC
    messages and the transport's keep-alive envelope. Custom port adapters should
    accept that union; the `ExtensionPort` interface remains exported. Existing
    Chrome ports and transport constructors require no changes.

## 5.1.0

## 5.0.3

### Patch Changes

- 4dec56a: Prevent unhandled readiness promise rejections when closing a tab or iframe client before anyone waits for the server. Readiness consumers still receive the original close error.

## 5.0.2

### Patch Changes

- 8fa4f02: Stop installing and forcing `@types/chrome` into every transport consumer. The
  extension server accepts an `ExtensionPort` with only the methods it uses, so
  existing Chrome ports remain compatible with either `@types/chrome` or
  Chromium's `chrome-types`. Page and iframe transport imports no longer add
  Chrome extension globals. Extension applications should declare their chosen
  Chrome types as their own development dependency.

## 5.0.1

## 5.0.0

### Major Changes

- de0b41c: Remove legacy native and userscript transports. Browser transports now require
  an explicit target origin, use MCP request options for cancellation and
  timeouts, and close stale extension sessions when their port disconnects.

### Minor Changes

- de0b41c: Honor `exposedTo` over the iframe bridge instead of rejecting it.

  `registerTool(tool, { exposedTo })` previously threw `NotSupportedError` unless native
  WebMCP was present, so spec-conformant child code crashed under the polyfill inside an
  `<mcp-iframe>` — the one place a userland cross-document channel actually exists. The
  composed server now stores the allowlist and only advertises a restricted tool once the
  connected embedder's origin matches it.

  `IframeChildTransport` gained `clientOrigin` and an `onclientorigin` callback that report
  the connected parent. `BrowserMcpServer` reads them duck-typed, so transports that cannot
  name a peer keep every restricted tool off the wire.

  Restricted tools fail closed. The MCP handle is disabled in the same synchronous step that
  creates it, so a tool is never listable between registration and its first audience check,
  and it stays hidden when no peer origin is ever established. Tools registered without
  `exposedTo` are untouched.

  Two limits, stated because the spec's guarantee is stronger:
  - `exposedTo` only narrows. `allowedOrigins` on the child transport still decides who may
    connect, and no allowlist widens past it.
  - Enforcement is the child's own JavaScript, not the user agent. Native WebMCP enforces
    `exposedTo` in the browser; this does not, so treat it as scoping rather than a boundary
    against a compromised child.

  `getTools({ fromOrigins })` still throws `NotSupportedError`. Parent-side discovery stays
  `@mcp-b/mcp-iframe`'s job rather than something the SDK reaches across documents to do.

### Patch Changes

- de0b41c: Require Node 20 or newer. `@mcp-b/global`, `@mcp-b/mcp-iframe`,
  `@mcp-b/webmcp-polyfill` and `@mcp-b/webmcp-ts-sdk` previously allowed Node 18;
  the rest declared no `engines` range at all and now state the same floor. Node 18
  reached end of life in April 2025. Browser builds are unaffected — this governs
  build tooling and the relay CLI.
- de0b41c: Stop emitting declaration source maps, and ship the MIT `LICENSE` text these
  packages already declared. Each package shipped `dist` without `src`, so every
  published `.d.ts.map` pointed at a file that was not in the tarball; editors
  already fall back to the `.d.ts` itself. `@mcp-b/webmcp-types` keeps its maps —
  it is the one package that ships `src`, so its maps resolve.

## 4.0.0

### Patch Changes

- d05ea62: Declare the MCP TypeScript SDK as a runtime dependency for browser packages that emit runtime SDK imports.
- Updated dependencies [abaf5d0]
- Updated dependencies [d05ea62]
  - @mcp-b/webmcp-ts-sdk@4.0.0

## 3.0.0

### Major Changes

- Align browser transports with the WebMCP v3 release train and consume `@mcp-b/webmcp-ts-sdk@3.0.0`. This package has no direct API changes in this release.

### Patch Changes

- @mcp-b/webmcp-ts-sdk@3.0.0

## 2.3.1

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.3.1

## 2.3.0

### Patch Changes

- Updated dependencies
- Updated dependencies [9289d98]
  - @mcp-b/webmcp-ts-sdk@2.3.0

## 2.2.0

### Patch Changes

- Fix self-post delivery for cross-origin clients by preserving message routing when source and target share the same window.
- Updated dependencies [2540527]
  - @mcp-b/webmcp-ts-sdk@2.2.0

## 2.1.0

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.1.0

## 2.0.13

### Patch Changes

- Default targetOrigin to '\*' in TabClientTransport and IframeParentTransport instead of throwing when not set. Fix relay schema backwards compatibility by making sources and toolSourceMap optional with empty defaults in RelayServerToolsSchema.
  - @mcp-b/webmcp-ts-sdk@2.0.13

## 2.0.12

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.0.12

## 2.0.11

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.0.11

## 2.0.10

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.0.10

## 2.0.9

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.0.9

## 2.0.8

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.0.8

## 2.0.7

### Patch Changes

- @mcp-b/webmcp-ts-sdk@2.0.7

## 0.0.0

### Major Changes

- BREAKING CHANGE: Migrate from window.webMCP to navigator.modelContext API

  This release migrates the WebMCP API from the legacy `window.webMCP` interface to the W3C-aligned `navigator.modelContext` API.

  ### Migration Guide

  **Before (v1.x):**

  ```javascript
  window.webMCP.registerTool({
    name: 'my_tool',
    // ...
  });
  ```

  **After (v2.x):**

  ```javascript
  navigator.modelContext.registerTool({
    name: 'my_tool',
    // ...
  });
  ```

  The IIFE build (`@mcp-b/global/dist/index.iife.js`) now auto-initializes `navigator.modelContext` when loaded via script tag.

## 0.0.0-beta-20260109203913

### Minor Changes

- Add comprehensive request timeout handling and improved documentation to TabClientTransport

  **New Features:**
  - Request timeout mechanism (default 10s) to prevent infinite hangs during page navigation or server unresponsiveness
  - Server ready detection via handshake protocol
  - Active request tracking with timeout management

  **Improvements:**
  - Extensive JSDoc documentation with examples and architecture diagrams
  - Better error messages for timeout scenarios
  - Improved type safety with readonly configuration fields
  - Enhanced lifecycle management for cleanup

  **Bug Fixes:**
  - Prevent memory leaks by properly clearing timeout handlers
  - Handle edge cases during page navigation and server crashes

## 1.2.0

### Minor Changes

- Stable release of all packages with backwards-compatible improvements.

### Patch Changes

- 02833d3: Bump all packages to new beta release
- 1f26978: Beta release for testing
- 7239bb5: Bump all packages to new beta release
- 1f26978: Add dedicated @mcp-b/mcp-iframe package for MCPIframeElement custom element
- b8c2ea5: Beta release bump

## 1.1.2-beta.4

### Patch Changes

- Bump all packages to new beta release

## 1.1.2-beta.3

### Patch Changes

- Bump all packages to new beta release

## 1.1.2-beta.2

### Patch Changes

- Beta release bump

## 1.1.2-beta.1

### Patch Changes

- Add dedicated @mcp-b/mcp-iframe package for MCPIframeElement custom element

## 1.1.2-beta.0

### Patch Changes

- Beta release for testing

## 1.1.1

### Patch Changes

- 450e2fa: fix: add backwards compatibility for TabServerTransport handshake protocol

  Fixes issue where new servers (with handshake protocol) couldn't communicate with old clients (without handshake support). The server now falls back to sending messages with targetOrigin '\*' when the client origin is unknown, allowing old clients to connect while maintaining security for clients that support the handshake.

## 1.1.0

### Minor Changes

- Add iframe transport implementations and server-ready handshake for Tab transports
  - Added IframeChildTransport for iframe child-side communication
  - Added IframeParentTransport for iframe parent-side communication
  - Implemented server-ready handshake protocol for Tab transports to ensure proper initialization
  - Enhanced transport reliability and connection management
