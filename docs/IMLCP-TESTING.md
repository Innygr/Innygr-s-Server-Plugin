# IMLCP Disposable-World Test Guide

This guide is for a separate BDS test instance and disposable world. Do not point it at the live Cat Server world.

## 1. Build the paired packs

From the repository root:

```bash
python3 tools/package_pack.py
cd dist
sha256sum -c *.sha256
```

The builder creates Behavior Pack, Resource Pack, and combined `.mcaddon` archives. For a BDS installation, extract the two `.mcpack` archives into separate pack directories.

## 2. Install into a disposable BDS instance

Example layout inside the BDS data directory:

```text
behavior_packs/
  IMLCP-Behavior-v0.2.0.5/
    manifest.json
    scripts/main.js
    blocks/
    entities/
    loot_tables/
resource_packs/
  IMLCP-Resources-v0.2.0.5/
    manifest.json
    entity/
    textures/
    texts/
worlds/
  IMLCP-Test-World/
    world_behavior_packs.json
    world_resource_packs.json
```

The pack directory names are arbitrary; the manifests' UUIDs and version arrays are what matter.

Use the exact header UUID and version from each generated manifest in the matching world pack list. Example structure:

`world_behavior_packs.json`:

```json
[
  {
    "pack_id": "263b6506-b1c7-4d59-a227-45d7088ba84c",
    "version": [0, 2, 0]
  }
]
```

`world_resource_packs.json`:

```json
[
  {
    "pack_id": "f49fbe91-c45a-4a8f-b9f0-b7e3e0b52d69",
    "version": [0, 2, 0]
  }
]
```

Do not reuse the live world folder. Keep the test server's ports separate from the live server's ports. Restart the disposable BDS instance after changing pack manifests or world pack references.

For a test server that should send the paired client resources automatically, set `texturepack-required=true` in that test instance's `server.properties`. Check the client prompt and verify both Windows and iOS clients receive the resources.

## 3. Test the IMLCP commands

As an operator:

- `/imlcp:help` — command reference.
- `/imlcp:menu` — main interface.
- `/imlcp:status` — online count and active identity count.
- `/imlcp:nick @s UnidentifiedPerson` — set your overhead display alias.
- `/imlcp:identity` — inspect your own display identity.
- `/imlcp:roster` — open the custom player roster.
- `/imlcp:inspect @s` — inspect your alias and authenticated gamertag from the operator view.
- `/imlcp:unnick @s` — restore the normal overhead name.
- `/imlcp:announce Test announcement` — verify a plain-text IMLCP broadcast.

Confirm that the vanilla gamertag remains unchanged in vanilla chat, the vanilla player list, vanilla join/leave messages, and server logs. The alias only changes the overhead name tag and IMLCP-controlled screens.

## 4. Test random display aliases

As an operator:

```text
/imlcp:nick @a random
```

Confirm that each selected online player receives a distinct generated overhead alias. Run it again to check that generated aliases do not collide with current online names/aliases. Confirm the authenticated gamertag, vanilla chat author, native player list, join/leave notices, and server logs remain unchanged. Reset aliases with `/imlcp:unnick @a`.

## 5. Test the evidence ledger

As an operator, define and issue an example record:

```text
/imlcp:record_define relay-note "Recovered note" "First line. Second line."
/imlcp:record_grant @s relay-note
```

As a player, open `/imlcp:records` or select Evidence Ledger in the menu/terminal. Confirm the record title appears, selecting it shows its ID and text, and the back button returns to the list. Then revoke it:

```text
/imlcp:record_revoke @s relay-note
```

Confirm it disappears from that player's ledger. Update the record with the same ID and verify previously unlocked players continue to have access until it is explicitly revoked. Test invalid IDs, formatting codes, empty text, and the maximum text length. Definitions are world-persisted; unlock IDs are stored per player.

## 6. Test terminal clue discovery

Define a record, then look directly at a placed terminal and bind it:

```text
/imlcp:record_define relay-note "Recovered note" "First line. Second line."
/imlcp:terminal_link relay-note
```

Use the terminal as a regular player. Confirm the record is added to that player's Evidence Ledger and opens immediately. Interact a second time and confirm it reopens without duplicating the unlock. Place a second terminal and confirm it remains unlinked until configured separately. Use `/imlcp:terminal_unlink` while looking at the first terminal and confirm the standard terminal panel returns. Test targeting a non-terminal block, an unknown record ID, and a player ledger containing 24 stored record IDs.

## 7. Test timed broadcast sequences

As an operator:

```text
/imlcp:sequence_define facility-status "Facility status"
/imlcp:sequence_add facility-status 2 "First operator-authored message."
/imlcp:sequence_add facility-status 3 "Second operator-authored message."
/imlcp:sequence_list
/imlcp:sequence_run facility-status
```

Confirm the first broadcast appears after its initial delay and the next appears after its own relative delay. Start a longer sequence and stop it with `/imlcp:sequence_stop facility-status`; verify no later steps are broadcast. Test `/imlcp:sequence_clear facility-status` and `/imlcp:sequence_delete facility-status`. Confirm unsafe formatting/control characters and excess delays/steps are rejected. A running sequence is in-memory and stops when the server instance restarts; saved definitions remain.

## 8. Test the terminal block

As an operator:

```text
/give @s imlcp:terminal
```

Place two terminals and interact with each. Confirm that both show the IMLCP panel and maintain separate interaction counters. Break and replace one terminal to verify its expected drop behavior. Restart the disposable world and confirm whether each placed terminal's counter persists.

The terminal uses a temporary vanilla stone texture. A visual redesign is intentionally deferred until a final block texture is approved.

## 9. Test the template entity

As an operator:

```text
/imlcp:spawn_template
```

Confirm that the passive development mob appears, wanders, looks around, and does not initiate combat. It currently reuses the vanilla pig appearance by design; it is a BP/RP pipeline fixture, not an ARG creature.

## 10. Multiplayer and restart checks

- Test with at least two clients.
- Test the roster and alias display from both clients.
- Verify operator-only commands reject ordinary players.
- Disconnect and reconnect an aliased player; verify the alias is restored.
- Restart the disposable BDS instance; verify alias and block dynamic-property persistence.
- Check BDS content logs for missing texture, geometry, entity, block, or script references.
- Check that ordinary Bedrock gameplay and the existing enchantment/companion prototypes still work.

## 11. Known limitations

- The vanilla join/leave announcement cannot currently be reliably cancelled through the implemented stable Script API path.
- The custom roster opens via command/form and is not a native Tab-key overlay.
- The browser 3D spectator bridge and mcserverkonsole v0.3 integration are not included in this build.
- The template mob has placeholder visuals and no custom model/texture authored yet.

Do not deploy the build to the live world until these tests have been completed and recorded.
