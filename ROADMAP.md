# Roadmap

## Current candidate: v0.2.0.5 (IMLCP branch)

### IMLCP services
- [x] Add persistent overhead display aliases and reset support.
- [x] Add alias-aware player roster.
- [x] Add a main menu, help, and service status commands.
- [x] Add operator identity inspection and plain-text announcements.
- [x] Add per-player random display aliases with distinct generated identities for selected players.
- [x] Add a world-wide evidence catalogue and per-player record unlock/revoke system.
- [x] Add player evidence ledger UI to the main menu and terminal.
- [x] Add operator-defined timed broadcast sequences with run, stop, clear, and delete controls.
- [x] Bound record count, text lengths, sequence steps, delays, and total scheduled runtime.
- [x] Link individual terminal blocks to operator-defined evidence records.
- [x] Automatically grant and open linked records on first terminal interaction, without duplicate unlocks.
- [x] Add operator-only terminal link/unlink commands using a bounded view-direction raycast.
- [ ] Implement safe custom chat alias presentation where supported.
- [ ] Find a supported, reliable approach to suppress vanilla join/leave messages.
- [ ] Replace the command-opened form with a resource-pack UI closer to Java TAB.
- [ ] Add configurable identity rules and per-world settings.
- [ ] Complete the browser spectator data source and live 3D viewport.
- [ ] Integrate with mcserverkonsole v0.3 after inspecting its final API.

### Extensible content
- [x] Add paired Behavior Pack and Resource Pack manifests.
- [x] Add a custom terminal block with per-block dynamic-property storage.
- [x] Add a script-backed terminal interaction panel.
- [x] Add a passive template entity and matching client entity definition.
- [x] Add multi-pack `.mcpack`/`.mcaddon` packaging and per-archive checksums.
- [ ] Author approved custom geometry, textures, and animations in Blockbench.
- [ ] Add production custom entities after their designs and behaviors are specified.
- [ ] Add production custom blocks and items after their visual/functional designs are specified.
- [ ] Add loot, spawn rules, recipes, and localization for approved content.
- [ ] Validate custom content on Windows and iOS clients.

### Verification/deployment
- [ ] Complete disposable-world testing on the target BDS version.
- [ ] Test alias persistence through reconnect and BDS restart.
- [ ] Test the terminal block's individual counter persistence.
- [ ] Test template entity AI and pack distribution on multiple clients.
- [ ] Record multiplayer and performance results.
- [ ] Promote only a verified build; do not install on the live world before backup and review.

## After the IMLCP milestone

Continue the normal gameplay-additions roadmap on the separate `development` branch. Keep IMLCP isolated until the user explicitly chooses whether to merge or cherry-pick work.

## Previous work

The existing `development` branch contains the utility enchantment, Endersteel/Voidbound, and guardian companion prototypes. Those remain separate from this IMLCP milestone.
