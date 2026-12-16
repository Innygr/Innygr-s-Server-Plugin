# Shared integrations and feature boundaries

This document tracks reusable features that may be developed in the regular plugin after being prototyped on IMLCP. It does not move ARG story content, aliases, or event logic into the regular branch.

## Current baseline

The regular project remains a **server-side Behavior Pack**. Its current dependencies are `@minecraft/server` 2.10.0 and `@minecraft/server-ui` 2.0.0.

The roster uses the stable `ActionFormData` dialog API. It is a command-opened form, not an interception of the client's Tab key. See the [ActionFormData API reference](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server-ui/actionformdata) and [server-ui module reference](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server-ui/minecraft-server-ui).

## Player roster and Java-inspired TAB experience

### Implemented in regular development

`/innygr:roster` opens a paginated list of online players. It sorts names without changing authenticated identities, shows the online count, and reports the selected player's current dimension. It is available to ordinary players.

### Remaining limitations

- It does not replace the native player list or bind to the Tab key.
- It does not currently show ping, skin/head icons, ranks, teams, or configurable server header/footer.
- A more native-feeling UI would require a separately maintained Resource Pack/client UI layer and compatibility testing across Windows and iOS clients.
- Keep that optional client-facing layer separate from the server-only core until its support and update burden are understood.

## Website and server-dashboard integration

Use a narrow bridge service rather than turning the Behavior Pack into a public web server.

### Existing mcserverkonsole baseline

The inspected `Innygr/mcserverkonsole` `main` branch currently reports application version **0.2.0**. Its current API surface is:

| Route | Current purpose |
|---|---|
| `GET /api/health` | Authenticated service health |
| `GET /api/metrics` | Host CPU, memory, disk, and cumulative network metrics; not game-state metrics |
| `POST /api/bedrock/command` | Sends a Bedrock console command |
| `GET /api/bedrock/logs?tail=100` | Retrieves recent Bedrock logs |
| `WS /ws/bedrock/logs` | Streams Bedrock logs |

The HTTP API uses a bearer token. The log WebSocket currently accepts the same token as a query parameter. The dashboard player view obtains a player count by issuing the `list` console command and parsing its text response; there is not yet a dedicated typed player-presence endpoint.

### Integration direction for v0.3+

1. Keep `mcserverkonsole` as the host-side integration point for Bedrock status, logs, and authenticated administrative workflows.
2. Add a dedicated, read-only status endpoint with a versioned JSON schema for a website. Do not make the website repeatedly issue console commands and parse human-readable output.
3. Keep the command endpoint private to trusted operators. It can execute Bedrock commands and must never be exposed to anonymous website visitors.
4. Use a distinct read-only credential or server-side proxy for website status. Never embed the full `MC_CONSOLE_TOKEN` in public website JavaScript or client storage.
5. Keep private logs, host metrics, player identifiers, and any future positional data out of public status responses unless there is a deliberate access policy.

The current 0.2.0 code is a useful starting point, not the finished website integration contract. The v0.3 routes and authentication changes must be inspected when that version is available before the plugin or website depends on them. Do not guess endpoints or duplicate its Docker/process management.

### Script API networking status

Microsoft documents `@minecraft/server-net` as a dedicated-server-only HTTP module, but the published module is still marked **pre-release**. It is intentionally not added to this stable Behavior Pack manifest. Revisit it only after the target BDS release and module version are confirmed stable and available. See the [server-net module reference](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server-net/minecraft-server-net).

## Voice chat

A Behavior Pack runs server-side game logic. It does not receive a player's microphone stream and does not provide an in-game API to capture or transmit live voice audio. A proximity-voice feature therefore needs a separate compatible client and voice service.

A future integration may share limited game presence data (such as online state, dimension, and position) with that service, but only after its client support, authentication, privacy rules, and Windows/iOS behavior are established. Do not claim that a Behavior Pack alone provides voice chat.

## Browser-based world view

A browser 3D view is a separate bridge/rendering project, not a built-in Behavior Pack feature. A server-side exporter can only publish data exposed by supported APIs; it should not be described as a complete world/chunk feed unless that coverage is proven. Start with a narrow, authenticated status/presence feed before attempting a live world renderer.

## Feature promotion workflow

- Prototype ARG-specific behavior only on `IMLCP`.
- Identify the reusable subsystem without carrying over story-specific commands, aliases, identifiers, or UI labels.
- Reimplement or selectively port the generic part into `development`, keeping its normal-plugin namespace and permission model.
- Add tests and documentation on `development`.
- Verify it in a disposable world and supported clients.
- Keep IMLCP changes in the IMLCP branch/chat; do not merge the entire branch as a shortcut.

## Security and release gates

- No secrets or API tokens in source, manifests, public website JavaScript, or player-visible messages.
- Prefer authenticated TLS between host-side services.
- Website-facing status data should be read-only by default.
- Any action that changes the world must be authenticated, allowlisted, permission-checked, logged, and separately reviewed.
- Do not deploy or restart the live server as part of development.
