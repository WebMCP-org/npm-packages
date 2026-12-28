# @mcp-b/webmcp-local-relay

## 7.1.3

## 7.1.2

## 7.1.1

## 7.1.0

### Patch Changes

- 9471c84: Update the MCP SDK to 2.5.0.
- 93850e4: The relay no longer drops `untrustedContentHint` and `consequentialHint` from page tools. Both
  stay in the tool's annotations and in `webmcp_list_tools` output, and a tool with
  `consequentialHint: true` is also reported with MCP's `destructiveHint: true`.

## 7.0.0

### Patch Changes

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

### Patch Changes

- b265a07: Update dependencies that had known vulnerabilities: `ws` in `@mcp-b/webmcp-local-relay`, and
  `tsx` and `playwright` in `@mcp-b/smart-dom-reader-server`.

## 6.1.0

### Minor Changes

- 17852d4: Update the MCP TypeScript SDK (`@modelcontextprotocol/client`, `core` and `server`) to 2.4.0
  and Zod to 4.6.7. Every package now depends on the same SDK version.

### Patch Changes

- 1039b2b: Relay tools from pages that use Chrome's native WebMCP again. Chrome 158 reports a tool's
  absent `inputSchema` and `annotations` as `null`, which made the relay drop every tool that
  did not declare both.

## 6.0.3

### Patch Changes

- e47a094: Restore `webmcp_call_tool`, so clients that don't refresh their tool list on `tools/list_changed` can call page tools registered after they connect.

## 6.0.2

### Patch Changes

- f1c3a70: The widget now says why it skips tools on native WebMCP before Chrome 155, which reports input
  schemas as strings: update Chrome, or turn off the WebMCP testing flag to use the polyfill. It
  used to call the schema malformed.

## 6.0.1

### Patch Changes

- 450cedd: A page tool named like a built-in relay tool, such as `webmcp_list_tools`, is skipped with one
  clear warning. Before, every tool sync logged that its schema could not be compiled.
- 4386dda: A relay now waits up to 5 seconds, instead of 750 ms, for the relay that owns its port to
  answer. A busy relay was mistaken for another service, so a second relay started on the next
  port, or failed to start when `--port` was set.
- f672fe2: The CLI exits with code 1 after an uncaught exception or unhandled rejection, instead of 0.
- 23b8cec: The relay drops a page that stopped answering heartbeats at once, instead of keeping its tools
  listed for another 30 seconds. Shutdown no longer waits for such pages, so the CLI exits cleanly
  instead of hitting its 5-second forced exit.
- cb95996: Empty `--label`, `--workspace` and `--relay-id` values are ignored. They broke the relay's
  handshake, so other relays treated it as a foreign service and started a second server.
- 9c3e425: Forward MCP request cancellation through direct and shared relay connections to the browser's `executeTool()` signal. `RelayBridgeServer.invokeTool()` also accepts an optional `signal`. Timeouts and connection teardown cancel outstanding calls and clean up their listeners; cancellations are scoped to the requesting connection.

  Stopping handler work requires a browser runtime that forwards execution signals and a handler that observes them.

- 0a4b2a1: The relay widget now lists and runs the page's tools by reading the host page's
  `document.modelContext` directly instead of asking the embed over `postMessage`. Native
  WebMCP, the polyfill, and `@mcp-b/global` all work. Slow tools now fail with
  `Tool execution timed out` and receive an abort signal. Reconnect and reload controls
  still use `postMessage`.
- 4eb7226: A relay in client mode no longer stops reconnecting after 100 failed attempts. It kept running
  with no tools and no way to recover; it now keeps retrying every 3 seconds.
- d85728f: A page that loads before the relay starts now finds it. Chrome delays new WebSockets after
  failed ones, so the widget's 1.2 s probe timeout expired before each socket opened and the
  page never connected. The timeout now starts once the socket opens, and the widget probes
  the port range in parallel after the configured port, so a scan takes seconds instead of
  about a minute.
- 5ad96c5: A page whose origin the relay rejects now backs off instead of reconnecting every half second.
- 24a07a6: A relay now joins the relay that already owns the default port instead of starting a second
  server on the port it used last time. Before, a stale `~/.webmcp/relay-port.json` could split
  pages and MCP clients across two relays, so page tools never appeared. The relay no longer
  reads or writes that file, and the `persistPath` option is ignored.
- 5e307be: `RelayBridgeServer.stop()` now holds when it runs during a reconnect. Before, the reconnect
  could finish afterwards and leave the bridge listening.
- cbdfd59: One malformed tool no longer hides every other tool on the page. The relay skips that tool
  with a warning. An input schema without `type`, which WebMCP accepts, is relayed as an object
  schema instead of being rejected.

## 6.0.0

### Major Changes

- 160acc3: **Breaking: the browser embed now requires the upstream document WebMCP contract.**
  Upgrade the page runtime, relay package, and hosted `embed.js`/widget assets
  together, and pin the major version in CDN URLs so a later major never loads
  under an older page runtime. Pages that stay on a 5.x runtime pin `@5` for both
  scripts. Keep the existing CLI flags, MCP client configuration, and embed
  `data-*` options.

  ```html
  <!-- Before -->
  <script src="https://cdn.jsdelivr.net/npm/@mcp-b/global@latest/dist/index.iife.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mcp-b/webmcp-local-relay@latest/dist/browser/embed.js"></script>

  <!-- After -->
  <script src="https://cdn.jsdelivr.net/npm/@mcp-b/global@6/dist/index.iife.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@mcp-b/webmcp-local-relay@6/dist/browser/embed.js"></script>
  ```

  The page must provide `document.modelContext.getTools()` and
  `executeTool(tool, inputObject)`. Install `@mcp-b/global` before the embed when you
  need MCP-B extensions, or initialize the upstream core polyfill for standard tools.
  The embed does not install the page runtime itself.

  The embed relays the page's own tools plus the tools that same-origin descendant
  frames register, as returned by `getTools()`; 5.x relayed only the page's own
  tools. When several frames register the same name, the embed relays and invokes
  the page's own tool (otherwise the first one returned) and logs one warning per
  name.

  Tool results reach the agent as follows:
  - A result that parses to a JSON object becomes structured content, and an MCP
    result object passes through unchanged.
  - A JSON string arrives as its content, so a tool that returns `done` sends the
    text `done`. Any other result keeps its original text: a declarative tool
    that responds `10.50` stays `10.50` instead of `10.5`.
  - Under the upstream polyfill core, standalone or through `@mcp-b/global`, a
    tool that throws arrives as an error result with the text
    `Tool execution failed`; the reason is not forwarded. Return
    `{ content: [...], isError: true }` when the agent needs the details.

  If you supply a custom runtime or test double:
  - Return discovery schemas as objects, not JSON strings. Malformed schemas are
    omitted from relay discovery.
  - Accept an input object in `executeTool()`, and return JSON-serialized output.
    Native declarative tools may also return plain text. Execution failures must
    reject; a `null` result now reaches the agent as the text `null` instead of an
    interrupted-navigation error.
  - Use `document.modelContext`; update older browser previews that implement a
    different contract. Polyfill installation preserves an existing native context.

  Tool updates received during discovery or reconnection are now retained. A stale
  initial tool list no longer overwrites newer registrations, so tools added while
  the relay is reconnecting remain available after the connection is restored.

  The embed now passes the page title to the widget verbatim, so a title that
  contains `</script>` or a `$'` sequence no longer breaks the widget or runs as a
  script inside it. The widget also connects when the browser blocks
  `sessionStorage`.

  Programmatic `LocalRelayMcpServer` construction also accepts `launchBrowser` to
  override the platform browser launcher in embedded applications and tests; the
  default behavior is unchanged.

### Patch Changes

- 0d24f0d: The relay CLI reports its package version to MCP clients instead of `0.0.0`.

## 5.1.0

### Patch Changes

- 0bdad43: Update the ws dependency to include upstream WebSocket fixes.

## 5.0.3

### Patch Changes

- 4dec56a: Remove disconnected sources and tools from the registry when the relay stops, so restarting cannot advertise stale tools. Keep tool names and invocation routing synchronized when a connected source updates its tab identity.

## 5.0.2

## 5.0.1

## 5.0.0

### Major Changes

- de0b41c: Move the relay to MCP SDK v2 multi-round contracts and remove direct elicitation
  messages that bypassed MCP. Preserve zero-configuration loopback discovery and
  the hidden iframe connection path.

### Patch Changes

- de0b41c: Answer `relay/invoke` with an error result when the tool cannot be resolved or
  its browser source has closed. The failure previously threw synchronously out of
  the WebSocket message handler, so the relay client hung until the invoke timeout
  and the relay process itself exited through its `uncaughtException` handler.
- e789182: Exit when the parent MCP client disconnects. Stdio and parent-process detection,
  plus a five-second fallback, prevent orphaned relay processes from retaining
  memory and loopback ports.
- de0b41c: Stop declaring the WebMCP globals as unconditionally present.

  `Document.modelContext`, `SubmitEvent.agentInvoked`, `SubmitEvent.respondWith()`
  and the `ModelContext` interface object are now optional. No browser ships
  WebMCP unflagged — Chromium exposes it only under `--enable-features=WebMCP` —
  and the declarative form members are explainer-only, appearing in neither the
  specification nor WPT's `webmcp.idl`. Declaring them as always-there made
  feature detection read as dead code under our own types.

  The modifiers are bare optionals (`?: T`, not `?: T | undefined`): where WebMCP
  is absent the property is genuinely missing, so `'modelContext' in document` is
  false rather than the property being present and holding `undefined`. The
  `ModelContext` interface object is `| undefined` because a `var` declaration
  cannot be optional; guard it with `typeof ModelContext !== 'undefined'`.

  Migration — feature-detect, or install `@mcp-b/webmcp-polyfill`:

  ```ts
  const modelContext = document.modelContext;
  if (!modelContext) return;
  await modelContext.registerTool(tool);
  ```

  `RegisteredTool.title` and `RegisteredTool.annotations` stay optional and are
  now documented. `annotations` is absent entirely when a tool registers none, and
  `title` is only guaranteed by a specification default that webmcp#224 proposes
  removing, so `tool.title || tool.name` is the correct read — the spec default
  makes `title` an empty string today, which `??` does not fall through.

  `@mcp-b/webmcp-local-relay` no longer relies on a thrown `TypeError` to detect a
  missing `document.modelContext` when subscribing to `toolchange`; it checks
  first and falls back to polling as before.

- de0b41c: Stop emitting declaration source maps, and ship the MIT `LICENSE` text these
  packages already declared. Each package shipped `dist` without `src`, so every
  published `.d.ts.map` pointed at a file that was not in the tarball; editors
  already fall back to the `.d.ts` itself. `@mcp-b/webmcp-types` keeps its maps —
  it is the one package that ships `src`, so its maps resolve.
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

## 4.0.0

## 3.0.0

### Major Changes

- Align this package with the WebMCP v3 release train. This package has no direct API changes in this release.

## 2.3.1

## 2.3.0

### Patch Changes

- 3ce0b6a: Make the relay widget's per-request timeout configurable via a new `data-request-timeout` attribute on the embed script tag, and bump the default from 10s to 60s so long-running tools (e.g. those chaining several API calls) work out of the box. Closes #197.

  Usage:

  ```html
  <script
    src="https://cdn.jsdelivr.net/npm/@mcp-b/webmcp-local-relay@latest/dist/browser/embed.js"
    data-request-timeout="120000"
  ></script>
  ```

  Invalid values (non-positive integers) cause the widget to refuse to start and log an error, mirroring the existing `data-relay-port` validation behavior.

## 2.2.0

### Patch Changes

- Use workspace:\* for internal webmcp-types dependency.

## 2.1.0

### Minor Changes

- Add port range discovery, subprotocol handshake, and proactive heartbeat to the local relay.
  - **Port range**: Server tries ports 9333-9348 instead of failing on a single port. Persists chosen port to `~/.webmcp/relay-port.json` for stable restarts.
  - **Browser discovery**: Widget probes the port range sequentially with a state machine (connected, retry-same-endpoint, rediscover) and caches endpoints in sessionStorage.
  - **Subprotocol handshake**: WebSocket connections use `webmcp.v1` / `webmcp-discovery.v1` subprotocols. Server sends `server-hello` with relay identity (instanceId, label, workspace, relayId) on connect.
  - **Multi-relay selection**: New `data-relay-id` and `data-relay-workspace` embed attributes for filtering relays during discovery.
  - **Heartbeat**: Server pings connected sources every 15s and closes dead connections after 25s of no response, enabling fast rediscovery after ungraceful relay deaths.
  - **Lazy connect**: New `data-auto-connect="false"` option to defer discovery until explicit `webmcp.connect` message.
  - **Iframe permissions**: Embed iframe includes `allow="loopback-network; local-network; local-network-access"` for future browser LNA support.

## 2.0.13

### Patch Changes

- Default targetOrigin to '\*' in TabClientTransport and IframeParentTransport instead of throwing when not set. Fix relay schema backwards compatibility by making sources and toolSourceMap optional with empty defaults in RelayServerToolsSchema.

## 2.0.12

## 2.0.11

## 2.0.10

## 2.0.9

## 2.0.8

## 2.0.7
