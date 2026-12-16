# Changelog

## v0.2.0.5 — terminal-bound evidence discovery

### Added
- Add operator-only `/imlcp:terminal_link <record_id>` and `/imlcp:terminal_unlink` commands.
- Bind an evidence record to the individual terminal block the operator is looking at, using an 8-block raycast.
- Automatically issue and open a linked record when a player first interacts with that terminal.
- Reopen an already-unlocked linked record on later interactions without duplicating its player unlock.
- Preserve the existing terminal interaction counter and standard panel behavior for unlinked terminals.

### Validation
- Add runtime tests for terminal targeting, per-block storage, unlinking, first-time discovery, repeat access, and ledger limits.
- Add static pack-contract assertions for the new command and raycast integration.
- Disposable-world and Windows/iOS multiplayer checks remain required before deployment.

## v0.2.0.4 — runtime assertion alignment

### Fixed
- Capture all player messages in the system-status regression test instead of checking only the final command acknowledgement.
- Match the sequence validation test against the actual user-facing error message.

### Validation
- Full GitHub Actions validation is required for this corrective candidate.

## v0.2.0.3 — runtime test harness correction

### Fixed
- Correct the mocked timeout helper's source formatting so the Node test module parses correctly.
- Add menu, terminal, and status regression coverage for the Evidence Ledger integration.

### Validation
- Full GitHub Actions validation is required for this corrective candidate.

## v0.2.0.2 — Evidence ledger and broadcast sequence tools

### Added
- Add a neutral random alias mode that assigns unique `WordPerson-123`-style display names to selected online players.
- Add a world-persisted evidence catalogue with operator record definition/update and per-player grant/revoke commands.
- Add the player Evidence Ledger form and link it from the IMLCP main menu and terminal.
- Add operator-defined timed broadcast sequences with cumulative delays, run/stop/list/clear/delete commands, and cancellation handles.
- Bound record count and content lengths, sequence count and step count, individual delays, and total runtime.
- Add mocked runtime and static regression tests for the new identity, evidence, and sequence systems.

### Validation
- Automated checks cover validation, dynamic-property persistence, player record assignment, UI flow, sequence timing/cancellation, and package contracts.
- Windows/iOS and disposable-world verification remain separate gates; no live-world install is included.

## v0.2.0.1 — Spectator telemetry export

### Added
- Add operator command `/imlcp:telemetry <enable|disable|status>` with a world-persisted opt-in toggle.
- Emit one structured `IMLCP_TELEMETRY_V1` JSON snapshot per second while enabled.
- Export player display name, dimension, position, rotation, velocity, and runtime entity ID.
- Export bounded nearby non-air block snapshots around up to four players using stable `BlockVolume` and `Dimension.getBlocks` APIs.
- Cap snapshots by player count and per-region block count; omit unloaded chunks rather than forcing chunk loads.
- Add runtime and static regression coverage for toggle behavior, JSON schema, block data, and query failures.
- Document telemetry schema, resource limits, privacy and future MCServerKonsole integration.

### Limitations
- The feed is written to the BDS log; no HTTP/WebSocket viewer endpoint is included yet.
- Snapshots cover small loaded regions, not the full world. Entity animations, custom rendering, lighting, and block states are not exported.
- Telemetry is disabled by default and should be treated as privileged server data.

## v0.2.0.0 — IMLCP systems and content scaffolding

### Added
- Add an IMLCP main menu, command reference, system status panel, admin identity inspection, and plain-text operator announcements.
- Add the `imlcp:terminal` custom block with a script-backed interaction component and per-block dynamic-property interaction counter.
- Add an IMLCP terminal UI for player roster, identity, and status panels.
- Add the passive `imlcp:template_mob` development entity with a paired client definition.
- Add a paired Resource Pack for entity rendering, terminal texture mapping, and localization.
- Add a deterministic multi-pack builder for Behavior Pack, Resource Pack, and combined `.mcaddon` output, each with a SHA-256 sidecar.
- Add disposable-world installation and verification instructions for BDS.
- Extend runtime and packaging regression tests for terminal interactions, IMLCP commands, pack dependencies, and archive contents.

### Compatibility notes
- Keep the existing Behavior Pack header UUID unchanged to preserve dynamic-property ownership.
- The terminal texture uses vanilla stone temporarily; the template mob reuses the vanilla pig model/texture. These are scaffolds, not final art or ARG canon.
- The vanilla Bedrock player list, vanilla chat, and built-in join/leave notices still show the authenticated gamertag.
- Native join/leave suppression, native Tab-key replacement, live web spectator streaming, and mcserverkonsole v0.3 integration remain outstanding.

### Validation
- Run JavaScript syntax, mocked runtime, Python contract, JSON, multi-pack packaging, and checksum checks.
- Disposable-world and cross-client verification are still required before deployment.

