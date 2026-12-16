# Innygr's Server Plugin

A Minecraft **Bedrock Dedicated Server** add-on project containing gameplay utilities, server-side scripting, and the separate **IMLCP** ARG systems branch.

**Current IMLCP candidate:** `v0.2.0.5`. This candidate is isolated on the `IMLCP` branch and is not merged into `development`.

> **Testing status:** Automated checks are required before packaging. Disposable-world and Windows/iOS multiplayer verification are still outstanding. Do not install an unverified candidate on the live world.

## Branches

- `development` — the mainline Innygr gameplay-additions project.
- `IMLCP` — isolated ARG/server-console work, including identity aliases, custom IMLCP commands, an interactive terminal block, and a generic test entity.

The branches are intentionally separate. Do not merge IMLCP into development without an explicit review of pack manifests, UUIDs, versions, and test coverage.

## Current pack architecture

The IMLCP branch builds a matched pair:

- **Behavior Pack:** server script, custom commands, entity behavior, block definitions, loot tables, and per-block dynamic data.
- **Resource Pack:** client entity appearance, terrain texture mappings, and localization.

The Behavior Pack manifest depends on the paired Resource Pack UUID and version. Keep both manifest versions synchronized. Keep the existing Behavior Pack header UUID unchanged because it scopes persistent pack dynamic properties.

The pack targets the existing server baseline: BDS 1.26.63.1, `@minecraft/server` 2.10.0, and `@minecraft/server-ui` 2.0.0. The custom terminal block uses format version 1.26.60.

## IMLCP commands

Player-facing commands:

```text
/imlcp:menu
/imlcp:help
/imlcp:status
/imlcp:identity
/imlcp:roster
/imlcp:telemetry status
```

Operator commands:

```text
/imlcp:nick <players> <alias>
/imlcp:unnick <players>
/imlcp:inspect <players>
/imlcp:announce <message>
/imlcp:terminal_link <record_id>
/imlcp:terminal_unlink
/imlcp:spawn_template
```

Aliases are stored on player entities and applied to overhead name tags. Use the alias value `random` to generate a different neutral `WordPerson-123` style alias for each selected player. The IMLCP roster and interfaces display aliases where configured. This does **not** replace the authenticated Xbox gamertag in vanilla chat, the native Bedrock player list, vanilla join/leave announcements, or server logs. An alias is a presentation name, not anonymity from the server owner.

The native Bedrock join/leave notices are not currently suppressed. The Script API events let us react to player connections, but a reliable supported cancellation path for the built-in notice has not been implemented.

## Evidence ledger

Operators can define reusable evidence records and grant or revoke them for selected online players. Each player's unlocked record IDs are stored on that player, while the shared catalogue and record text are stored as a world dynamic property. Players open their issued records with `/imlcp:records` or the Evidence Ledger option in the main menu and terminal.

- Up to 24 records per world.
- IDs use letters, numbers, underscores, and hyphens (1–24 characters).
- Titles are limited to 48 plain-text characters; record text to 480 characters. Newlines are allowed in record text, but formatting and control codes are rejected.
- Updating a record keeps existing unlocks for that ID; revoking the ID removes it from the selected players.

Example operator workflow:

```text
/imlcp:record_define relay-note "Recovered note" "First line. Second line."
/imlcp:record_grant @s relay-note
```

## Terminal clue discovery

Each placed `imlcp:terminal` can be linked to one evidence record independently. As an operator, look directly at the terminal (within 8 blocks) and run:

```text
/imlcp:terminal_link relay-note
```

The record must already exist in the world catalogue. The link is stored on that terminal's block entity, not in a global terminal list. To remove the link, look at the same terminal and run:

```text
/imlcp:terminal_unlink
```

When a player interacts with a linked terminal for the first time, the linked record is added to that player's Evidence Ledger and opens immediately. Later interactions reopen the same record without issuing duplicate unlocks. Unlinked terminals keep the standard access panel. The terminal's interaction counter remains independent of the evidence link.

## Timed broadcast sequences

Operators can build reusable plain-text announcement sequences without embedding ARG story text in the plugin. Each step is delayed relative to the previous step. A sequence supports up to 8 steps, each delay is 1–120 seconds, and total scheduled duration is capped at 300 seconds. Running sequences can be stopped; they can also be cleared or deleted.

```text
/imlcp:sequence_define facility-status "Facility status"
/imlcp:sequence_add facility-status 2 "First operator-authored message."
/imlcp:sequence_add facility-status 8 "Second operator-authored message."
/imlcp:sequence_list
/imlcp:sequence_run facility-status
/imlcp:sequence_stop facility-status
```

Use `/imlcp:sequence_clear facility-status` to remove its steps or `/imlcp:sequence_delete facility-status` to delete the sequence. Catalogue definitions persist with the world. Scheduled callbacks are in-memory, so an instance restart stops any sequence that was running.

## Spectator telemetry

Operator-only command:

```text
/imlcp:telemetry <enable|disable|status>
```

When enabled, IMLCP writes one bounded `IMLCP_TELEMETRY_V1` JSON snapshot per second to the BDS log. It includes player position, rotation, velocity, display name, and a small loaded-block region around up to four players. It is disabled by default. See [the telemetry protocol and limits](docs/SPECTATOR-TELEMETRY.md).

This is the data-export foundation for a future browser viewer, not yet a full 3D spectator client. It does not export the full world, entity animations, or client rendering assets. Keep the BDS logs protected because telemetry contains player locations and display names.

## IMLCP content fixtures

### Interactive terminal block

`imlcp:terminal` is a custom block with a script-backed interaction component and per-block dynamic properties. Each placed terminal keeps its own interaction counter. Interacting opens an IMLCP panel with roster, identity, and status actions.

The terminal currently uses the vanilla stone texture as a placeholder. It is a development fixture, not a finished visual design. Its panel now includes the Evidence Ledger.

### Template mob

`imlcp:template_mob` is a generic, passive development entity with a simple wander/look-around behavior. Its client definition currently reuses the vanilla pig geometry and texture so the BP/RP pipeline can be verified before a custom Blockbench model is authored. It is not an ARG character or new story canon.

Spawn it with the operator-only command `/imlcp:spawn_template`.

### Extending content

See [the custom content pipeline](docs/CONTENT_PIPELINE.md) for the BP/RP layout and [the IMLCP disposable-world guide](docs/IMLCP-TESTING.md) for installation and verification.

## Existing gameplay prototypes

The pack also contains the existing gameplay prototypes:

- Vitality, Safeguard, Aquatic, Springload, Defender, Water Affinity, and Prospector enchantments.
- Endersteel armor markers and the Voidbound full-set effect.
- Owner-bound guardian companion summon/dismiss commands.

Endersteel currently uses marked vanilla diamond armor. It does not change vanilla armor attributes, durability, or appearance.

## Build

Run the deterministic builder:

```bash
python3 tools/package_pack.py
```

It creates three files in `dist/`:

- `Innygr-IMLCP-Behavior-v<VERSION>.mcpack`
- `Innygr-IMLCP-Resources-v<VERSION>.mcpack`
- `Innygr-IMLCP-v<VERSION>.mcaddon`

Each archive gets a SHA-256 sidecar. Verify them with:

```bash
cd dist
sha256sum -c *.sha256
```

Run tests locally:

```bash
node --input-type=module --check < scripts/main.js
node --test tests/runtime.test.mjs
python3 -m unittest discover -s tests -v
python3 tools/package_pack.py
```

GitHub Actions checks JavaScript syntax, mocked Script API behavior, JSON/manifest contracts, archive contents, and package checksums. Automated tests cannot prove in-game compatibility; the disposable-world guide is still required.

## Safety and deployment

- Test on an isolated disposable world first.
- Back up world data before changing pack references.
- Never test an unverified candidate on the live Cat Server.
- Do not expose arbitrary shell execution through IMLCP or mcserverkonsole.
- Do not discard administrative connection records when changing public-facing presence messages.

## License

MIT License; see [LICENSE](LICENSE).
