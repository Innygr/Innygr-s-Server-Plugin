# Innygr's Server Plugin

A collection of gameplay additions and server-side utilities for **Minecraft Bedrock Dedicated Server**, beginning with the **InnygrEnchantments** Behavior Pack.

**Current candidate:** `v0.1.5.16` (see [VERSION](VERSION)). Development commits use the version itself as the commit subject; keep each version increment to one consolidated commit.

> **Status:** **v0.1.5.16 testing candidate.** CI and disposable-world checks must both be completed before live use. Do not install this candidate on a live world.

## Versioning

Project versions use `vMAJOR.MINOR.PATCH.BUILD`. The first three numbers are mirrored into Bedrock's three-part manifest version; the fourth number identifies the project build and appears in the package filename. For example, `v0.1.5.16` produces manifest version `[0, 1, 5]` and `InnygrEnchantments-v0.1.5.16.mcpack`.

The package builder also writes a companion `.sha256` file. Verify a downloaded build from its directory with:

```bash
sha256sum -c InnygrEnchantments-v0.1.5.16.mcpack.sha256
```

## Non-negotiable architecture

**Core pack: server-side only.** The InnygrEnchantments Behavior Pack still contains only its server-executed script and no client resources. Optional custom mobs and blocks live in a separate paired World Content Behavior Pack + Resource Pack, and can be enabled independently.

## Project goals

- Add configurable, balanced utility enchantments to vanilla equipment.
- Add an End-themed armor progression with a distinctive full-set bonus.
- Improve the usefulness of supported off-hand interactions without replacing vanilla behavior.
- Keep one maintained Behavior Pack source that can be enabled in multiple worlds.
- Keep optional custom mobs and blocks in a paired content add-on, separate from the enchantment core.
- Test changes on a separate world before deploying them to The Cat Server.

## Important Bedrock distinction

This project is not a Java Edition server plugin. Bedrock Behavior Packs are enabled per world. We maintain one shared pack build and register that same pack with each world that should use it; this provides a plugin-like workflow without claiming Bedrock has a globally loaded plugin system.

Because this pack is server-side-only, Endersteel currently uses marked vanilla diamond armor as its base. The prototype adds its set bonus but **does not yet change vanilla armor attributes, durability, or appearance**. Those require a custom item/asset approach beyond the current pack scope.

## Endersteel

Endersteel is the End's equipment tier, intended as the counterpart to Netherite. Operators can upgrade each worn diamond armor piece with:

```text
/innygr:endersteel head
/innygr:endersteel chest
/innygr:endersteel legs
/innygr:endersteel feet
```

Wearing all four matching Endersteel diamond armor pieces activates **Voidbound**: the pack cancels incoming void damage before it is applied, then returns the player to the Overworld's default spawn on the next script tick. If Bedrock supplies its automatic-height sentinel, the script resolves the terrain height first, preserves the chosen position during the dimension change, and leaves void damage uncancelled if it cannot identify a usable surface. The bonus is all-or-nothing; removing any Endersteel armor piece disables it.

## Per-world feature settings

Operators can enable or disable gameplay modules independently in each world:

```text
/innygr:settings
/innygr:feature <feature> <enable|disable|status|reset>
```

Use `reset` on one feature to restore its default enabled state. The settings screen also has a **Reset all to defaults** action. Settings remain independent between worlds.

## Online player roster

Players can open a paginated online-player list with `/innygr:roster`. It is available to ordinary players, sorts names, and shows the selected player's current dimension. Form-opening failures are handled whether the API throws immediately or rejects asynchronously. This is a **command-opened, Java-inspired roster**, not a replacement for the native Tab key or Bedrock's built-in player list. A true client-integrated TAB-style screen would require a separately maintained client/resource-pack UI layer.

## Guardian companions

Players can summon one owner-bound vanilla wolf per dimension with `/innygr:companion summon` and dismiss it with `/innygr:companion dismiss`. The wolf is tamed to its summoner, so it recognizes that player as its owner and uses vanilla follow/defence behavior. It can defend its owner when threatened; the current server-only implementation does not force it to attack every other player on sight.

## Optional World Content

The separate paired add-on currently contains a passive `innygr:field_scout` entity and a placeable `innygr:signal_block` with an explicit full-block held/inventory visual. Both use vanilla pig/stone visuals as placeholders; they are content-development fixtures, not finished assets or ARG canon. WIP soundtrack files stay in `content_pack/music_wip/` and are not packaged until finalized. Build the add-on with `python3 tools/package_content.py` and follow [the smoke-test guide](docs/CONTENT-PACK.md). The original enchantment Behavior Pack remains independently packaged and does not require these client resources.

## Current prototypes

- **Vitality I–III:** chestplate-based passive regeneration.
- **Safeguard I–III:** chestplate-based Resistance.
- **Aquatic I–III:** helmet-based Water Breathing and level-scaled Conduit Power.
- **Springload I–III:** boots-based Jump Boost.
- **Surefooted I–III:** boots-based fall-damage reduction (25% / 50% / 75%).
- **Swift I–III:** boots-based Speed; higher levels increase the effect strength.
- **Haste I–III:** pickaxe-based Haste; higher levels increase the effect strength.
- **Health Synergy I–III:** chestplate-based regeneration burst when the wearer defeats a non-player mob.
- **Resilience I–III:** chestplate-based reduction of incoming damage by 10% / 20% / 30% while at or below half health.
- **Defender I–III:** off-hand shield-based Resistance while preserving normal shield blocking.
- **Water Affinity I–III:** off-hand nautilus shell-based Conduit Power for underwater breathing, visibility, and mining utility.
- **Prospector I–III:** pickaxe-based chance for one bonus ore drop, with Silk Touch respected.

Multiple custom enchantments can coexist on one compatible vanilla item. The script uses Bedrock's `ItemStack.getRawLore()` to retain structured `RawMessage` entries, while reading its own marker text safely.

Operators apply a prototype using `/innygr:enchant <vitality|safeguard|aquatic|springload|surefooted|swift|haste|health_synergy|resilience|defender|water_affinity|prospector> <1-3>` while wearing or holding the matching item.

See the [optional World Content add-on guide](docs/CONTENT-PACK.md), [per-world configuration](docs/CONFIGURATION.md), [the enchantment plan](docs/ENCHANTMENTS.md), [the off-hand plan](docs/OFFHAND.md), the [integration plan](docs/INTEGRATIONS.md), the [disposable-world testing guide](docs/TESTING.md), the [dedicated-server test setup](docs/DISPOSABLE-BDS-SETUP.md), and the [roadmap](ROADMAP.md).

## Repository layout

```text
.
├── content_pack/
│   ├── behavior/
│   └── resource/
├── docs/
│   ├── CONTENT-PACK.md
│   ├── ENCHANTMENTS.md
│   ├── OFFHAND.md
│   ├── TESTING.md
│   ├── INTEGRATIONS.md
│   ├── DISPOSABLE-BDS-SETUP.md
│   └── TEST-RESULTS-TEMPLATE.md
├── scripts/
│   └── main.js
├── tools/
│   ├── package_pack.py
│   └── package_content.py
├── tests/
│   ├── runtime.test.mjs
│   ├── test_pack.py
│   └── test_content_pack.py
├── manifest.json
├── VERSION
├── CHANGELOG.md
└── ROADMAP.md
```

## Automated checks

Build the server-only enchantment `.mcpack` with `python3 tools/package_pack.py`. Build the separate paired custom-content `.mcaddon` with `python3 tools/package_content.py`. The archive contains only the manifest and server script; the builder also writes a SHA-256 sidecar. GitHub Actions uploads the core pack and the optional World Content add-on as separate 14-day artifacts. The builder validates version/manifest consistency, refuses output paths that would overwrite source files, and replaces the archive atomically.

Run the checks locally:

```bash
node --input-type=module --check < scripts/main.js
node --test tests/runtime.test.mjs
python3 -m unittest discover -s tests -v
```

GitHub Actions runs all three checks on pushes and pull requests. The Node runtime suite evaluates the actual script with a small mocked Bedrock Script API surface, verifies that custom-command mutations are deferred out of the restricted before context (with mock mutators throwing if called too early), and exercises command registration, enchantment application, effect refresh safeguards, Prospector drops and Silk Touch handling, guardian companion ownership/summon/dismiss edge cases, Endersteel upgrade validation, Voidbound full-set/invalid-player event flow, Surefooted's fall-damage-only mitigation, and versioned, checksummed package contents. Python tests also verify project/manifest version consistency, both pack builders, the paired entity/block fixtures, deterministic archives, checksums, and output-path safety.

**Passing CI is not a substitute for in-game testing.** The mock harness cannot prove real Bedrock command registration, item lore persistence, entity behavior, or cross-dimension teleporting. Those still need verification in a disposable Bedrock world.

## Development principles

- Use vanilla equipment as the base for utility enchantments.
- Keep features modular and individually testable.
- Prefer stable Script APIs.
- Avoid undocumented or experimental APIs unless clearly isolated and tested.
- Back up worlds before deployment.
- Never deploy an untested development build to the live world.

## Current target

The Cat Server — Minecraft Bedrock Dedicated Server 1.26.63.1. Pack deployment is on hold until the server is stable and a disposable test world is available.

## License

Released under the MIT License; see [LICENSE](LICENSE).
