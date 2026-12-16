# Custom Content Pipeline

This guide defines the reusable structure for custom entities and blocks in the IMLCP branch. The template entity is a developer test fixture, not an ARG character or established lore.

## Pack layout

- The Behavior Pack owns commands, server-side logic, block definitions, entity behavior, loot tables, and per-instance dynamic data.
- The Resource Pack owns client entity definitions, textures, geometry, animation assets, terrain texture mappings, and localization.
- The Behavior Pack manifest depends on the paired Resource Pack UUID. Keep those UUIDs and their version arrays synchronized.
- Keep the existing Behavior Pack header UUID unchanged. It scopes the pack's persistent dynamic properties.

## Custom entity template

The first working fixture is `imlcp:template_mob`:

- Behavior definition: `entities/template_mob.json`
- Client appearance: `resource_pack/entity/template_mob.entity.json`
- It deliberately reuses the vanilla pig geometry and texture while the custom Blockbench model and texture are not ready.
- Its AI is passive: it wanders and looks around; it has no attack target or combat behavior.
- Spawn it with the operator command `/imlcp:spawn_template`.

When designing a real creature, duplicate the fixture and replace the identifier, components, client entity, geometry, texture, animations, and localization together. Keep the identifier identical in both packs. Use namespaced lowercase identifiers such as `imlcp:my_entity`.

## Custom block template

The first block fixture is `imlcp:terminal`:

- Behavior definition: `blocks/imlcp_terminal.json`
- Resource texture mapping: `resource_pack/textures/terrain_texture.json`
- Loot table: `loot_tables/blocks/imlcp_terminal.json`
- Script component: `imlcp:terminal_interaction`
- Per-block interaction counter: `minecraft:block_entity` dynamic properties.

The terminal currently uses the vanilla stone texture as a temporary placeholder. Replace the mapping with a project texture when an approved texture is ready. Each placed terminal stores its own interaction count.

## Adding future mobs and blocks

1. Give the content a stable namespaced identifier.
2. Add its server-side JSON under the Behavior Pack.
3. Add matching client-side definitions and assets under the Resource Pack when the content needs a custom appearance.
4. Register any script custom components during the startup event.
5. Add localization strings.
6. Add automated JSON/manifest/packaging checks.
7. Test the new content on a disposable world before enabling it on the live server.

Custom entity types require both a Behavior Pack definition and a matching Resource Pack client entity definition. A custom block can use a block entity for per-instance dynamic properties, and script-backed block custom components can respond to interactions.

## Compatibility baseline

The current target is BDS 1.26.63.1 with `@minecraft/server` 2.10.0 and `@minecraft/server-ui` 2.0.0. The block definition uses format version 1.26.60. Do not upgrade the API or block format versions without testing the actual target server and clients.
