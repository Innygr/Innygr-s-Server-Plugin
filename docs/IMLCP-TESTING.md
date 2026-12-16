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
  IMLCP-Behavior-v0.2.0.0/
    manifest.json
    scripts/main.js
    blocks/
    entities/
    loot_tables/
resource_packs/
  IMLCP-Resources-v0.2.0.0/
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

## 4. Test the terminal block

As an operator:

```text
/give @s imlcp:terminal
```

Place two terminals and interact with each. Confirm that both show the IMLCP panel and maintain separate interaction counters. Break and replace one terminal to verify its expected drop behavior. Restart the disposable world and confirm whether each placed terminal's counter persists.

The terminal uses a temporary vanilla stone texture. A visual redesign is intentionally deferred until a final block texture is approved.

## 5. Test the template entity

As an operator:

```text
/imlcp:spawn_template
```

Confirm that the passive development mob appears, wanders, looks around, and does not initiate combat. It currently reuses the vanilla pig appearance by design; it is a BP/RP pipeline fixture, not an ARG creature.

## 6. Multiplayer and restart checks

- Test with at least two clients.
- Test the roster and alias display from both clients.
- Verify operator-only commands reject ordinary players.
- Disconnect and reconnect an aliased player; verify the alias is restored.
- Restart the disposable BDS instance; verify alias and block dynamic-property persistence.
- Check BDS content logs for missing texture, geometry, entity, block, or script references.
- Check that ordinary Bedrock gameplay and the existing enchantment/companion prototypes still work.

## 7. Known limitations

- The vanilla join/leave announcement cannot currently be reliably cancelled through the implemented stable Script API path.
- The custom roster opens via command/form and is not a native Tab-key overlay.
- The browser 3D spectator bridge and mcserverkonsole v0.3 integration are not included in this build.
- The template mob has placeholder visuals and no custom model/texture authored yet.

Do not deploy the build to the live world until these tests have been completed and recorded.
