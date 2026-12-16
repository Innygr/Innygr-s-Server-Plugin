# Optional World Content add-on

The regular InnygrEnchantments pack remains a small, server-side-only Behavior Pack. Custom entity and block definitions live in this separate, optional paired Behavior Pack + Resource Pack so the core enchantment pack does not need client assets.

## What's included

- `innygr:field_scout`: a passive developer fixture. It wanders and looks around; it has no combat target or attack behavior.
- `innygr:signal_block`: a placeable custom block with its own loot-table definition and an explicit full-block `minecraft:item_visual` that reuses its placed-block texture alias.
- The entity uses vanilla pig geometry, texture, and render assets as temporary placeholders.
- The block uses the vanilla stone texture as a temporary placeholder.
- The custom identifiers and file layout are ready for original models, textures, animation controllers, block states, and future script-backed interactions.

These fixtures are generic content-development examples, not ARG canon or finished production assets.

## Folder layout

```text
content_pack/
├── behavior/
│   ├── blocks/signal_block.json
│   ├── entities/field_scout.json
│   ├── loot_tables/blocks/signal_block.json
│   └── manifest.json
├── music_wip/
│   └── README.md
└── resource/
    ├── entity/field_scout.entity.json
    ├── texts/en_US.lang
    ├── texts/languages.json
    ├── textures/terrain_texture.json
    └── manifest.json
```

## Build

From the repository root:

```bash
python3 tools/package_content.py
```

The builder produces three deterministic, checksummed artifacts in `dist/`:

- `InnygrWorldContent-vMAJOR.MINOR.PATCH.BUILD.mcaddon`
- `InnygrWorldContent-Behavior-vMAJOR.MINOR.PATCH.BUILD.mcpack`
- `InnygrWorldContent-Resources-vMAJOR.MINOR.PATCH.BUILD.mcpack`

The combined `.mcaddon` contains the two nested `.mcpack` archives. The two standalone `.mcpack` files and combined add-on each have their own SHA-256 sidecar. From `dist/`, verify all three with:

```bash
sha256sum -c InnygrWorldContent-*.sha256
```

The nested archives are byte-for-byte copies of the standalone Behavior and Resource packs; the packaging regression suite checks that relationship and all three sidecars.

Import the combined `.mcaddon` on a test client, create a disposable world, and enable **Innygr World Content**. Its Behavior Pack manifest declares the paired Resource Pack as a dependency, so the resource definitions are connected to the behavior definitions by UUID and version.

## Smoke test

In a disposable Creative world with cheats enabled:

```text
/summon innygr:field_scout
/give @s innygr:signal_block 1
```

Confirm that the Field Scout spawns, moves passively, and renders on both Windows and iOS clients. Confirm Signal Block uses its full-block held/inventory visual, then place and break it and verify its rendered form and self-drop. Inspect the content log for missing client entity, geometry, texture, or loot-table warnings.

## WIP music

The soundtrack is still in progress. Keep unfinished music files and source projects in `content_pack/music_wip/`; that directory is intentionally outside the Behavior and Resource pack roots, so `package_content.py` does not include it in any artifact.

When tracks are ready, promote only finalized exports into the Resource Pack sound directories and add the matching sound definitions and packaging tests. The current add-on contains no soundtrack audio.

## Replacing the placeholders

1. Create an original Field Scout model and texture in Blockbench.
2. Export geometry, texture, and any animations into the Resource Pack; update the client entity definition to use those assets.
3. Add any required components, component groups, events, or spawn rules in the Behavior Pack.
4. Create original Signal Block textures and update the terrain texture atlas mapping.
5. Add automated tests for every new identifier, loot table, and asset reference.
6. Test the paired packs on a disposable world before using them anywhere important.

Keep pack header UUIDs stable after the add-on has been distributed: the behavior pack dependency references the resource pack header UUID. Increment both pack manifest version arrays together when changing the paired content.

## Compatibility boundary

The fixtures target the repository's Bedrock 1.26.63.1 baseline. The behavior pack is data-only and contains no Script API runtime. Script-backed interactions, custom items, animation controllers, and ARG-specific mechanics should be introduced as separately tested increments rather than bundled into these placeholders.
