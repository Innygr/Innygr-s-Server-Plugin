# Changelog

## v0.2.0.0 — IMLCP systems and content scaffolding

### Added
- Add an IMLCP main menu, command reference, system status panel, admin identity inspection, and plain-text operator announcements.
- Add the `imlcp:terminal` custom block with a script-backed interaction component and per-block dynamic-property interaction counter.
- Add an IMLCP terminal UI for player roster, identity, and status panels.
- Add the passive `imlcp:template_mob` development entity with a paired client definition.
- Add a paired Resource Pack for entity rendering, terminal texture mapping, and localization.
- Add a deterministic multi-pack builder for Behavior Pack, Resource Pack, and combined `.mcaddon` output, each with a SHA-256 sidecar.
- Add disposable-world installation and verification instructions for BDS.
- Extend runtime and packaging regression tests for terminal interactions, IMLCP commands, pack dependencies, and archive contents.

### Compatibility notes
- Keep the existing Behavior Pack header UUID unchanged to preserve dynamic-property ownership.
- The terminal texture uses vanilla stone temporarily; the template mob reuses the vanilla pig model/texture. These are scaffolds, not final art or ARG canon.
- The vanilla Bedrock player list, vanilla chat, and built-in join/leave notices still show the authenticated gamertag.
- Native join/leave suppression, native Tab-key replacement, live web spectator streaming, and mcserverkonsole v0.3 integration remain outstanding.

### Validation
- Run JavaScript syntax, mocked runtime, Python contract, JSON, multi-pack packaging, and checksum checks.
- Disposable-world and cross-client verification are still required before deployment.

