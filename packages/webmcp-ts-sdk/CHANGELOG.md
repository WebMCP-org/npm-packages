# @mcp-b/webmcp-ts-sdk

## 7.1.3

### Patch Changes

- ee1a4bb: Preserve MCP tool results and error flags returned from same-origin iframes.
  - @mcp-b/webmcp-polyfill@7.1.3

## 7.1.2

### Patch Changes

- Updated dependencies [8a69507]
  - @mcp-b/webmcp-polyfill@7.1.2

## 7.1.1

### Patch Changes

- 43ea029: Update `@w3c/webmcp-polyfill` to 0.2.2. `registerTool()` now rejects a description that is only
  ASCII whitespace with `InvalidStateError`, as it does an empty one. A schema or `executeTool()`
  input whose `toJSON()` returns a JSON primitive now rejects with `TypeError`.

  A declarative form whose `toolname` was already taken now registers after any later change to the
  form, once the name is free.

- Updated dependencies [43ea029]
  - @mcp-b/webmcp-polyfill@7.1.1

## 7.1.0

### Minor Changes

- 3921f78: Update `@w3c/webmcp-polyfill` and `webmcp-types` to 0.2.1 for the draft's
  `modelContext.waitForToolsUntil(promise)`. `BrowserMcpServer` forwards it to the underlying
  context.

### Patch Changes

- 9471c84: Update the MCP SDK to 2.5.0.
- 9b3aa33: Tools registered through `BrowserMcpServer` no longer fail when native WebMCP calls `execute`
  without the options argument, as Chrome before 155 does. The callback then receives a signal
  that never aborts. A native tool whose schema is a JSON string is still not exposed over MCP,
  and the warning now says the browser is too old instead of calling the schema malformed.
- Updated dependencies [3921f78]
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

## 6.2.0

### Minor Changes

- f2e2de2: Publish a tool descriptor's `_meta` as the MCP tool's `_meta` in `tools/list`, so MCP Apps tools can link their UI with `_meta.ui.resourceUri` through `registerTool()` and `useWebMCP()`. Previously the field was silently dropped. It is not mirrored to the browser's model context, and a non-object `_meta` rejects with `TypeError`.

### Patch Changes

- @mcp-b/webmcp-polyfill@6.2.0

## 6.1.0

### Minor Changes

- 17852d4: Update the MCP TypeScript SDK (`@modelcontextprotocol/client`, `core` and `server`) to 2.4.0
  and Zod to 4.6.7. Every package now depends on the same SDK version.

### Patch Changes

- 463e3d4: Update `webmcp-types` to 0.1.10, the version `@w3c/webmcp-polyfill` resolves. It adds
  `ontoolactivated` and `ontoolcancel` to `ModelContext`, so an object you type as `ModelContext`
  yourself now needs both.
- Updated dependencies [463e3d4]
- Updated dependencies [463e3d4]
  - @mcp-b/webmcp-polyfill@6.1.0

## 6.0.3

### Patch Changes

- Updated dependencies [d1c3454]
  - @mcp-b/webmcp-polyfill@6.0.3

## 6.0.2

### Patch Changes

- @mcp-b/webmcp-polyfill@6.0.2

## 6.0.1

### Patch Changes

- @mcp-b/webmcp-polyfill@6.0.1

## 6.0.0

### Major Changes

- 160acc3: **Breaking: browser operations now delegate to the upstream WebMCP context.**
  The existing constructor remains supported and installs the polyfill when needed:

  ```ts
  import { BrowserMcpServer } from '@mcp-b/webmcp-ts-sdk';

  const server = new BrowserMcpServer({ name: 'my-app', version: '1.0.0' });
  ```

  `BrowserMcpServer`, `@mcp-b/global`, and `@mcp-b/transports` remain separate packages.
  Keep your `connect()` and `close()` calls. The optional `{ native }` override also
  remains supported, but supplied contexts must implement the upstream API. The
  constructor alone leaves `document.modelContext` pointing at the underlying core;
  use `@mcp-b/global` to install the extended document API and default transport.

  ### Migrate execution and non-browser servers

  ```diff
  - const result = await server.executeTool(tool, JSON.stringify(input));
  + const result = await server.executeTool(tool, input);
  ```

  Use a descriptor from `await server.getTools()`. Direct execution preserves the
  underlying result: imperative tools return JSON strings, while native declarative
  tools can return plain text. Over MCP, a native result that parses to a JSON object
  becomes structured content (an MCP result envelope passes through unchanged); a
  JSON string is returned as its content; any other native result, including
  numbers, booleans, `null`, and arrays, is returned as text exactly as the context
  produced it, so a native `null` is a success result whose text is `null`. A callback
  result is passed through as an MCP result only when it is a valid `CallToolResult`
  whose content items use the MCP content types; any other object, such as a rich-text
  document with its own `type` and `content` fields, becomes text plus
  `structuredContent`. Callbacks must return JSON-serializable values: direct execution
  rejects any other result with `UnknownError` instead of stringifying it. The adapter
  no longer parses string discovery schemas. Execution errors and browser access checks
  now follow the supplied context. Older native previews are preserved, not upgraded
  by polyfill installation.

  Tool handlers now receive `(input, { signal })`; pass the signal to cancellable
  operations. Use an invocation signal to cancel running work rather than relying on
  unregistering a tool to cancel it. MCP schema validation still runs on MCP calls;
  direct browser execution invokes the callback without that validation, so validate
  there when serving untrusted browser input.

  The adapter no longer implements a standalone WebMCP runtime. The constructor still
  succeeds without a WebMCP context, that is with no `document` (server-side module
  evaluation) or on an insecure page (the polyfill does not install), and the server
  then serves MCP only: `registerTool()`, `registerPrompt()`, `registerResource()`,
  `listTools()`, `connect()`, and `close()` work, no browser context receives the
  tools, `getTools()` and `executeTool()` reject with `InvalidStateError`,
  `syncNativeTools()` resolves without effect, and no `toolchange` events fire. In
  service workers or Node.js, use `McpServer` from `@modelcontextprotocol/server`;
  its registration API is `server.registerTool(name, config, handler)`, with
  `RegisteredTool.remove()` for cleanup. Browser tests should run in a secure browser
  page with the polyfill, or inject a conforming context. Every consumer of this
  package now bundles `@mcp-b/webmcp-polyfill` (about 28 KB minified, 10 KB gzip) for
  the constructor's install call.

  ### Lifecycle events

  `BrowserMcpServer` exposes `ontoolactivated` and `ontoolcancel` next to
  `ontoolchange`, and re-dispatches the underlying context's `toolactivated` and
  `toolcancel` events on itself as plain `Event` objects that carry the same
  `toolName`, so listeners on `document.modelContext` see them under `@mcp-b/global`.

  ### Move types and helpers

  ```diff
  - import type { ToolDescriptor, ModelContextWithExtensions } from '@mcp-b/webmcp-types';
  - import { normalizeInputSchema, normalizeToolResponse } from '@mcp-b/webmcp-polyfill/schema';
  + import type { ToolDescriptor, ModelContextWithExtensions } from '@mcp-b/webmcp-ts-sdk';
  + import { normalizeInputSchema, normalizeToolResponse } from '@mcp-b/webmcp-ts-sdk/schema';
  ```

  Standard browser types use `import type { WebMCP } from 'webmcp-types'`. This
  package re-exports `WebMCP` through `@mcp-b/webmcp-polyfill`, so importing it brings
  the polyfill's `SubmitEvent` (`agentInvoked`, `respondWith()`) and global
  `ModelContext` declarations into scope.
  Replace `ChromeModelContext`/`ChromeModelContextExtensions` with
  `WebMCP.ModelContext`, and execution options with
  `WebMCP.ModelContextExecuteToolOptions`. Navigator and testing-shim types are removed.
  Schema input inference now follows upstream; preserve literals with `as const`
  when declaring schemas separately. `RegisteredTool.title` is required, and
  `inputSchema` is an object when present; update mocks accordingly.

  The `/schema` entry exports `normalizeInputSchema()`, `normalizeToolResponse()`,
  `isMcpStandardSchema()`, and the `ToolInputSchema` and `NormalizedInputSchema` types.
  The other `@mcp-b/webmcp-polyfill/schema` helpers are removed, including
  `parseChromeToolInput()`, `serializeChromeToolResult()`, the error factories,
  descriptor coercion and validation, `serializeInputSchema()`, `withAbortSignal()`,
  and the browser-origin and access checks. Use the context's execution API and your
  own abort handling.

  ### Discovery and exposure

  MCP mirroring includes the server's own document. A top-level document also mirrors
  its same-origin descendant frames; a framed document mirrors only its own tools, so
  an embedder cannot reach a framed page's children through it. Duplicate-name checks
  count only this document's registrations: a local `registerTool()` takes over a
  name held by a mirrored child-frame tool once the underlying context accepts it,
  and a child's same-named tool is mirrored after the local one is unregistered. When
  a mirrored frame is removed, the first failed call to one of its tools drops the
  stale mirrors. Standard `getTools()` still delegates to upstream frame discovery;
  identify a tool by its descriptor's `window`/`origin` when names overlap. Keep
  using `listTools()` or MCP discovery for MCP-specific metadata such as
  `outputSchema`.

  The vendored polyfill rejects opaque and extension-scheme `exposedTo` entries before
  publication. Use supported trusted web origins and retain explicit exposure
  restrictions. MCP peer-origin restrictions remain enforced by the adapter.

### Patch Changes

- 78e8f65: A tool registered in a frame that WebMCP's `tools` Permissions Policy blocks, such as a
  cross-origin iframe without `allow="tools"` or with a host page that has no WebMCP,
  stays available over MCP and logs a warning. Previously the registration rejected and
  the frame exposed no tools at all.
- Updated dependencies [160acc3]
- Updated dependencies [01aeb9c]
  - @mcp-b/webmcp-polyfill@6.0.0

## 5.1.0

### Patch Changes

- @mcp-b/webmcp-types@5.1.0
- @mcp-b/webmcp-polyfill@5.1.0

## 5.0.3

### Patch Changes

- 4dec56a: Snapshot tool exposure allowlists at registration and compare their parsed origins, so caller mutations cannot change access and equivalent origin URLs match consistently. Reset peer identity when switching transports and detach origin callbacks on reconnect or close, preventing restricted tools from remaining exposed after reconnecting to an unidentified peer.

  Reject duplicate connections before changing the active peer's permissions. Close failed connection attempts and clear their exposure state so a retry cannot inherit another peer's access.

  Keep restricted tools hidden from opaque peers whose origin serializes as `null`, while preserving exact extension-origin allowlists when the current browser does not recognize their URL scheme.
  - @mcp-b/webmcp-types@5.0.3
  - @mcp-b/webmcp-polyfill@5.0.3

## 5.0.2

### Patch Changes

- @mcp-b/webmcp-types@5.0.2
- @mcp-b/webmcp-polyfill@5.0.2

## 5.0.1

### Patch Changes

- 2056346: Handle legacy native WebMCP contexts that omit EventTarget methods or expose immutable modelContext properties.
  - @mcp-b/webmcp-types@5.0.1
  - @mcp-b/webmcp-polyfill@5.0.1

## 5.0.0

### Major Changes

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

- de0b41c: Move protocol behavior to the official MCP TypeScript SDK v2. The browser
  adapter exposes its composed `McpServer`, removes legacy helper APIs, and keeps
  global initialization side-effect-only through `document.modelContext`.
- de0b41c: Drop the `zod` peer dependency and remove the `zodToJsonSchema` / `isZodSchema`
  helpers. Tool, prompt and resource schemas are now plain JSON Schema objects,
  matching what `document.modelContext` accepts natively, so passing a Zod schema
  to `useWebMCPPrompt` or `registerTool` no longer works. Convert at the call site
  with `z.toJSONSchema(schema)` (Zod 4) and keep Zod as your own dependency if you
  still want it for validation.
- f80daeb: Return `RegisteredTool.inputSchema` from `getTools()` as a JSON Schema object
  instead of a serialized string, following webmcp#241 and Chrome 154.0.8013.
  The polyfill and the standalone `BrowserMcpServer` both parse a fresh object
  per call, exactly like Blink parsing its serialized copy; a schema whose
  custom `toJSON` serializes to non-object JSON is omitted rather than surfaced
  as a value consumers would mistake for a pre-154 serialized string.

  Consumers stay compatible with both generations of Chrome: the browser-server
  native backfill and the relay embed accept the object shape from new Chrome and
  the string shape that the 149–156 Origin Trial population still returns. The
  `RegisteredTool.inputSchema` type widens to `InputSchema | string` to make that
  branching explicit.

  Before this, Chrome ≥154.0.8013 broke native tool mirroring entirely:
  `JSON.parse` on the new object threw, and every native tool — including
  child-frame tools — was dropped as malformed.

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
- f1dbaa0: Align declarative form execution with Chromium and the upstream Web Platform
  Tests. Autosubmit now preserves native event ordering, opaque documents report
  their effective origin, and the composed runtime forwards behavior-only form
  registration changes.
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
  - @mcp-b/webmcp-polyfill@5.0.0

## 4.0.0

### Major Changes

- abaf5d0: Align the WebMCP runtime surface with Chrome 152 and the current document-first API.

  This follows the current first-party WebMCP sources: the W3C WebMCP draft, Chrome's WebMCP imperative API docs, and MCP SEP-2106 for MCP JSON Schema 2020-12 output behavior. `outputSchema` remains MCP-B helper metadata because the current W3C/Chrome WebMCP tool dictionary does not define or enforce it.

  `registerTool` now resolves `undefined`; use `registerTool(tool, { signal })` and abort the signal to unregister tools. `unregisterTool` remains as deprecated compatibility where present.

  The standard producer path is `document.modelContext.getTools()` plus `document.modelContext.executeTool(tool, inputArgsJson)`. Deprecated name-based helpers remain MCP-B compatibility APIs.

  Native tool backfill now supports current `getTools`/`executeTool` contexts, MCP transport output schemas preserve rootless object schemas by adding `type: "object"` on the MCP boundary, and Chrome DevTools WebMCP calls preserve `structuredContent` alongside MCP content blocks. The documentation now calls out the breaking migration path and links to the upstream WebMCP and MCP sources that drive it.

### Patch Changes

- d05ea62: Declare the MCP TypeScript SDK as a runtime dependency for browser packages that emit runtime SDK imports.
- Updated dependencies [abaf5d0]
- Updated dependencies [6b60264]
  - @mcp-b/webmcp-types@4.0.0
  - @mcp-b/webmcp-polyfill@4.0.0

## 3.0.0

### Major Changes

- Align the browser-adapted SDK with the WebMCP v3 document-first API through `@mcp-b/webmcp-types@3.0.0` and `@mcp-b/webmcp-polyfill@3.0.0`.

### Patch Changes

- Updated dependencies [4f3cc5e]
  - @mcp-b/webmcp-types@3.0.0
  - @mcp-b/webmcp-polyfill@3.0.0

## 2.3.1

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.3.1
  - @mcp-b/webmcp-polyfill@2.3.1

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

## 2.2.1

### Patch Changes

- Add future-facing producer APIs for Chrome's WebMCP surface, including `getTools()`, `ontoolchange`, and `toolchange` event support.
- Continue registering tools through the WebMCP transport when native Chrome blocks the mirrored `registerTool()` call inside permission-policy-restricted iframes.

## 2.2.0

### Patch Changes

- 2540527: Align MCP-B with the latest WebMCP compatibility direction by deprecating removed context APIs, accepting tool-object unregistration, and keeping the legacy unregister handle available as a deprecated compatibility path in MCP-B wrappers.
- Updated dependencies [2540527]
  - @mcp-b/webmcp-types@2.2.0
  - @mcp-b/webmcp-polyfill@2.2.0

## 2.1.0

### Patch Changes

- @mcp-b/webmcp-types@2.1.0
- @mcp-b/webmcp-polyfill@2.1.0

## 2.0.13

### Patch Changes

- @mcp-b/webmcp-types@2.0.13
- @mcp-b/webmcp-polyfill@2.0.13

## 2.0.12

### Patch Changes

- @mcp-b/webmcp-types@2.0.12
- @mcp-b/webmcp-polyfill@2.0.12

## 2.0.11

### Patch Changes

- @mcp-b/webmcp-types@2.0.11
- @mcp-b/webmcp-polyfill@2.0.11

## 2.0.10

### Patch Changes

- Remove noisy console.warn from toTransportSchema for empty schemas and schemas without root type. The normalization behavior is correct — no need to warn consumers.
  - @mcp-b/webmcp-types@2.0.10
  - @mcp-b/webmcp-polyfill@2.0.10

## 2.0.9

### Patch Changes

- Fix duplicate tool invocations when multiple bundles import @mcp-b/global in the same window
  - @mcp-b/webmcp-types@2.0.9
  - @mcp-b/webmcp-polyfill@2.0.9

## 2.0.8

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.8
  - @mcp-b/webmcp-polyfill@2.0.8

## 2.0.7

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.7
  - @mcp-b/webmcp-polyfill@2.0.7

## 1.1.0

### Minor Changes

- Stable release of all packages with backwards-compatible improvements.

### Patch Changes

- 02833d3: Bump all packages to new beta release
- 1f26978: Beta release for testing
- 7239bb5: Bump all packages to new beta release
- b8c2ea5: Beta release bump

## 1.0.2-beta.3

### Patch Changes

- Bump all packages to new beta release

## 1.0.2-beta.2

### Patch Changes

- Bump all packages to new beta release

## 1.0.2-beta.1

### Patch Changes

- Beta release bump

## 1.0.2-beta.0

### Patch Changes

- Beta release for testing

## 1.0.1

### Patch Changes

- Update documentation and publish packages:
  - @mcp-b/global: Add comprehensive IIFE script tag documentation with usage examples and comparison table
  - @mcp-b/webmcp-ts-sdk: Publish latest version
  - @mcp-b/react-webmcp: Publish latest version
