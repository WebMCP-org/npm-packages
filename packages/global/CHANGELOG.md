# @mcp-b/global

## 7.1.3

### Patch Changes

- Updated dependencies [ee1a4bb]
  - @mcp-b/webmcp-ts-sdk@7.1.3
  - @mcp-b/webmcp-polyfill@7.1.3
  - @mcp-b/transports@7.1.3

## 7.1.2

### Patch Changes

- 8a69507: A declarative form whose `toolname` was taken by a `registerTool()` tool now registers after any
  later change to the form, once the name is free.
- Updated dependencies [8a69507]
  - @mcp-b/webmcp-polyfill@7.1.2
  - @mcp-b/webmcp-ts-sdk@7.1.2
  - @mcp-b/transports@7.1.2

## 7.1.1

### Patch Changes

- 43ea029: Update `@w3c/webmcp-polyfill` to 0.2.2. `registerTool()` now rejects a description that is only
  ASCII whitespace with `InvalidStateError`, as it does an empty one. A schema or `executeTool()`
  input whose `toJSON()` returns a JSON primitive now rejects with `TypeError`.

  A declarative form whose `toolname` was already taken now registers after any later change to the
  form, once the name is free.

- Updated dependencies [43ea029]
  - @mcp-b/webmcp-polyfill@7.1.1
  - @mcp-b/webmcp-ts-sdk@7.1.1
  - @mcp-b/transports@7.1.1

## 7.1.0

### Patch Changes

- 9471c84: Update the MCP SDK to 2.5.0.
- Updated dependencies [9471c84]
- Updated dependencies [9b3aa33]
- Updated dependencies [3921f78]
  - @mcp-b/webmcp-ts-sdk@7.1.0
  - @mcp-b/transports@7.1.0
  - @mcp-b/webmcp-polyfill@7.1.0

## 7.0.0

### Major Changes

- 81f55db: Follow the WebMCP draft's `Tool` interface
  ([webmachinelearning/webmcp#348](https://github.com/webmachinelearning/webmcp/pull/348)) by
  updating `@w3c/webmcp-polyfill` and `webmcp-types` to 0.2.0. On Chrome 160, MCP-B mirrors native
  tools again.

  Breaking changes from the draft, for pages that use the polyfill:

  - `getTools()` returns `Tool` objects. `executeTool()` rejects any other object, including a
    spread copy, with `TypeError`.
  - A `Tool` identifies one registration. After that registration is removed, executing the `Tool`
    rejects with `NotFoundError`, even if another tool has its name. Call `getTools()` again.
  - `tool.window` is now `tool.source`, and it is null once the document is gone.
  - An absent `inputSchema`, `outputSchema`, or `annotations` is null instead of undefined.
  - Failed executions reject with the draft's `OperationError`, `DataError`, `NotFoundError`, or
    `InvalidStateError` instead of `UnknownError`.

  Declarative tools no longer fire `toolactivated` and `toolcancel` themselves, because the
  official polyfill now fires both for every tool.

### Patch Changes

- Updated dependencies [81f55db]
  - @mcp-b/webmcp-polyfill@7.0.0
  - @mcp-b/webmcp-ts-sdk@7.0.0
  - @mcp-b/transports@7.0.0

## 6.2.0

### Patch Changes

- Updated dependencies [f2e2de2]
  - @mcp-b/webmcp-ts-sdk@6.2.0
  - @mcp-b/webmcp-polyfill@6.2.0
  - @mcp-b/transports@6.2.0

## 6.1.0

### Minor Changes

- 17852d4: Update the MCP TypeScript SDK (`@modelcontextprotocol/client`, `core` and `server`) to 2.4.0
  and Zod to 4.6.7. Every package now depends on the same SDK version.

### Patch Changes

- Updated dependencies [463e3d4]
- Updated dependencies [17852d4]
- Updated dependencies [463e3d4]
  - @mcp-b/webmcp-polyfill@6.1.0
  - @mcp-b/transports@6.1.0
  - @mcp-b/webmcp-ts-sdk@6.1.0

## 6.0.3

### Patch Changes

- Updated dependencies [d1c3454]
  - @mcp-b/webmcp-polyfill@6.0.3
  - @mcp-b/webmcp-ts-sdk@6.0.3
  - @mcp-b/transports@6.0.3

## 6.0.2

### Patch Changes

- @mcp-b/webmcp-polyfill@6.0.2
- @mcp-b/webmcp-ts-sdk@6.0.2
- @mcp-b/transports@6.0.2

## 6.0.1

### Patch Changes

- @mcp-b/webmcp-polyfill@6.0.1
- @mcp-b/webmcp-ts-sdk@6.0.1
- @mcp-b/transports@6.0.1

## 6.0.0

### Major Changes

- 160acc3: **Breaking: the global MCP-B runtime now extends the upstream WebMCP context.**
  It continues to install automatically from `import '@mcp-b/global'` or the existing
  IIFE, and keeps its default tab/iframe transport setup. Update installed MCP-B
  packages together for this major release.

  ### Migrate browser calls

  ```diff
  - const context = navigator.modelContext;
  + const context = document.modelContext;
  + if (!context) throw new Error('WebMCP is unavailable');
  - const result = await context.executeTool(tool, JSON.stringify(input));
  + const result = await context.executeTool(tool, input);
  ```

  Feature-detect the context as before. `tool` must be a descriptor returned by
  `await context.getTools()`. Imperative tools return JSON strings; native declarative
  tools can return plain text. Direct calls preserve that result, while MCP calls
  normalize both formats into MCP content. Bare `null` results and serialized
  discovery schemas from older Chrome implementations are no longer adapted. Return
  JSON-serializable callback results and catch execution rejections.

  Remove `installTestingShim` from `initializeWebModelContext()` options and
  `window.__webModelContextOptions`. `navigator.modelContextTesting` is removed;
  tests should discover descriptors with `getTools()` and execute them through
  `document.modelContext`. Native contexts are preserved, so older browser previews
  must be upgraded to the current object-input contract.

  ### Extensions and TypeScript

  The declarative API (`toolname`, `tooldescription`, and related attributes) and
  `SubmitEvent.agentInvoked`/`respondWith()` remain available from the standalone
  polyfill while upstream support is pending. MCP output schemas, prompts, and
  resources belong to this package's runtime.

  Core declarations now come from `webmcp-types`. The temporary
  `@mcp-b/webmcp-types` alias only forwards the upstream `WebMCP` namespace. Import
  MCP-B extension types and guards from `@mcp-b/webmcp-ts-sdk`:

  ```ts
  import '@mcp-b/global';
  import { isBrowserMcpServer } from '@mcp-b/webmcp-ts-sdk';

  const context = document.modelContext;
  if (isBrowserMcpServer(context)) {
    const tools = context.listTools(); // MCP-B metadata, including outputSchema.
    console.log(tools);
  }
  ```

  Move schema/response helper imports from `@mcp-b/webmcp-polyfill/schema` to
  `@mcp-b/webmcp-ts-sdk/schema`. Standard `getTools()` remains upstream discovery;
  use MCP discovery or `listTools()` when you need MCP output metadata.

  ### Cleanup and frames

  `cleanupWebModelContext()` closes the MCP server and transport, then restores
  the underlying context. Closing the server aborts every registration made
  through `document.modelContext` while the runtime was installed, so those tools
  also disappear from the underlying context, and calling
  `initializeWebModelContext()` again does not bring them back; register them
  again after re-initializing. Tools registered directly on the underlying
  context, including declarative tools, survive cleanup. The core polyfill and its
  declarative layer stay installed for the document lifetime. Use registration
  AbortControllers to remove your tools and invocation signals to cancel work.

  The transport connects, and announces `mcp-server-ready`, only after the first
  discovery of tools already registered on the underlying context, so a client's
  first `tools/list` is complete. Upstream discovery waits up to 500 ms for frames
  that do not answer, so a page embedding an iframe without WebMCP sees its first
  ready message delayed by about that much.

  Browser discovery and execution now use upstream frame and origin behavior.
  Install the runtime in participating frames and configure `exposedTo`,
  `getTools({ fromOrigins })`, and iframe `tools` permission for cross-origin use.
  The vendored polyfill rejects opaque and extension-scheme exposure origins.
  In a top-level document the MCP server mirrors its own tools and those of
  same-origin descendant frames; a cross-origin child never appears over MCP even
  when `getTools({ fromOrigins })` exposes it. In a non-top frame the server
  mirrors only its own window's tools. Standard `getTools()` can still discover
  exposed ancestor and sibling tools without importing them into the iframe MCP
  bridge.

### Patch Changes

- Updated dependencies [78e8f65]
- Updated dependencies [160acc3]
- Updated dependencies [01aeb9c]
- Updated dependencies [160acc3]
- Updated dependencies [160acc3]
  - @mcp-b/webmcp-ts-sdk@6.0.0
  - @mcp-b/webmcp-polyfill@6.0.0
  - @mcp-b/transports@6.0.0

## 5.1.0

### Patch Changes

- @mcp-b/webmcp-types@5.1.0
- @mcp-b/webmcp-polyfill@5.1.0
- @mcp-b/webmcp-ts-sdk@5.1.0
- @mcp-b/transports@5.1.0

## 5.0.3

### Patch Changes

- Updated dependencies [4dec56a]
- Updated dependencies [4dec56a]
  - @mcp-b/webmcp-ts-sdk@5.0.3
  - @mcp-b/transports@5.0.3
  - @mcp-b/webmcp-types@5.0.3
  - @mcp-b/webmcp-polyfill@5.0.3

## 5.0.2

### Patch Changes

- Updated dependencies [8fa4f02]
  - @mcp-b/transports@5.0.2
  - @mcp-b/webmcp-types@5.0.2
  - @mcp-b/webmcp-polyfill@5.0.2
  - @mcp-b/webmcp-ts-sdk@5.0.2

## 5.0.1

### Patch Changes

- 2056346: Handle legacy native WebMCP contexts that omit EventTarget methods or expose immutable modelContext properties.
- Updated dependencies [2056346]
  - @mcp-b/webmcp-ts-sdk@5.0.1
  - @mcp-b/transports@5.0.1
  - @mcp-b/webmcp-types@5.0.1
  - @mcp-b/webmcp-polyfill@5.0.1

## 5.0.0

### Major Changes

- de0b41c: Move protocol behavior to the official MCP TypeScript SDK v2. The browser
  adapter exposes its composed `McpServer`, removes legacy helper APIs, and keeps
  global initialization side-effect-only through `document.modelContext`.
- de0b41c: Require `allowedOrigins` when you configure a transport. `TransportConfiguration`
  wrapped both transport option types in `Partial<>`, which made the required
  `allowedOrigins` omissible; `initializeWebModelContext` then filled it with
  `['*']`. Configuring a transport at all — to set `channelId`, say — silently
  disabled origin validation, the one thing the option exists to enforce.

  Zero-configuration is unchanged: `initializeWebModelContext()` with no
  `transport` still defaults to `['*']`. Only an explicit partial object breaks,
  and it breaks at compile time with the origins named:

  ```ts
  initializeWebModelContext({
    transport: { tabServer: { allowedOrigins: ['https://app.example.com'] } },
  });
  ```

### Patch Changes

- de0b41c: Retire `@mcp-b/codemode` and `@mcp-b/extension-tools`. Both were published and
  neither ships from this release. `@mcp-b/extension-tools` is replaced by
  `@mcp-b/webmcp-extension`, which covers the same MV3 ground with the official MCP
  client; `@mcp-b/codemode` users should move to `@cloudflare/codemode/browser`.
  The vendored chrome-devtools-mcp fork is also gone — use upstream
  `chrome-devtools-mcp` directly.
- de0b41c: Point the `browser` export condition at the ESM build instead of the IIFE. The
  IIFE bundle has no named exports, so bundlers that honor the `browser` field
  (webpack 4, browserify, parcel 1, metro) resolved every named import to
  `undefined` and inlined a second copy of the transports, polyfill and SDK. The
  IIFE is still reachable through the `./iife` export and by direct path.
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
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [f1dbaa0]
- Updated dependencies [f80daeb]
  - @mcp-b/webmcp-types@5.0.0
  - @mcp-b/webmcp-ts-sdk@5.0.0
  - @mcp-b/transports@5.0.0
  - @mcp-b/webmcp-polyfill@5.0.0

## 4.0.0

### Major Changes

- abaf5d0: Align the WebMCP runtime surface with Chrome 152 and the current document-first API.

  This follows the current first-party WebMCP sources: the W3C WebMCP draft, Chrome's WebMCP imperative API docs, and MCP SEP-2106 for MCP JSON Schema 2020-12 output behavior. `outputSchema` remains MCP-B helper metadata because the current W3C/Chrome WebMCP tool dictionary does not define or enforce it.

  `registerTool` now resolves `undefined`; use `registerTool(tool, { signal })` and abort the signal to unregister tools. `unregisterTool` remains as deprecated compatibility where present.

  The standard producer path is `document.modelContext.getTools()` plus `document.modelContext.executeTool(tool, inputArgsJson)`. Deprecated name-based helpers remain MCP-B compatibility APIs.

  Native tool backfill now supports current `getTools`/`executeTool` contexts, MCP transport output schemas preserve rootless object schemas by adding `type: "object"` on the MCP boundary, and Chrome DevTools WebMCP calls preserve `structuredContent` alongside MCP content blocks. The documentation now calls out the breaking migration path and links to the upstream WebMCP and MCP sources that drive it.

### Patch Changes

- Updated dependencies [abaf5d0]
- Updated dependencies [d05ea62]
- Updated dependencies [6b60264]
  - @mcp-b/webmcp-types@4.0.0
  - @mcp-b/webmcp-polyfill@4.0.0
  - @mcp-b/webmcp-ts-sdk@4.0.0
  - @mcp-b/transports@4.0.0

## 3.0.0

### Major Changes

- Align the global bundle with the WebMCP v3 document-first API. `document.modelContext` is the canonical surface through the bundled polyfill; `navigator.modelContext` remains available as a deprecated migration fallback.

### Patch Changes

- Updated dependencies [4f3cc5e]
  - @mcp-b/webmcp-types@3.0.0
  - @mcp-b/webmcp-polyfill@3.0.0
  - @mcp-b/webmcp-ts-sdk@3.0.0
  - @mcp-b/transports@3.0.0

## 2.3.1

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.3.1
  - @mcp-b/webmcp-polyfill@2.3.1
  - @mcp-b/webmcp-ts-sdk@2.3.1
  - @mcp-b/transports@2.3.1

## 2.3.0

### Minor Changes

- 9289d98: Track the April 23, 2026 WebMCP draft.
  - `registerTool(tool, options?)` accepts `ModelContextRegisterToolOptions { signal?: AbortSignal }`. Aborting the signal unregisters the tool. Pre-aborted signals short-circuit registration with a console warning.
  - `unregisterTool(name)` is `@deprecated` (removed from the spec on April 23, 2026). It still works against current Chrome Beta 147 and emits a one-time runtime deprecation warning. It will be removed in the next major version.
  - `ToolAnnotations` adds `untrustedContentHint` per the April 23 draft.
  - `@mcp-b/react-webmcp` and `@mcp-b/usewebmcp` use a per-effect `AbortController` for cleanup. On runtimes that ignore the second arg (Chrome Beta 147 native), aborting cannot remove the tool. Install `@mcp-b/global` or `@mcp-b/webmcp-polyfill` to mitigate this.
  - `BrowserMcpServer.registerTool(tool, options?)` forwards `options.signal` to the underlying native context when supported. The deprecated `{ unregister }` return handle is preserved for back-compat and will be removed in the next major version.

  Closes #188.

### Patch Changes

- Add future-facing producer shims for Chrome's WebMCP surface, including `getTools()`, `ontoolchange`, and `toolchange` support.

  Continue registering tools through the WebMCP transport when native Chrome exposes `navigator.modelContext` but blocks mirrored `registerTool()` calls inside permission-policy-restricted iframes.

- Updated dependencies
- Updated dependencies [9289d98]
  - @mcp-b/webmcp-types@2.3.0
  - @mcp-b/webmcp-polyfill@2.3.0
  - @mcp-b/webmcp-ts-sdk@2.3.0
  - @mcp-b/transports@2.3.0

## 2.2.1

### Patch Changes

- Add compatibility shims for Chrome's producer-facing `getTools()`, `ontoolchange`, and `toolchange` APIs.
- Avoid iframe crashes when native Chrome exposes `navigator.modelContext` but denies tool registration through permissions policy.
- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.2.1

## 2.2.0

### Patch Changes

- 2540527: Align MCP-B with the latest WebMCP compatibility direction by deprecating removed context APIs, accepting tool-object unregistration, and keeping the legacy unregister handle available as a deprecated compatibility path in MCP-B wrappers.
- Updated dependencies
- Updated dependencies [2540527]
  - @mcp-b/transports@2.2.0
  - @mcp-b/webmcp-types@2.2.0
  - @mcp-b/webmcp-polyfill@2.2.0
  - @mcp-b/webmcp-ts-sdk@2.2.0

## 2.1.0

### Patch Changes

- @mcp-b/webmcp-types@2.1.0
- @mcp-b/webmcp-polyfill@2.1.0
- @mcp-b/webmcp-ts-sdk@2.1.0
- @mcp-b/transports@2.1.0

## 2.0.13

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@2.0.13
  - @mcp-b/webmcp-types@2.0.13
  - @mcp-b/webmcp-polyfill@2.0.13
  - @mcp-b/webmcp-ts-sdk@2.0.13

## 2.0.12

### Patch Changes

- @mcp-b/webmcp-types@2.0.12
- @mcp-b/webmcp-polyfill@2.0.12
- @mcp-b/webmcp-ts-sdk@2.0.12
- @mcp-b/transports@2.0.12

## 2.0.11

### Patch Changes

- @mcp-b/webmcp-types@2.0.11
- @mcp-b/webmcp-polyfill@2.0.11
- @mcp-b/webmcp-ts-sdk@2.0.11
- @mcp-b/transports@2.0.11

## 2.0.10

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.0.10
  - @mcp-b/transports@2.0.10
  - @mcp-b/webmcp-types@2.0.10
  - @mcp-b/webmcp-polyfill@2.0.10

## 2.0.9

### Patch Changes

- Fix duplicate tool invocations when multiple bundles import @mcp-b/global in the same window
- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.0.9
  - @mcp-b/transports@2.0.9
  - @mcp-b/webmcp-types@2.0.9
  - @mcp-b/webmcp-polyfill@2.0.9

## 2.0.8

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.8
  - @mcp-b/webmcp-polyfill@2.0.8
  - @mcp-b/webmcp-ts-sdk@2.0.8
  - @mcp-b/transports@2.0.8

## 2.0.7

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.7
  - @mcp-b/webmcp-polyfill@2.0.7
  - @mcp-b/webmcp-ts-sdk@2.0.7
  - @mcp-b/transports@2.0.7

## Unreleased

### Major Changes

- BREAKING: Tool operations are now sourced from `navigator.modelContextTesting`.
  - MCP `tools/list` and `tools/call` are routed through `modelContextTesting`.
  - Tool list update notifications are forwarded from `registerToolsChangedCallback`.
  - Initialization now throws if `navigator.modelContextTesting` is unavailable.

## 2.0.0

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

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@0.0.0

## 0.0.0

### Patch Changes

- fix: improve error handling and logging across WebMCP tools
  - Fix silent failures in McpContext.ts - all catch blocks now log with context
  - Fix overly broad catch in WebMCPToolHub.syncToolsForPage - now returns error state
  - Improve error classification in call_webmcp_tool with actionable guidance
  - Add warning when localStorage access fails in logger.ts
  - Remove 51 misleading "verbose logging removed" placeholder comments
  - Differentiate expected timeouts from unexpected errors in WebMCP connections

## 0.0.0

### Patch Changes

- **Chrome DevTools MCP:**
  - feat: Create new browser window for each MCP session instead of tab - prevents multiple clients from interfering with each other
  - feat: Restore autoConnect default to true - automatically reconnects to existing browser sessions
  - fix: Rename export constant listWebMCPTools to match tool name

  **Global Package:**
  - fix: Remove verbose console logging to reduce spam during tool registration/unregistration

## 0.0.0-beta-20260109203913

### Patch Changes

- Add navigation tool debugging logs

  **Improvements:**
  - Log when tools indicate they will trigger navigation via metadata
  - Better visibility into navigation-triggering tool executions for debugging
  - Non-breaking addition to existing tool execution flow

- Updated dependencies
  - @mcp-b/transports@0.0.0-beta-20260109203913

## 1.2.1

### Patch Changes

- b57ebab: fix: return structuredContent when outputSchema is defined

  When a tool is registered with an outputSchema, the MCP specification requires the execute result to include both content and structuredContent. This fix ensures compliance with the MCP spec by:
  - Returning structuredContent in the MCP response when outputSchema is provided
  - Passing through structuredContent in the @mcp-b/global bridge handler
  - Adding InferOutput utility type for better Zod schema type inference

## 1.2.1-beta.0

### Patch Changes

- 057071a: fix: return structuredContent when outputSchema is defined

  When a tool is registered with an outputSchema, the MCP specification requires the execute result to include both content and structuredContent. This fix ensures compliance with the MCP spec by:
  - Returning structuredContent in the MCP response when outputSchema is provided
  - Passing through structuredContent in the @mcp-b/global bridge handler
  - Adding InferOutput utility type for better Zod schema type inference

## 1.2.0

### Minor Changes

- Stable release of all packages with backwards-compatible improvements.

### Patch Changes

- 02833d3: Bump all packages to new beta release
- 1f26978: Beta release for testing
- 7239bb5: Bump all packages to new beta release
- b8c2ea5: Beta release bump
- Updated dependencies [02833d3]
- Updated dependencies [1f26978]
- Updated dependencies [7239bb5]
- Updated dependencies [1f26978]
- Updated dependencies [b8c2ea5]
- Updated dependencies
  - @mcp-b/transports@1.2.0
  - @mcp-b/webmcp-ts-sdk@1.1.0

## 1.1.3-beta.4

### Patch Changes

- Bump all packages to new beta release
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.4
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.3

## 1.1.3-beta.3

### Patch Changes

- Bump all packages to new beta release
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.3
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.2

## 1.1.3-beta.2

### Patch Changes

- Beta release bump
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.2
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.1

## 1.1.3-beta.1

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.1

## 1.1.3-beta.0

### Patch Changes

- Beta release for testing
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.0
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.0

## 1.1.2

### Patch Changes

- 197fabb: fix: clean rebuild of IIFE bundle to remove stale build artifacts

  The previous 1.1.1 release had a stale build with external dependency references. This release includes a clean rebuild that properly bundles all dependencies.

## 1.1.1

### Patch Changes

- 450e2fa: fix: rebuild IIFE bundle with properly bundled dependencies

  Republish the IIFE build with all dependencies properly bundled. The previous published version had external dependency references that caused "ReferenceError: \_\_mcp_b_transports is not defined" when loaded via script tag.

- Updated dependencies [450e2fa]
  - @mcp-b/transports@1.1.1

## 1.1.0

### Minor Changes

- Add dual-server mode with iframe support
  - Implemented dual-server mode allowing multiple MCP server instances
  - Added iframe-based server communication support
  - Enhanced navigator.modelContext polyfill with multi-server capabilities
  - Improved tool registration and management for complex multi-server scenarios

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@1.1.0

## 1.0.15

### Patch Changes

- Fix IIFE build bundling issue - ensure all dependencies are properly bundled

## 1.0.14

### Patch Changes

- Update documentation and publish packages:
  - @mcp-b/global: Add comprehensive IIFE script tag documentation with usage examples and comparison table
  - @mcp-b/webmcp-ts-sdk: Publish latest version
  - @mcp-b/react-webmcp: Publish latest version
- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@1.0.1
