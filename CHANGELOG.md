# Changelog

## v0.1.5.16 — World Content packaging integrity and music staging

### Improved
- Verify SHA-256 sidecars for the standalone Behavior Pack, standalone Resource Pack, and combined `.mcaddon` in the packaging regression suite.
- Verify that the `.mcaddon` contains byte-for-byte copies of the standalone `.mcpack` archives.
- Keep unfinished soundtrack files in `content_pack/music_wip/`, outside the pack-builder input roots, so WIP music cannot enter published artifacts accidentally.
- Document the future soundtrack integration boundary without adding unfinished audio.

### Validation
- Full CI validates deterministic archives, all three sidecars, nested archive equality, and WIP audio exclusion.
## v0.1.5.15 — Signal Block item visual

### Improved
- Add the stable `minecraft:item_visual` component so Signal Block uses its full-block geometry and matching stone-placeholder material when held or represented in inventory.
- Validate the item visual geometry, texture alias, and opaque render method in both the content-pack builder and regression tests.
- Update the content-pack smoke-test guide and version references.

### Validation
- Full CI validates both independent pack builds, their checksums, and the Signal Block item-visual contract.
- Actual held/inventory rendering still requires disposable-world testing on Windows and iOS.

## v0.1.5.14 — optional World Content add-on

### Added
- Add a separate paired World Content Behavior Pack and Resource Pack so custom mobs and blocks do not change the server-only enchantment core.
- Add passive `innygr:field_scout` and placeable `innygr:signal_block` development fixtures.
- Add deterministic `.mcpack` / `.mcaddon` packaging, paired-manifest validation, and SHA-256 sidecars.
- Add regression tests for entity pairing, block texture alias/loot, archive contents, and output-path safety.
- Document the disposable-world smoke test and how to replace placeholder assets.

### Validation
- Automated pack tests validate JSON, manifest dependency UUID/version, fixture identifiers, deterministic archives, and checksums.
- The mob and block still require in-game verification on Windows and iOS; placeholders intentionally reuse vanilla visuals.

## v0.1.5.13 — Resilience enchantment

### Added
- Add Resilience I–III to chestplates, reducing incoming damage by 10% / 20% / 30% while current health is at or below half of effective maximum health.
- Integrate Resilience into the operator enchantment command and per-world feature settings.
- Add event-driven runtime tests for all levels, the half-health threshold, disabled worlds, missing markers, and compatible equipment.
- Update the enchantment, configuration, README, roadmap, and disposable-world testing documentation.

### Validation
- Full GitHub Actions validation is required for this candidate.
- Damage balance and interaction with other mitigation require disposable-world testing.

## v0.1.5.12 — settings test alignment

### Fixed
- Correct the reset-all settings test to check button index 14, after the 14 feature entries.
- Align the Health Synergy pack-contract test with its actual enchantment definition and command enum registration.
- Keep the menu regression test aligned with the current form order; no runtime gameplay behavior changes.

### Validation
- Full GitHub Actions validation is required for this candidate.

## v0.1.5.11 — Health Synergy enchantment

### Added
- Add Health Synergy I–III to chestplates; a credited non-player mob defeat grants a short, level-scaled regeneration burst.
- Add a per-world Health Synergy feature toggle.
- Add runtime tests for level strength, mob-death credit, player-death exclusion, and disabled-world behavior.
- Update the enchantment, configuration, disposable-world testing, README, and roadmap documentation.

### Validation
- Full GitHub Actions validation is required for this candidate.
- Mob-kill credit and balance need disposable-world multiplayer testing.

## v0.1.5.10 — configuration reset controls

### Added
- Add `reset` to `/innygr:feature` so an operator can restore an individual setting to its default.
- Add a Reset all to defaults button to the `/innygr:settings` form.
- Add runtime coverage for individual feature reset and resetting all current feature flags.
- Document settings reset behavior and include Swift/Haste in the per-world feature list.

### Validation
- Full GitHub Actions validation is required for this candidate.
- World-property persistence still requires disposable-world restart testing.

## v0.1.5.9 — Swift and Haste enchantments

### Added
- Add Swift I–III for boots, applying Speed with level-scaled effect strength.
- Add Haste I–III for main-hand pickaxes, applying Haste with level-scaled effect strength.
- Add both enchantments to the operator `/innygr:enchant` enum and their own per-world feature toggles.
- Add runtime test cases for all three levels, intended equipment slots, and effect strengths.
- Update the enchantment guide, disposable-world test matrix, README, and roadmap.

### Validation
- Full GitHub Actions validation is required before treating this candidate as usable.
- In-game balance and Windows/iOS compatibility remain unverified.

## v0.1.5.8 — per-world feature settings

### Added
- Add per-world dynamic-property feature flags for all current utility enchantments, Endersteel/Voidbound, guardian companions, and the player roster.
- Add operator-only `/innygr:settings` form for toggling world features.
- Add operator-only `/innygr:feature <feature> <enable|disable|status>` for direct feature management.
- Add player-accessible `/innygr:status` and `/innygr:help` commands.
- Gate enchantment application and effect refresh, Prospector drops, Surefooted fall mitigation, Voidbound, guardian companion summons, and player roster access with their world setting.
- Keep features enabled by default for existing worlds; stored settings remain per-world.
- Add runtime and static regression tests for feature defaults, toggles, settings form, and disabled feature behavior.

### Behavior notes
- Disabling an enchantment stops new applications and future refreshes; an already active short-duration effect expires naturally.
- Disabling guardian companions prevents new summons but still allows dismissing existing companions.
- Settings are independent between worlds and do not require an additional Resource Pack or client assets.

### Validation
- CI validates syntax, runtime mocks, pack contracts, deterministic package output, and SHA-256 checksums.
- Confirm settings persistence after a BDS restart and test form compatibility in a disposable world.

## v0.1.5.7 — testing candidate

### Validation improvements
- Make the asynchronous roster-rejection test wait for the promise chain to settle before checking the user-visible error.
- Retain distinct coverage for synchronous `show()` exceptions and asynchronously rejected form requests.

### Validation
- The candidate must pass the complete GitHub Actions suite before its artifact is considered usable.
- Actual Bedrock form behavior still requires Windows/iOS disposable-world testing.

## v0.1.5.6 — testing candidate

### Improved
- Handle `ActionFormData.show()` failures whether the method throws synchronously or its returned Promise rejects.
- Return an accurate failure result when the online-player query, form construction, or initial form submission fails; no false "Opening" success message is sent.
- Handle failures when the user navigates between roster pages.
- Expand runtime coverage for synchronous and asynchronous form failures, world-query failure, and empty-roster snapshots.
- Add Surefooted edge tests for zero, negative, non-finite, and non-numeric damage values.

### Validation
- CI validates JavaScript syntax, mocked runtime behavior, pack contracts, deterministic package creation, and SHA-256 verification.
- Client behavior still needs a disposable-world check.

### Not included
- No live-server deployment or IMLCP branch changes.

## v0.1.5.5 — testing candidate

### Added
- Add Surefooted I–III to compatible boots through `/innygr:enchant surefooted <1-3>`.
- Reduce only fall damage by 25%, 50%, or 75% depending on Surefooted level; all other damage causes remain unchanged.
- Use the stable before-hurt event, avoiding per-tick polling and client assets.
- Add runtime coverage for all three reduction levels, unmarked boots, and non-fall damage.
- Extend the enchantment guide and disposable-world test matrix.

### Validation
- CI validates syntax, mocked Script API behavior, pack contracts, deterministic packaging, and SHA-256 checksums.
- Actual fall-damage balance and target-runtime behavior remain subject to disposable-world testing.

### Not included
- No custom items, Resource Pack, live-world deployment, or IMLCP branch changes.

## v0.1.5.4 — testing candidate

### Added
- Promote the reusable online-player roster concept into the regular plugin as `/innygr:roster`.
- Add a paginated player list with case-insensitive sorting, online-player count, and selected-player dimension details.
- Keep the roster player-accessible and independent of IMLCP aliases, story labels, and ARG commands.
- Add stable `@minecraft/server-ui` 2.0.0 for the command-opened roster form.
- Add mocked runtime coverage for roster permissions, sorting, selection, pagination, cancellation, and players who disconnect while the form is open.
- Document future website, TAB-style UI, and voice integration boundaries.

### Validation
- CI validates JavaScript syntax, mocked Script API behavior, manifest and package contracts, deterministic pack construction, and SHA-256 checksums.
- Windows/iOS form compatibility and all gameplay behavior still require disposable-world testing.

### Not included
- No native Tab-key replacement, public website endpoint, microphone/audio transport, Resource Pack UI, or live-server deployment.
- No IMLCP branch changes.

## v0.1.5.3 — testing candidate

### Added
- Restrict package-builder output inside the repository to `dist/` and atomically replace the SHA-256 sidecar.
- Add a regression test proving a mistyped output path cannot overwrite README or other repository source files.
- Deferred equipment and companion command mutations through `system.run`, as required by Minecraft's restricted custom-command callback context.
- Runtime tests enforce restricted-context write bans for item lore, equipment, and companion entities.
- Lore updates use `ItemStack.getRawLore()` to preserve structured `RawMessage` entries, and refuse to exceed Minecraft's 20-line lore limit for enchantments and Endersteel.
- Runtime coverage verifies RawMessage marker reads, queued companion duplicate prevention, and cleanup after tameable-component, taming, or name-tag failures.
- Disposable BDS instructions now specify Creative mode, cheats/content logging, and non-default IPv4/IPv6 ports to avoid the usual server ports.
- A documentation regression test keeps the disposable setup world-scoped and separated from the live server volume.
- Voidbound resolves Bedrock's automatic world-spawn height using the Overworld's topmost block, preserves the provided destination across dimension changes, and fails open when no usable surface is available.
- Corrected Entity.isValid handling to use the stable boolean property; the runtime harness now models the official API shape.
- Regression tests cover automatic spawn height, missing terrain, and liquid spawn surfaces.
- Runtime tests verifying command state changes occur on the scheduled tick and report their eventual result in chat.
- Four-part project version file and versioned package names.
- Bedrock manifest version synchronization with the first three project-version components.
- SHA-256 sidecar generation and verification in CI.
- A disposable-world test-results template, explicit candidate test matrix, and per-world Bedrock Dedicated Server setup recipe.
- One consolidated version-named commit per development increment.

### Validation
- CI runs JavaScript syntax checks, 30 mocked runtime cases, Python regression tests, versioned package construction, and checksum verification.
- In-game testing, Bedrock server compatibility, multiplayer behavior, and performance remain unverified.

### Not included
- No live-world installation, server deployment, or restart.

### Existing prototype features
- Runtime regressions for enchantment reapplication, shared-effect priority, refresh timing, and natural effect expiry after gear removal.
- Prospector threshold tests for all three levels, plus deepslate and Nether ore mapping coverage.
- Package-builder protection and regression tests preventing output paths from overwriting source files.
- Deterministic `.mcpack` packaging containing only the manifest and server script.
- GitHub Actions artifact upload for the built pack (14-day retention).
- Disposable-world testing guide covering commands, enchantments, Endersteel, companions, and the deployment gate.
- Regression tests for archive contents and reproducible package output.
- Initial server-only Behavior Pack manifest using stable `@minecraft/server` 2.10.0.
- Operator command `/innygr:enchant` for applying utility prototypes to compatible vanilla equipment.
- Vitality I–III chestplate regeneration prototype.
- Safeguard I–III chestplate Resistance prototype.
- Aquatic I–III helmet Water Breathing and Conduit Power prototype.
- Springload I–III boots Jump Boost prototype.
- Defender I–III off-hand shield Resistance prototype.
- Water Affinity I–III off-hand nautilus shell Conduit Power prototype.
- Multiple custom enchantments can coexist on a single compatible vanilla item.
- Prospector I–III pickaxe prototype with a server-side chance for one bonus ore drop.
- Silk Touch compatibility check for Prospector.
- One-second server-side effect refresh loop and event-driven mining bonus handling.
- `/innygr:companion summon` and `/innygr:companion dismiss` for one owner-bound vanilla wolf per dimension.
- Guardian companions use vanilla taming, following, and owner-defence behavior.
- Endersteel upgrade markers for each piece of equipped vanilla diamond armor.
- Voidbound full-set bonus: void damage returns a fully equipped player to the Overworld's default spawn.
- Operator command `/innygr:endersteel <head|chest|legs|feet>` to upgrade the matching worn armor piece.
- Endersteel documentation and roadmap tracking.
- Static regression tests for manifest structure, server-only packaging, enchantment behavior, Endersteel, and companion ownership rules.
- Mocked runtime coverage for Endersteel upgrade validation and Voidbound full-set and invalid-player handling.

### Notes
- Endersteel currently uses marked diamond armor and does not change vanilla armor stats, durability, or appearance.
- No Resource Pack, client-side scripts, custom textures, or client downloads are included.
- Removing enchanted gear stops effect refresh; any remaining short-duration effect expires naturally rather than being forcibly cleared.
- Prototype behavior has not yet been tested in a disposable world or on The Cat Server.
- Voidbound and all other prototypes require testing in a disposable world before live deployment.
- No live server deployment or restart was performed.
