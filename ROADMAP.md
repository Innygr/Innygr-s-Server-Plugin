# Roadmap

## Current candidate: v0.1.5.16

- [x] Establish four-part project versioning and version-named commit convention.
- [x] Generate versioned `.mcpack` output with SHA-256 sidecar and repository-wide output-path protection.
- [x] Validate Bedrock manifest version against project version.
- [x] Add CI checksum verification and versioned artifact naming.
- [x] Prepare disposable-world test matrix, dedicated-server setup recipe, and results template.
- [x] Enforce restricted-context write deferral in mocked runtime tests.
- [x] Clean up companion entities after every post-spawn initialization failure and cover those failures in regression tests.
- [x] Require correct Endersteel diamond armor types for Voidbound and test every enchantment level/item pairing.
- [x] Resolve automatic-height world spawn for Voidbound; do not cancel damage without a usable destination.
- [x] Promote a generic paginated online-player roster from the IMLCP prototype into regular development, without ARG aliases or story behavior.
- [x] Add runtime and pack-contract coverage for roster registration, sorting, selection, pagination, and disconnected players.
- [x] Add Surefooted I–III to boots, reducing only fall damage by 25% / 50% / 75% through the before-hurt event.
- [x] Add runtime checks for all three Surefooted levels and non-fall/unmarked-item behavior.
- [x] Handle synchronous `ActionFormData.show` exceptions and asynchronous form rejections without returning a false success result.
- [x] Add runtime cases for roster form failures, world-query errors, empty-roster snapshots, and malformed Surefooted damage values.
- [x] Wait for asynchronous form-rejection callbacks to settle before asserting their user-visible error message.
- [x] Add persistent per-world feature flags for the current enchantments, Endersteel/Voidbound, guardian companions, and roster.
- [x] Add operator settings form and direct feature enable/disable/status commands.
- [x] Add player-accessible world status and command-help commands.
- [x] Gate enchantment application/effects, Prospector, Surefooted, Voidbound, companion summons, and roster access through feature settings.
- [x] Add mocked runtime and pack-contract coverage for default states, persistence, settings-form toggles, and disabled feature behavior.
- [x] Add single-feature reset and a reset-all-to-defaults action to the world settings system.
- [x] Add Swift I–III to boots, applying Speed through the existing server-side effect refresh system.
- [x] Add Haste I–III to main-hand pickaxes, applying Haste through the existing server-side effect refresh system.
- [x] Add Health Synergy I–III to chestplates, triggering a short regeneration burst after a credited non-player mob defeat.
- [x] Add Health Synergy to per-world feature settings and test the kill-credit and disabled-feature cases.
- [x] Add Resilience I–III to chestplates, reducing incoming damage by 10% / 20% / 30% at or below half health.
- [x] Integrate Resilience with per-world feature settings, the enchantment command, and before-hurt regression tests.
- [x] Integrate Swift and Haste with per-world feature toggles and the operator enchantment command.
- [x] Add runtime test coverage for every level, intended equipment slot, and effect strength.
- [x] Add an optional paired World Content Behavior Pack + Resource Pack without changing the server-only enchantment core.
- [x] Add passive `innygr:field_scout` and placeable `innygr:signal_block` fixtures with deterministic `.mcaddon` packaging and checksum tests.
- [x] Add a matching `minecraft:item_visual` to Signal Block and validate its geometry/material contract in the content builder.
- [x] Verify all three World Content artifact checksums and byte-for-byte equality between the nested and standalone `.mcpack` archives.
- [x] Keep WIP soundtrack files in a non-packaged workspace until finalized.
- [ ] Test feature settings persistence after BDS restart and across multiple worlds.
- [ ] Verify per-feature and reset-all behavior in a disposable world.
- [ ] Balance Swift and Haste effects in a disposable multiplayer world.
- [ ] Verify feature toggles and both new enchantments on Windows and iOS clients.

- [ ] Verify form error behavior on Windows and iOS clients in a disposable world.
- [ ] Verify Surefooted balance and event behavior in a disposable world.
- [ ] Verify Resilience thresholds and combined damage reduction in a disposable world.
- [ ] Verify the roster form on Windows and iOS Bedrock clients.
- [ ] Complete disposable-world verification on the target Bedrock runtime.
- [ ] Record multiplayer and basic performance results.
- [ ] Promote only a verified package to a release build.

## Phase 0 — Foundation
- [x] Create the development branch.
- [x] Establish project scope and development priorities.
- [x] Confirm a stable Script API baseline: `@minecraft/server` 2.10.0.
- [x] Select and add the MIT License.
- [x] Add the Behavior Pack manifest and script entry point.
- [x] Keep the pack server-side only: no Resource Pack or client-side scripts.

## Phase 1 — Utility enchantments
- [x] Implement the enchantment marker and effect framework.
- [x] Prototype Vitality (chestplate regeneration).
- [x] Prototype Safeguard (chestplate Resistance).
- [x] Prototype Aquatic (helmet water breathing and swimming utility).
- [x] Prototype Springload (boots Jump Boost).
- [x] Implement Prospector's server-side ore-break bonus.
- [x] Implement Defender for vanilla off-hand shields.
- [x] Implement Water Affinity for vanilla off-hand nautilus shells.
- [ ] Implement the remaining approved candidate enchantments where stable API support exists.
- [x] Add CI regression coverage for marker coexistence, level validation, effect refresh safeguards, and Prospector rules.
- [ ] Test multi-enchantment lore persistence, command registration, effects, and ore drops in a disposable world.
- [x] Add deterministic, versioned `.mcpack` packaging, SHA-256 sidecars, and CI artifact upload.

## Phase 2 — Endersteel
- [x] Add an Endersteel marker to equipped diamond armor pieces.
- [x] Add Voidbound as a full-set bonus that returns players to the Overworld spawn on void damage.
- [x] Add CI regression tests for Endersteel slot mapping and Voidbound event flow.
- [ ] Test armor marker persistence and full-set detection in-game.
- [ ] Verify void-damage event timing and cross-dimension teleport behavior in a disposable world.
- [ ] Design a future custom-item/stat implementation if the project later permits resource and behavior assets.

## Phase 3 — Guardian companions
- [x] Add a player command to summon and dismiss an owner-bound vanilla wolf.
- [x] Use the vanilla tameable component so the companion recognizes its summoner.
- [ ] Test owner persistence, following, and defensive behavior in multiplayer.
- [ ] Evaluate whether a future custom-entity approach is warranted for proactive player-targeting behavior.

## Phase 4 — Off-hand validation
- [x] Add off-hand equipment reads using the stable Script API.
- [ ] Verify shield and nautilus-shell compatibility on Bedrock 1.26.63.1.
- [ ] Confirm Defender does not interfere with vanilla shield blocking.
- [ ] Confirm Water Affinity stops refreshing after removing the shell.
- [ ] Preserve vanilla totem and map behavior.

## Phase 5 — Additional gameplay
- [ ] Add selected rare/legendary enchantments after the utility set is stable.
- [ ] Add configuration and compatibility documentation.

## Phase 6 — Shared integrations

- [x] Add a server-side command-opened player roster using stable `@minecraft/server-ui`.
- [ ] Evaluate an optional Resource Pack UI for a more native Java-inspired player-list experience; keep it separate from the server-only core.
- [ ] Define a read-only website/status bridge through the existing authenticated console service after its v0.3 API contract is inspected.
- [ ] Evaluate a separate voice client/service integration; the Behavior Pack itself cannot capture or stream client microphone audio.
- [ ] Keep ARG story content and identity aliases isolated to IMLCP; promote only independently reviewed shared infrastructure.

## Phase 7 — Optional custom content
- [x] Establish a paired Behavior Pack / Resource Pack layout and manifest dependency.
- [x] Add a passive custom entity fixture and a custom block fixture.
- [x] Add deterministic packaging for the paired `.mcpack` files and combined `.mcaddon`.
- [ ] Replace vanilla pig and stone placeholders with original Blockbench assets.
- [ ] Finalize original soundtrack exports and integrate them into the Resource Pack with sound-definition tests.
- [ ] Verify Signal Block held/inventory rendering on Windows and iOS in a disposable world.
- [ ] Verify entity rendering, block placement, loot, and pack download on Windows and iOS in a disposable world.
- [ ] Add script-backed interactions only after their event/API contracts have dedicated tests.

## Phase 8 — Release
- [ ] Test on a disposable world using [the verification guide](docs/TESTING.md).
- [ ] Test multiplayer behavior and performance.
- [x] Add repeatable `.mcpack` packaging.
- [ ] Promote a disposable-world-verified build to a release-ready `.mcpack`.
- [ ] Deploy to The Cat Server only after a verified backup.
