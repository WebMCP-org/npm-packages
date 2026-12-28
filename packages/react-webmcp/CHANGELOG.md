# @mcp-b/react-webmcp

## 7.1.3

### Patch Changes

- Updated dependencies [ee1a4bb]
  - @mcp-b/webmcp-ts-sdk@7.1.3
  - usewebmcp@7.1.3

## 7.1.2

### Patch Changes

- usewebmcp@7.1.2
- @mcp-b/webmcp-ts-sdk@7.1.2

## 7.1.1

### Patch Changes

- Updated dependencies [43ea029]
  - @mcp-b/webmcp-ts-sdk@7.1.1
  - usewebmcp@7.1.1

## 7.1.0

### Patch Changes

- 9471c84: Update the MCP SDK to 2.5.0.
- Updated dependencies [9471c84]
- Updated dependencies [9b3aa33]
- Updated dependencies [3921f78]
  - @mcp-b/webmcp-ts-sdk@7.1.0
  - usewebmcp@7.1.0

## 7.0.0

### Patch Changes

- Updated dependencies [81f55db]
  - @mcp-b/webmcp-ts-sdk@7.0.0
  - usewebmcp@7.0.0

## 6.2.0

### Minor Changes

- f2e2de2: Publish a tool descriptor's `_meta` as the MCP tool's `_meta` in `tools/list`, so MCP Apps tools can link their UI with `_meta.ui.resourceUri` through `registerTool()` and `useWebMCP()`. Previously the field was silently dropped. It is not mirrored to the browser's model context, and a non-object `_meta` rejects with `TypeError`.

### Patch Changes

- Updated dependencies [f2e2de2]
  - @mcp-b/webmcp-ts-sdk@6.2.0
  - usewebmcp@6.2.0

## 6.1.0

### Minor Changes

- 17852d4: Update the MCP TypeScript SDK (`@modelcontextprotocol/client`, `core` and `server`) to 2.4.0
  and Zod to 4.6.7. Every package now depends on the same SDK version.

### Patch Changes

- Updated dependencies [17852d4]
- Updated dependencies [463e3d4]
  - @mcp-b/webmcp-ts-sdk@6.1.0
  - usewebmcp@6.1.0

## 6.0.3

### Patch Changes

- usewebmcp@6.0.3
- @mcp-b/webmcp-ts-sdk@6.0.3

## 6.0.2

### Patch Changes

- @mcp-b/webmcp-ts-sdk@6.0.2
- usewebmcp@6.0.2

## 6.0.1

### Patch Changes

- @mcp-b/webmcp-ts-sdk@6.0.1
- usewebmcp@6.0.1

## 6.0.0

### Major Changes

- 160acc3: **Use this package for the React hook's MCP extensions.** `useWebMCP` now composes
  the core `usewebmcp` lifecycle with Standard Schema validation, output schemas,
  MCP annotations, and MCP result formatting. Update installed MCP-B packages and
  `usewebmcp` together for this major release.

  ### Imports and runtime

  Existing imports from `@mcp-b/react-webmcp` continue to select the MCP hook. If you
  previously imported the MCP-capable hook from `usewebmcp`, change that import:

  ```diff
  - import { useWebMCP, type InferOutput } from 'usewebmcp';
  + import { useWebMCP, type InferOutput } from '@mcp-b/react-webmcp';
  ```

  Initialize `@mcp-b/global` once in your browser entry when using MCP metadata,
  prompts, resources, or the default transports. The hook reads
  `document.modelContext`; the `navigator.modelContext` fallback is removed. The
  standalone polyfill can run tool callbacks, but does not advertise `outputSchema`
  to MCP clients. Client-provider hooks still use the MCP client/transport you supply.

  This package keeps `WebMCPConfig<InputSchema, OutputSchema>`,
  `WebMCPReturn<OutputSchema, InputSchema>`, and `InferOutput<OutputSchema>`.
  The new core package's result-value generics do not apply to these extension types.
  Move direct schema-helper imports from `@mcp-b/webmcp-polyfill/schema` to
  `@mcp-b/webmcp-ts-sdk/schema`, and MCP-B type imports from
  `@mcp-b/webmcp-types` to `@mcp-b/webmcp-ts-sdk`.

  ### Check input validation and transforms

  **Behavior change:** a supplied Standard Schema validator now runs before the
  handler on every path: local `execute()`, `document.modelContext.executeTool()`,
  and MCP calls. Async validation is awaited, invalid input never reaches the
  handler, and the handler receives the validated, transformed output. Callers still
  pass the schema's input type. Schemas need the JSON Schema conversion interface to
  publish their metadata; with Zod, use 4.2 or newer.

  ```tsx
  'use client';

  import { useWebMCP } from '@mcp-b/react-webmcp';
  import { z } from 'zod';

  const inputSchema = z.object({ query: z.string().trim().min(1) });

  export function SearchTool() {
    const tool = useWebMCP({
      name: 'search',
      description: 'Search documentation',
      inputSchema,
      execute: ({ query }) => ({ query }), // Receives the trimmed string.
    });
    return <button onClick={() => void tool.execute({ query: ' docs ' })}>Search</button>;
  }
  ```

  Remove duplicate parsing/transforms from the handler when the hook already runs
  that validator. Plain JSON Schema remains metadata and inference: validate in the
  handler if you need runtime checks on local or native calls. The hook registers
  the converted JSON Schema without the validator, so MCP calls through
  `BrowserMcpServer` are checked by the MCP server against that JSON Schema first
  (with the MCP server's error text) and by your validator once. `outputSchema`
  validation runs on MCP calls; local/native execution only checks that a result
  with output metadata can produce JSON-serializable structured content.

  ### Results, state, and lifecycle
  - Local `execute()` and `state.lastResult` retain the handler's value. Agent calls
    receive MCP responses by default. `formatOutput` and `formatError` can override
    agent formatting, and async formatters are awaited.
  - A handler that returns `undefined` reaches agents as a success response whose
    text is `undefined` and that has no `structuredContent`, as in 5.x. Return a
    value, or supply `formatOutput`, to send something else.
  - The default agent error response has `isError: true` and its text is
    `error.message`; 5.x prefixed the text with `Error: `. Local failures and
    cancellation reject. A returned `Error` is treated as a failure. Formatted errors
    do not increment `executionCount`. To keep the 5.x text, pass `formatError`:

    ```ts
    formatError: (error) => ({
      content: [{ type: 'text', text: `Error: ${error.message}` }],
      isError: true,
    }),
    ```

  - Handlers receive `(input, { signal })`. Local calls accept
    `execute(input, { signal: controller.signal })`; forward the signal to cancellable
    operations. Cancelled work cannot later publish a successful result.
  - Inspect `registrationError` for setup failures and `state.error` for execution
    failures. `isSupported` only reports API availability; use the runtime's
    `getTools()` to confirm discovery. Tool hooks have no `isRegistered` field;
    prompt/resource hooks retain it.
  - Treat schemas as immutable. Replace them to change metadata; equivalent
    serialized descriptors avoid re-registration, and callbacks read committed props.
    Hooks read `document.modelContext` when they register and do not wait for a
    runtime installed later; install the runtime before mounting tools.
  - Production bundles preserve `'use client'`. Server rendering and StrictMode are
    tested on React 19; React 18 stays in the peer range. Registration races no
    longer overwrite replacement registrations.
  - This package composes the core hook through the `usewebmcp/internal` subpath.
    That subpath exists for this package and is not a public `usewebmcp` API; keep
    `usewebmcp` and `@mcp-b/react-webmcp` on the same version.

### Patch Changes

- Updated dependencies [160acc3]
- Updated dependencies [78e8f65]
- Updated dependencies [160acc3]
  - usewebmcp@6.0.0
  - @mcp-b/webmcp-ts-sdk@6.0.0

## 5.1.0

### Minor Changes

- 4836fd6: Add an optional `enabled` flag, defaulting to `true`, to tool, prompt, and resource hook configs.
  `useWebMCPContext` accepts it in an optional fourth options argument. Disabling unregisters the
  item, and re-enabling registers the latest committed configuration. Tool execution state and
  local `execute`/`reset` controls remain available while disabled.

  Avoid allocating new execution state for no-op resets and overlapping starts with no state
  change. Add Chromium browser regression suites using React Profiler to cover render budgets,
  registration changes, stable callbacks, and client consumers in normal and StrictMode renders.

### Patch Changes

- Updated dependencies [4836fd6]
  - usewebmcp@5.1.0
  - @mcp-b/webmcp-types@5.1.0
  - @mcp-b/webmcp-polyfill@5.1.0
  - @mcp-b/webmcp-ts-sdk@5.1.0

## 5.0.3

### Patch Changes

- 4dec56a: Clear the previous server's tools, resources, and capabilities when the client or transport changes, including when the replacement connection fails.
- Updated dependencies [4dec56a]
  - @mcp-b/webmcp-ts-sdk@5.0.3
  - usewebmcp@5.0.3
  - @mcp-b/webmcp-types@5.0.3
  - @mcp-b/webmcp-polyfill@5.0.3

## 5.0.2

### Patch Changes

- usewebmcp@5.0.2
- @mcp-b/webmcp-types@5.0.2
- @mcp-b/webmcp-polyfill@5.0.2
- @mcp-b/webmcp-ts-sdk@5.0.2

## 5.0.1

### Patch Changes

- Updated dependencies [2056346]
  - @mcp-b/webmcp-ts-sdk@5.0.1
  - usewebmcp@5.0.1
  - @mcp-b/webmcp-types@5.0.1
  - @mcp-b/webmcp-polyfill@5.0.1

## 5.0.0

### Major Changes

- de0b41c: Adopt MCP SDK v2 connection options and the shared response normalizer. Remove
  legacy sampling, elicitation, handler, formatter, and observer APIs while
  preserving correct overlapping execution and React Strict Mode cleanup.
- de0b41c: Drop the `zod` peer dependency and remove the `zodToJsonSchema` / `isZodSchema`
  helpers. Tool, prompt and resource schemas are now plain JSON Schema objects,
  matching what `document.modelContext` accepts natively, so passing a Zod schema
  to `useWebMCPPrompt` or `registerTool` no longer works. Convert at the call site
  with `z.toJSONSchema(schema)` (Zod 4) and keep Zod as your own dependency if you
  still want it for validation.
- de0b41c: Drop React 17 from the supported peer range; `react` is now `^18.0.0 || ^19.0.0`.
  The hooks no longer carry mounted-ref guards, which React 18 made unnecessary by
  turning post-unmount state updates into a no-op, so React 17 was already
  unsupported in practice.

### Minor Changes

- de0b41c: Register a prompt once instead of on every parent render. `useWebMCPPrompt` read
  `argsSchema` from its `useCallback` dependencies, so the inline schema literal
  shown in the hook's own documentation unregistered and re-registered the prompt
  on each render. The schema is now read at registration time, matching
  `useWebMCPResource` and `useWebMCP`.

  Restore the `CallToolResult`, `ModelContextProtocol`, `PromptDescriptor`,
  `PromptMessage`, `ResourceContents`, `ResourceDescriptor`, `ToolAnnotations`,
  and `ToolDescriptor` type exports so a `WebMCPPromptConfig['get']` or
  `WebMCPResourceConfig['read']` handler can be given an explicit return type
  again. `WebMCPResourceReturn` is now an alias of `WebMCPPromptReturn`; both names
  remain exported.

### Patch Changes

- de0b41c: Declare `sideEffects: false` and a top-level `types` entry. Both packages are
  pure re-exports, so bundlers can now tree-shake unused hooks, and consumers on
  `moduleResolution: "node"` resolve types without reading the `exports` map.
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
- Updated dependencies [de0b41c]
- Updated dependencies [de0b41c]
- Updated dependencies [f1dbaa0]
- Updated dependencies [f80daeb]
  - @mcp-b/webmcp-types@5.0.0
  - @mcp-b/webmcp-ts-sdk@5.0.0
  - @mcp-b/webmcp-polyfill@5.0.0
  - usewebmcp@5.0.0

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
  - @mcp-b/global@4.0.0
  - @mcp-b/transports@4.0.0

## 3.0.0

### Major Changes

- Align React integrations with the WebMCP v3 document-first API through `@mcp-b/global`, `@mcp-b/webmcp-polyfill`, and `@mcp-b/webmcp-types`.
- Provider hooks now register against `document.modelContext` first while retaining a `navigator.modelContext` fallback for older preview runtimes.

### Patch Changes

- Updated dependencies [4f3cc5e]
  - @mcp-b/webmcp-types@3.0.0
  - @mcp-b/webmcp-polyfill@3.0.0
  - @mcp-b/global@3.0.0
  - @mcp-b/webmcp-ts-sdk@3.0.0
  - @mcp-b/transports@3.0.0

## 2.3.1

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.3.1
  - @mcp-b/global@2.3.1
  - @mcp-b/webmcp-polyfill@2.3.1
  - @mcp-b/webmcp-ts-sdk@2.3.1
  - @mcp-b/transports@2.3.1

## 2.3.0

### Patch Changes

- 9289d98: Track the April 23, 2026 WebMCP draft.
  - `registerTool(tool, options?)` accepts `ModelContextRegisterToolOptions { signal?: AbortSignal }`. Aborting the signal unregisters the tool. Pre-aborted signals short-circuit registration with a console warning.
  - `unregisterTool(name)` is `@deprecated` (removed from the spec on April 23, 2026). It still works against current Chrome Beta 147 and emits a one-time runtime deprecation warning. It will be removed in the next major version.
  - `ToolAnnotations` adds `untrustedContentHint` per the April 23 draft.
  - `@mcp-b/react-webmcp` and `@mcp-b/usewebmcp` use a per-effect `AbortController` for cleanup. On runtimes that ignore the second arg (Chrome Beta 147 native), aborting cannot remove the tool. Install `@mcp-b/global` or `@mcp-b/webmcp-polyfill` to mitigate this.
  - `BrowserMcpServer.registerTool(tool, options?)` forwards `options.signal` to the underlying native context when supported. The deprecated `{ unregister }` return handle is preserved for back-compat and will be removed in the next major version.

  Closes #188.

- Updated dependencies
- Updated dependencies [9289d98]
  - @mcp-b/webmcp-types@2.3.0
  - @mcp-b/webmcp-polyfill@2.3.0
  - @mcp-b/webmcp-ts-sdk@2.3.0
  - @mcp-b/global@2.3.0
  - @mcp-b/transports@2.3.0

## 2.2.0

### Patch Changes

- 2540527: Align MCP-B with the latest WebMCP compatibility direction by deprecating removed context APIs, accepting tool-object unregistration, and keeping the legacy unregister handle available as a deprecated compatibility path in MCP-B wrappers.
- Updated dependencies
- Updated dependencies [2540527]
  - @mcp-b/transports@2.2.0
  - @mcp-b/webmcp-types@2.2.0
  - @mcp-b/webmcp-polyfill@2.2.0
  - @mcp-b/webmcp-ts-sdk@2.2.0
  - @mcp-b/global@2.2.0

## 2.1.0

### Patch Changes

- @mcp-b/webmcp-types@2.1.0
- @mcp-b/webmcp-polyfill@2.1.0
- @mcp-b/webmcp-ts-sdk@2.1.0
- @mcp-b/transports@2.1.0
- @mcp-b/global@2.1.0

## 2.0.13

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@2.0.13
  - @mcp-b/global@2.0.13
  - @mcp-b/webmcp-types@2.0.13
  - @mcp-b/webmcp-polyfill@2.0.13
  - @mcp-b/webmcp-ts-sdk@2.0.13

## 2.0.12

### Patch Changes

- fix(react-webmcp, usewebmcp): guard InferOutput so that `InferOutput<undefined>` resolves to the fallback type instead of never
  - @mcp-b/webmcp-types@2.0.12
  - @mcp-b/webmcp-polyfill@2.0.12
  - @mcp-b/webmcp-ts-sdk@2.0.12
  - @mcp-b/transports@2.0.12
  - @mcp-b/global@2.0.12

## 2.0.11

### Patch Changes

- Fix zod schema map detection for mixed objects and apply zod-to-JSON conversion to outputSchema
  - @mcp-b/webmcp-types@2.0.11
  - @mcp-b/webmcp-polyfill@2.0.11
  - @mcp-b/webmcp-ts-sdk@2.0.11
  - @mcp-b/transports@2.0.11
  - @mcp-b/global@2.0.11

## 2.0.10

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-ts-sdk@2.0.10
  - @mcp-b/global@2.0.10
  - @mcp-b/transports@2.0.10
  - @mcp-b/webmcp-types@2.0.10
  - @mcp-b/webmcp-polyfill@2.0.10

## 2.0.9

### Patch Changes

- Updated dependencies
  - @mcp-b/global@2.0.9
  - @mcp-b/webmcp-ts-sdk@2.0.9
  - @mcp-b/transports@2.0.9
  - @mcp-b/webmcp-types@2.0.9
  - @mcp-b/webmcp-polyfill@2.0.9

## 2.0.8

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.8
  - @mcp-b/global@2.0.8
  - @mcp-b/webmcp-polyfill@2.0.8
  - @mcp-b/webmcp-ts-sdk@2.0.8
  - @mcp-b/transports@2.0.8

## 2.0.7

### Patch Changes

- Updated dependencies
  - @mcp-b/webmcp-types@2.0.7
  - @mcp-b/global@2.0.7
  - @mcp-b/webmcp-polyfill@2.0.7
  - @mcp-b/webmcp-ts-sdk@2.0.7
  - @mcp-b/transports@2.0.7

## 1.0.0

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
  - @mcp-b/global@2.0.0
  - @mcp-b/transports@0.0.0

## 0.0.0

### Patch Changes

- Updated dependencies
  - @mcp-b/global@0.0.0

## 0.0.0

### Patch Changes

- Updated dependencies
  - @mcp-b/global@0.0.0

## 0.0.0-beta-20260109203913

### Minor Changes

- Improve useWebMCP hook lifecycle management and add development warnings

  **New Features:**
  - Development-mode warnings for unstable dependencies that cause unnecessary re-registrations
  - Memoization recommendations for inputSchema, outputSchema, and annotations
  - Warning system for non-primitive deps array values

  **Bug Fixes:**
  - Prevent state updates on unmounted components to avoid memory leaks
  - Fix race condition where callbacks could update after component unmount
  - Use useEffect instead of useLayoutEffect for ref updates (correct lifecycle)

  **Improvements:**
  - Better development experience with actionable warnings
  - Reduced re-registration frequency through stable config detection
  - Enhanced error reporting for common configuration mistakes

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @mcp-b/global@0.0.0-beta-20260109203913
  - @mcp-b/transports@0.0.0-beta-20260109203913

## 0.3.0

### Minor Changes

- 2a873d8: Add `deps` argument to useWebMCP hook for automatic tool re-registration

  The new `deps` argument (second parameter) allows you to specify a dependency array that triggers tool re-registration when values change. This follows the idiomatic React pattern used by `useEffect`, `useMemo`, and `useCallback`.

  Example usage:

  ```tsx
  useWebMCP(
    {
      name: 'sites_query',
      description: `Query sites. Current count: ${sites.length}`,
      handler: async () => ({ sites }),
    },
    [sites] // Re-register when sites changes
  );
  ```

  Previously, you would need getter functions like `getSiteCount: () => sites.length` to access current state. Now you can reference values directly and the tool will automatically re-register when dependencies change.

  ## Performance Optimizations

  The hook is optimized to minimize unnecessary JSON-RPC tool update calls:
  - **Memoized JSON conversion**: Zod-to-JSON schema conversions are memoized to avoid recomputation on every render.
  - **Ref-based callbacks**: `handler`, `onSuccess`, `onError`, and `formatOutput` changes don't trigger re-registration.
  - **Single useLayoutEffect**: All callback refs are updated synchronously in a single effect for better performance.

  ## IMPORTANT: Memoize Your Schemas

  Following standard React practices (like React Hook Form and React Query), `inputSchema`, `outputSchema`, and `annotations` use **reference equality** for dependency tracking. You must memoize these values to prevent unnecessary re-registration:

  ```tsx
  // ✅ Good: Memoized schema (recommended)
  const outputSchema = useMemo(() => ({
    count: z.number(),
    items: z.array(z.string()),
  }), []);

  useWebMCP({ name: 'query', outputSchema, handler: ... });

  // ✅ Good: Static schema outside component
  const OUTPUT_SCHEMA = {
    count: z.number(),
    items: z.array(z.string()),
  };

  function MyComponent() {
    useWebMCP({ name: 'query', outputSchema: OUTPUT_SCHEMA, handler: ... });
  }

  // ❌ Bad: Inline schema (re-registers every render!)
  useWebMCP({
    name: 'query',
    outputSchema: { count: z.number() }, // Creates new object every render
    handler: ...
  });
  ```

  **Best practice for deps**: Use primitive values instead of objects/arrays when possible:

  ```tsx
  // Better: derived primitives minimize re-registrations
  const siteIds = sites.map((s) => s.id).join(',');
  const siteCount = sites.length;

  useWebMCP(
    {
      name: 'sites_query',
      description: '...',
      handler: async () => ({ sites }),
    },
    [siteCount, siteIds] // Only re-register when these primitives change
  );
  ```

  ## New Demo Application

  Added comprehensive demo app at `e2e/mcp-ui-with-webmcp/apps/webmcp-demo` showcasing:
  - All `useWebMCP` features with proper memoization patterns
  - Integration with React 19 and Tailwind v4
  - Five working MCP tools with structured outputs
  - Real-world examples of the `deps` parameter

## 0.3.0-beta.0

### Minor Changes

- 334f371: Add `deps` argument to useWebMCP hook for automatic tool re-registration

  The new `deps` argument (second parameter) allows you to specify a dependency array that triggers tool re-registration when values change. This follows the idiomatic React pattern used by `useEffect`, `useMemo`, and `useCallback`.

  Example usage:

  ```tsx
  useWebMCP(
    {
      name: 'sites_query',
      description: `Query sites. Current count: ${sites.length}`,
      handler: async () => ({ sites }),
    },
    [sites] // Re-register when sites changes
  );
  ```

  Previously, you would need getter functions like `getSiteCount: () => sites.length` to access current state. Now you can reference values directly and the tool will automatically re-register when dependencies change.

  ## Performance Optimizations

  The hook is now optimized to minimize unnecessary JSON-RPC tool update calls:
  - **React-style schema dependencies**: `inputSchema`, `outputSchema`, and `annotations` follow reference semantics. Memoize these objects to avoid unnecessary re-registration.
  - **Memoized JSON conversion**: Zod-to-JSON schema conversions are memoized.
  - **Ref-based callbacks**: `handler`, `onSuccess`, `onError`, and `formatOutput` changes don't trigger re-registration.

  **Best practice**: Use primitive values in `deps` instead of objects/arrays when possible:

  ```tsx
  // Better: derived primitives minimize re-registrations
  const siteIds = sites.map((s) => s.id).join(',');
  useWebMCP({ name: 'sites_query', description: '...', handler: async () => ({}) }, [
    sites.length,
    siteIds,
  ]);
  ```

## 0.2.2

### Patch Changes

- 14234a8: Fix biome linter issues by replacing eslint-disable comments with biome-ignore comments for React hooks exhaustive-deps rule

## 0.2.1

### Patch Changes

- b57ebab: Broaden React peer dependency to support React 17, 18, and 19

  Changed React peer dependency from `^19.1.0` to `^17.0.0 || ^18.0.0 || ^19.0.0` to allow usage in projects with older React versions. The hooks only use React 16.8+ compatible features (useState, useEffect, useCallback, useMemo, useRef, useContext), so this is a safe expansion of compatibility. Zod peer dependency set to `^3.25.0` to match MCP SDK requirements.

- b57ebab: fix: return structuredContent when outputSchema is defined

  When a tool is registered with an outputSchema, the MCP specification requires the execute result to include both content and structuredContent. This fix ensures compliance with the MCP spec by:
  - Returning structuredContent in the MCP response when outputSchema is provided
  - Passing through structuredContent in the @mcp-b/global bridge handler
  - Adding InferOutput utility type for better Zod schema type inference

- Updated dependencies [b57ebab]
  - @mcp-b/global@1.2.1

## 0.2.1-beta.1

### Patch Changes

- b57ebab: Broaden React peer dependency to support React 17, 18, and 19

  Changed React peer dependency from `^19.1.0` to `^17.0.0 || ^18.0.0 || ^19.0.0` to allow usage in projects with older React versions. The hooks only use React 16.8+ compatible features (useState, useEffect, useCallback, useMemo, useRef, useContext), so this is a safe expansion of compatibility. Zod peer dependency set to `^3.25.0` to match MCP SDK requirements.

## 0.2.1-beta.0

### Patch Changes

- 057071a: fix: return structuredContent when outputSchema is defined

  When a tool is registered with an outputSchema, the MCP specification requires the execute result to include both content and structuredContent. This fix ensures compliance with the MCP spec by:
  - Returning structuredContent in the MCP response when outputSchema is provided
  - Passing through structuredContent in the @mcp-b/global bridge handler
  - Adding InferOutput utility type for better Zod schema type inference

- Updated dependencies [057071a]
  - @mcp-b/global@1.2.1-beta.0

## 0.2.0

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
  - @mcp-b/global@1.2.0
  - @mcp-b/webmcp-ts-sdk@1.1.0

## 0.1.6-beta.4

### Patch Changes

- Bump all packages to new beta release
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.4
  - @mcp-b/global@1.1.3-beta.4
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.3

## 0.1.6-beta.3

### Patch Changes

- Bump all packages to new beta release
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.3
  - @mcp-b/global@1.1.3-beta.3
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.2

## 0.1.6-beta.2

### Patch Changes

- Beta release bump
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.2
  - @mcp-b/global@1.1.3-beta.2
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.1

## 0.1.6-beta.1

### Patch Changes

- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.1
  - @mcp-b/global@1.1.3-beta.1

## 0.1.6-beta.0

### Patch Changes

- Beta release for testing
- Updated dependencies
  - @mcp-b/transports@1.1.2-beta.0
  - @mcp-b/global@1.1.3-beta.0
  - @mcp-b/webmcp-ts-sdk@1.0.2-beta.0

## 0.1.5

### Patch Changes

- Updated dependencies [197fabb]
  - @mcp-b/global@1.1.2

## 0.1.4

### Patch Changes

- Updated dependencies [450e2fa]
- Updated dependencies [450e2fa]
  - @mcp-b/global@1.1.1
  - @mcp-b/transports@1.1.1

## 0.1.3

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @mcp-b/global@1.1.0
  - @mcp-b/transports@1.1.0

## 0.1.2

### Patch Changes

- Updated dependencies
  - @mcp-b/global@1.0.15

## 0.1.1

### Patch Changes

- Update documentation and publish packages:
  - @mcp-b/global: Add comprehensive IIFE script tag documentation with usage examples and comparison table
  - @mcp-b/webmcp-ts-sdk: Publish latest version
  - @mcp-b/react-webmcp: Publish latest version
- Updated dependencies
  - @mcp-b/global@1.0.14
  - @mcp-b/webmcp-ts-sdk@1.0.1
