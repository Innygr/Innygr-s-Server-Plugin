# IMLCP Integration Plan

**Status:** The IMLCP branch now contains the first service, identity, and content scaffolding implementations. Automated checks and disposable-world verification are separate gates; nothing has been installed on the live server.

IMLCP (Intermediate Level Containment Program) is the ARG-oriented branch of the Bedrock server project. This document records approved project scope and technical constraints without adding story canon.

## Implemented on IMLCP

- Persistent per-player display aliases, operator set/reset commands, and spawn reapplication.
- Alias-aware player roster and identity self-check.
- IMLCP menu, help, and status views.
- Operator identity inspection and plain-text IMLCP announcements.
- Unique random per-player display aliases for operator-selected players.
- A world-persisted evidence catalogue with player-specific record grants and revocations.
- Evidence Ledger UI in the main menu and terminal.
- Operator-defined timed broadcast sequences with bounded steps, delays, and cancellation.
- An interactive `imlcp:terminal` custom block with per-block dynamic-property interaction count.
- An opt-in spectator telemetry feed with bounded player-motion and loaded-block snapshots.
- A passive `imlcp:template_mob` development entity, paired with a client entity definition.
- Paired Behavior Pack and Resource Pack packaging, plus combined `.mcaddon` output.
- Automated runtime and package checks.

The template mob is a generic developer fixture that reuses the vanilla pig model/texture. It is not an ARG creature or new lore. The terminal uses the vanilla stone texture temporarily.

## Identity and nickname system

Commands:
- `/imlcp:nick <players> <alias>` (operator-only).
- `/imlcp:unnick <players>` (operator-only).
- `/imlcp:identity` (player self-check).
- `/imlcp:roster` (online player form).
- `/imlcp:inspect <players>` (operator-only identity inspection).

Aliases are stored on the player entity and applied to overhead name tags and IMLCP-owned interfaces. They do not change the authenticated Xbox gamertag, vanilla chat author, native player list, server logs, or built-in join/leave messages. This is a presentation alias, not anonymity from the server owner.

## Evidence ledger

Operators define/update entries with `/imlcp:record_define <id> <title> <text>`, then issue or revoke them with `/imlcp:record_grant <players> <id>` and `/imlcp:record_revoke <players> <id>`. Players open `/imlcp:records` or use the Evidence Ledger menu/terminal button. Catalogue definitions are world-level; unlocked IDs are player-level. The system stores only the IDs and authored text. It does not decide what any record means or introduce story canon.

## Timed broadcast sequences

Operators define a sequence with `/imlcp:sequence_define`, append operator-authored messages using `/imlcp:sequence_add`, and control it using `/imlcp:sequence_run`, `/imlcp:sequence_stop`, `/imlcp:sequence_clear`, and `/imlcp:sequence_delete`. `/imlcp:sequence_list` shows saved definitions. Step delays are relative to the preceding broadcast; max 8 steps, 1–120 seconds per step, and 300 seconds total. The scheduler uses the documented Script API timeout and cancellation handles. Active run state is in-memory and is cleared by a server restart; saved sequence definitions remain in world dynamic properties.

Random aliases are also available by passing `random` to `/imlcp:nick`. They produce unique neutral display aliases for selected online players and remain presentation-only; authenticated gamertags and vanilla presence/chat remain unchanged.

## Presence and announcements

- `/imlcp:announce <message>` sends a validated plain-text server announcement.
- `/imlcp:status` reports online players and active alias count.
- Native join/leave suppression is not implemented. The stable API exposes connection/spawn events, but this project has not found a reliable supported cancellation path for the vanilla notice.
- Keep administrative connection records intact even if a future public-facing announcement layer is added.

## Player roster and menu

- `/imlcp:menu` opens the main interface.
- `/imlcp:roster` opens an alias-aware online roster.
- The current UI uses `@minecraft/server-ui` ActionFormData and is not bound to the native Tab key.
- A fully integrated Tab-style replacement needs resource-pack UI work and client/version testing.

## Custom block foundation

The `imlcp:terminal` block:
- Uses block format version 1.26.60.
- Registers the `imlcp:terminal_interaction` block custom component.
- Enables `minecraft:block_entity` dynamic properties.
- Stores a separate interaction count on each placed terminal.
- Opens a panel for roster, identity, and status actions.

The current texture mapping points to the vanilla stone texture as a temporary placeholder.

## Custom entity foundation

The `imlcp:template_mob` entity is a passive development fixture. Its Behavior Pack definition controls its simple movement and look-around behavior; its Resource Pack client entity definition references the vanilla pig geometry, texture, and animation resources. The paired identifiers must remain identical.

Use `/imlcp:spawn_template` to test the pipeline. Do not treat this fixture as ARG canon.

## Spectator telemetry prototype

The operator-only command `/imlcp:telemetry <enable|disable|status>` controls an opt-in stream that logs one `IMLCP_TELEMETRY_V1` JSON snapshot per second. It includes player coordinates, rotation, velocity, display names, and small loaded-block snapshots around up to four players. Player count and block counts are capped; unloaded chunks are omitted. Telemetry defaults to off. See [the telemetry protocol](SPECTATOR-TELEMETRY.md).

This is an export layer, not a finished viewer. The next step is an authenticated parser/streaming endpoint in mcserverkonsole, followed by a browser renderer. It does not yet export the whole world, entity animations, block states, lighting, or client assets.

## Browser spectator view

The target remains a browser-based 3D spectator view with a movable camera and live player updates. BDS does not provide a built-in browser spectator feed. The next architecture milestone is a reliable, authenticated source for loaded block/chunk/entity snapshots and incremental updates. A 3D renderer alone is not a data source. Player animation replication remains a stretch goal.

## mcserverkonsole integration

Reuse the console's existing authentication and Bedrock command boundary where practical. Inspect the actual v0.3 routes and authentication contract before implementing integration. Do not add arbitrary shell execution or a second Docker control plane.

## Branch isolation

All IMLCP work remains on the `IMLCP` branch. The normal gameplay-additions project continues independently on `development`. Do not merge the branches without explicit review.
