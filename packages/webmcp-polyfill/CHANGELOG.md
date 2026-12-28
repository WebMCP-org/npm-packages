# @mcp-b/webmcp-polyfill

## 7.1.3

## 7.1.2

### Patch Changes

- 8a69507: A declarative form whose `toolname` was taken by a `registerTool()` tool now registers after any
  later change to the form, once the name is free.

## 7.1.1

### Patch Changes

- 43ea029: Update `@w3c/webmcp-polyfill` to 0.2.2. `registerTool()` now rejects a description that is only
  ASCII whitespace with `InvalidStateError`, as it does an empty one. A schema or `executeTool()`
  input whose `toJSON()` returns a JSON primitive now rejects with `TypeError`.

  A declarative form whose `toolname` was already taken now registers after any later change to the
  form, once the name is free.

## 7.1.0

### Minor Changes

- 3921f78: Update `@w3c/webmcp-polyfill` and `webmcp-types` to 0.2.1 for the draft's
  `modelContext.waitForToolsUntil(promise)`. `BrowserMcpServer` forwards it to the underlying
  context.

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

## 6.2.0

## 6.1.0

### Minor Changes

- 463e3d4: `@mcp-b/webmcp-polyfill` and `@mcp-b/webmcp-types` are deprecated. Use the official
  `@w3c/webmcp-polyfill` and `webmcp-types` packages instead.

  `@mcp-b/webmcp-polyfill` now depends on `@w3c/webmcp-polyfill` instead of bundling a copy of
  its source. It still adds declarative tools until the official polyfill ships them. Runtime
  behavior is unchanged.

### Patch Changes

- 463e3d4: Update `webmcp-types` to 0.1.10, the version `@w3c/webmcp-polyfill` resolves. It adds
  `ontoolactivated` and `ontoolcancel` to `ModelContext`, so an object you type as `ModelContext`
  yourself now needs both.

## 6.0.3

### Patch Changes

- d1c3454: A declarative form that lost a name to an earlier form no longer takes the name over when its
  attributes change. The registered form keeps the tool until it is removed or renamed, matching
  Chrome and the WebMCP WPT.

## 6.0.2

## 6.0.1

## 6.0.0

### Major Changes

- 160acc3: **Breaking: replace the MCP-B core implementation with the upstream WebMCP polyfill.**
  Declarative tools remain available until upstream supports them.
  This package vendors [upstream revision `6bf6c57`](https://github.com/webmachinelearning/webmcp-polyfill/tree/6bf6c57bbaf3d1173d7737cfb79572632d9b7871)
  and uses `webmcp-types@0.1.9` for the browser contract.

  The existing package name remains available as a temporary compatibility alias.
  It will eventually be removed; no removal date is set. Sites using declarative
  tools should keep it until the upstream polyfill supports them. Follow the
  [official upstream installation instructions](https://github.com/webmachinelearning/webmcp-polyfill#readme)
  when migrating to its distribution. Until that release is available, keep using
  `@mcp-b/webmcp-polyfill` with the changes below.

  ### Replace initialization and cleanup

  ```diff
  - import { initializeWebMCPPolyfill } from '@mcp-b/webmcp-polyfill';
  - initializeWebMCPPolyfill({ installTestingShim: true });
  + import { installWebMCP } from '@mcp-b/webmcp-polyfill';
  + installWebMCP();
  ```

  `installWebMCP()` takes no options. Remove imports of `WebMCPPolyfillInitOptions`
  and calls to `cleanupWebMCPPolyfill()`: the upstream context lives for the lifetime
  of the document. To remove tools, pass an `AbortController`'s signal to
  `registerTool(tool, { signal })` and abort that controller during cleanup. Tests
  that need a completely fresh runtime should create a new page or document realm.

  The `@mcp-b/webmcp-polyfill/iife` export and `dist/index.iife.js` script still install
  automatically. The script's global is now `WebMCPPolyfill.installWebMCP` (formerly
  `WebMCPPolyfill.initializeWebMCPPolyfill`), and it ignores
  `window.__webMCPPolyfillOptions`; remove that assignment. An ESM import alone does
  not install the polyfill. Pin the major in CDN URLs (`@mcp-b/webmcp-polyfill@6`);
  pages that are not ready to migrate pin `@5` instead of `@latest`.

  ### Use the document API and object input

  `navigator.modelContext`, `navigator.modelContextTesting`, and the testing shim
  are removed. Replace name-based testing calls and JSON-string arguments with a
  descriptor from `getTools()` and an input object:

  ```diff
  - const result = await navigator.modelContextTesting.executeTool('search', JSON.stringify({ query: 'docs' }));
  + const context = document.modelContext;
  + if (!context) throw new Error('WebMCP is unavailable');
  + const tool = (await context.getTools()).find((tool) => tool.name === 'search');
  + if (!tool) throw new Error('Search tool is unavailable');
  + const result = JSON.parse(await context.executeTool(tool, { query: 'docs' }));
  ```

  - `executeTool()` resolves to a JSON string. Parse it once, including when the
    callback returns a string or `null`. The former unquoted-string and bare-`null`
    compatibility paths are gone.
  - Return JSON-serializable values from callbacks. `undefined`, functions, cyclic
    objects, and other non-serializable results now reject instead of falling back
    to text.
  - Every failed invocation rejects with `UnknownError: Tool execution failed`.
    The upstream core does not forward the reason a callback threw or rejected,
    so the former validation and execution messages are gone. Tools registered
    through `@mcp-b/global` or `BrowserMcpServer` that need to report details
    should return an error-flagged MCP result (`isError: true`) instead of throwing.
  - `RegisteredTool.inputSchema` is an object when present. Remove branches that
    parse a serialized schema. Use `tool.title || tool.name` for display labels.
  - Input schemas provide metadata and TypeScript inference, not runtime argument
    validation. Validate untrusted input in the callback.
  - Registration signals remove tools. Use the separate
    `executeTool(tool, input, { signal })` signal to cancel an invocation, and pass
    the callback's `(input, { signal })` signal to cancellable work.

  ### Move MCP-B extensions to their packages

  | Previous use of the core package                                                              | Migration                                                                                   |
  | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
  | Declarative tools, `SubmitEvent.agentInvoked`, or `respondWith()`                             | Keep using this package until upstream declarative support is available.                    |
  | MCP `outputSchema`, prompts, resources, or transports                                         | Use `@mcp-b/global`, or configure `BrowserMcpServer` from `@mcp-b/webmcp-ts-sdk`.           |
  | `@mcp-b/webmcp-polyfill/schema`                                                               | Import schema conversion and MCP response helpers from `@mcp-b/webmcp-ts-sdk/schema`.       |
  | Legacy Chrome input/result parsing, error factories, or browser-access helpers from `/schema` | Remove them; the upstream context owns browser execution, serialization, and access checks. |

  `cleanupWebModelContext()` from `@mcp-b/global` removes its extensions and restores
  the underlying context; it does not uninstall the core polyfill or its declarative layer.

  `withAbortSignal` is removed; pass the execute callback's `signal` to cancellable
  work instead.

  ### Update declarative tool code
  - Declarative results are JSON strings like every other `executeTool()` result.
    A string passed to `respondWith()` arrived as plain text, as in Chrome; parse it now:

    ```diff
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        event.respondWith?.(Promise.resolve('sent'));
      });
    - const text = await context.executeTool(tool, {});
    + const text = JSON.parse(await context.executeTool(tool, {}));
    ```

  - A submission that never calls `respondWith()`, or a `respondWith()` value of
    `undefined`, resolves as `null`.
  - `toolactivated` fires on `document.modelContext` instead of `window`, and
    aborting the `executeTool()` signal cancels the pending call and fires
    `toolcancel` there. Both are plain `Event` instances with a `toolName` property;
    this package does not define `ToolActivatedEvent` or `ToolCancelEvent`.

    ```diff
    - window.addEventListener('toolactivated', (event) => {
    + document.modelContext?.addEventListener('toolactivated', (event) => {
        console.log(event);
      });
    ```

  - Validation failures, unknown or invalid parameters, a missing submit button, and
    rejected responses reject with the generic error described above.

  ### Pin webmcp-types to 0.1.9

  This package depends on `webmcp-types@0.1.9` exactly. `webmcp-types@0.1.10` adds
  required `ontoolactivated` and `ontoolcancel` members plus `ToolActivatedEvent`
  and `ToolCancelEvent` globals that the vendored core does not implement, so a
  project that also depends on `webmcp-types` must pin the same version until the
  runtime catches up:

  ```bash
  pnpm add webmcp-types@0.1.9
  ```

  ### Check the browser baseline

  `installWebMCP()` returns without defining `document.modelContext` on engines that
  lack an API the vendored core calls, so `if (!document.modelContext)` remains the
  feature check. The 5.x polyfill had no such floor.

  | API                             | Chrome | Firefox | Safari |
  | ------------------------------- | ------ | ------- | ------ |
  | `String.prototype.toWellFormed` | 111    | 119     | 16.4   |
  | `AbortSignal.any()`             | 116    | 124     | 17.4   |
  | `Promise.withResolvers()`       | 119    | 121     | 17.4   |
  | `URL.parse()`                   | 126    | 126     | 18     |

  ### Check browser and frame setup

  Use a secure page (HTTPS or localhost). Installation preserves existing contexts,
  including partial native implementations; it does not upgrade older browser
  previews with JSON-string execution. Your browser or supplied context must support
  the object-input contract above.

  Load the polyfill in every participating frame. Same-origin discovery includes
  parents and siblings, so tools can share a name across frames: select the intended
  `window`/`origin` and pass the discovered descriptor back to `executeTool()`.
  For cross-origin tools, configure the iframe's `tools` permission, the registering
  tool's `exposedTo`, and the caller's `getTools({ fromOrigins })`. The vendored
  runtime rejects opaque and extension-scheme exposure origins; do not remove origin
  restrictions to work around that rejection. See the
  [upstream frame setup](https://github.com/webmachinelearning/webmcp-polyfill#frames).

### Patch Changes

- 01aeb9c: Vendor upstream revision `6bf6c57`. `registerTool()`, `getTools()` and `executeTool()`
  no longer throw `SecurityError` in Firefox and Safari on pages without an
  `Origin-Agent-Cluster: ?1` header.

  A declarative tool submitted by a real click or Enter now returns the value the page
  passes to `respondWith()`. Previously it settled before the form's own `submit`
  listener ran.

  Removing a declarative form after its page called `respondWith()` no longer rejects the
  pending call; it resolves with the response, as in Chrome.

## 5.1.0

### Patch Changes

- @mcp-b/webmcp-types@5.1.0

## 5.0.3

### Patch Changes

- @mcp-b/webmcp-types@5.0.3

## 5.0.2

### Patch Changes

- @mcp-b/webmcp-types@5.0.2

## 5.0.1

### Patch Changes

- @mcp-b/webmcp-types@5.0.1

## 5.0.0

### Major Changes

- de0b41c: Adopt the current strict WebMCP lifecycle. ESM initialization is explicit,
  testing support is opt-in, unsupported cross-document options fail closed, and
  declarative forms stay synchronized with the document and open shadow roots.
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

- de0b41c: Match Chrome's observable API shape, so `webmcp/idlharness.https.window.html`
  now passes 20/20 subtests against the polyfill.

  `document.modelContext` is a getter on `Document.prototype` rather than a value
  property on the document instance, as WebIDL's `[SameObject] readonly attribute`
  requires. Feature detection with `'modelContext' in document` and reads of
  `document.modelContext` are unaffected; code that inspected the document's own
  property descriptor — `Object.hasOwn(document, 'modelContext')` or
  `Object.keys(document)` — must look at `Document.prototype` instead.

  The context object also stops leaking its internals: bookkeeping fields and
  helpers are `#private` or `static`, so only `registerTool`, `getTools`,
  `executeTool` and `ontoolchange` appear on the prototype, and the polyfill's own
  marker property is non-enumerable so instances spread and stringify like
  Chrome's. `registerTool`, `getTools` and `executeTool` report the `length`
  WebIDL specifies (1, 0, 2); their behavior is unchanged.

- de0b41c: Report `SubmitEvent.agentInvoked` only for submissions a declarative tool call
  started. Ordinary user submissions no longer claim agent attribution, so
  `respondWith()` throws `InvalidStateError` outside a running tool call. Submit
  listeners now share the per-root lifecycle that already owns reset listeners.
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
- Updated dependencies [f80daeb]
  - @mcp-b/webmcp-types@5.0.0

## 4.0.0

### Major Changes

- abaf5d0: Align the WebMCP runtime surface with Chrome 152 and the current document-first API.

  This follows the current first-party WebMCP sources: the W3C WebMCP draft, Chrome's WebMCP imperative API docs, and MCP SEP-2106 for MCP JSON Schema 2020-12 output behavior. `outputSchema` remains MCP-B helper metadata because the current W3C/Chrome WebMCP tool dictionary does not define or enforce it.

  `registerTool` now resolves `undefined`; use `registerTool(tool, { signal })` and abort the signal to unregister tools. `unregisterTool` remains as deprecated compatibility where present.

  The standard producer path is `document.modelContext.getTools()` plus `document.modelContext.executeTool(tool, inputArgsJson)`. Deprecated name-based helpers remain MCP-B compatibility APIs.

  Native tool backfill now supports current `getTools`/`executeTool` contexts, MCP transport output schemas preserve rootless object schemas by adding `type: "object"` on the MCP boundary, and Chrome DevTools WebMCP calls preserve `structuredContent` alongside MCP content blocks. The documentation now calls out the breaking migration path and links to the upstream WebMCP and MCP sources that drive it.

### Patch Changes

- 6b60264: Validate `registerTool()` tool names per WebMCP §4.2 and throw `InvalidStateError` for invalid names and descriptions (fixes #224).
- Updated dependencies [abaf5d0]
  - @mcp-b/webmcp-types@4.0.0

## 3.0.0

### Major Changes

- 4f3cc5e: Track the May 27, 2026 WebMCP draft that moves the `modelContext` getter from `Navigator` to `Document`.
  - `@mcp-b/webmcp-polyfill` now installs `document.modelContext` as the canonical surface. `navigator.modelContext` is kept as a deprecated, backward-compatible alias that returns the same `ModelContext` instance and emits a one-time runtime deprecation warning on first access. Tools registered on either surface are observable on the other. Native detection now checks both surfaces so the polyfill no-ops when the browser exposes WebMCP on either.
  - `@mcp-b/webmcp-types` adds the `Document.modelContext` global augmentation and marks `Navigator.modelContext` as `@deprecated`. Chrome 150 deprecated `navigator.modelContext` and will remove it in a future release; the deprecated alias remains available in this release as a migration fallback.
  - Breaking: the removed `provideContext()` and `clearContext()` APIs remain absent from the strict WebMCP types and polyfill runtime. Consumers still calling those legacy APIs should migrate to explicit `registerTool()` and `unregisterTool()` calls.

  Migration:

  ```ts
  const modelContext = document.modelContext || navigator.modelContext;
  if (modelContext) {
    modelContext.registerTool({/* ... */});
  }
  ```

  Tracks [webmachinelearning/webmcp#173](https://github.com/webmachinelearning/webmcp/issues/173) and [webmachinelearning/webmcp#184](https://github.com/webmachinelearning/webmcp/pull/184).

### Patch Changes

- Updated dependencies [4f3cc5e]
  - @mcp-b/webmcp-types@3.0.0

## 2.3.1

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.3.1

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

## 2.2.0

### Patch Changes

- 2540527: Align MCP-B with the latest WebMCP compatibility direction by deprecating removed context APIs, accepting tool-object unregistration, and keeping the legacy unregister handle available as a deprecated compatibility path in MCP-B wrappers.
- Updated dependencies [2540527]
  - @mcp-b/webmcp-types@2.2.0

## 2.1.0

### Patch Changes

- @mcp-b/webmcp-types@2.1.0

## 2.0.13

### Patch Changes

- @mcp-b/webmcp-types@2.0.13

## 2.0.12

### Patch Changes

- @mcp-b/webmcp-types@2.0.12

## 2.0.11

### Patch Changes

- @mcp-b/webmcp-types@2.0.11

## 2.0.10

### Patch Changes

- @mcp-b/webmcp-types@2.0.10

## 2.0.9

### Patch Changes

- @mcp-b/webmcp-types@2.0.9

## 2.0.8

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.8

## 2.0.7

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.7
