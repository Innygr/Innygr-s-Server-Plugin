# IMLCP Integration Plan

**Status:** Initial identity alias and command-opened roster prototypes are implemented on the separate `IMLCP` branch; disposable-world verification remains outstanding.

IMLCP (Intermediate Level Containment Program) is the ARG-oriented branch of the Bedrock server project. This document records the feature requests and technical constraints discussed so far. It deliberately does not add new story canon.

## Goals

- Add ARG-specific server commands and controlled event hooks.
- Support alternate displayed identities without changing a player's authenticated Microsoft/Xbox account.
- Provide configurable handling for join and leave announcements.
- Offer a Bedrock-friendly player list inspired by Java Edition's TAB screen.
- Explore a browser-based 3D spectator view of the live Bedrock world.
- Integrate with `mcserverkonsole` where practical, rather than duplicating its server-console responsibilities.

## Implemented prototype: identity and roster

The current `IMLCP` branch implements:
- `/imlcp:nick <players> <alias>` (operator-only; accepts the selector's one-or-more player results).
- `/imlcp:unnick <player>` (operator-only).
- `/imlcp:identity` (player self-check).
- `/imlcp:roster` (online player list form).
- Per-player dynamic-property storage and automatic overhead-name application after spawn/respawn.

The roster uses the stable `@minecraft/server-ui` ActionFormData API. It is command-opened and is not a native Tab-key replacement. Automated mocked tests are not a substitute for an in-game test; persistence across reconnect/restart and client compatibility remain unverified.

## Identity and nickname system

### Requirements

- Keep the authenticated Bedrock identity (including XUID) as the authoritative internal identity.
- Allow an operator to assign a display alias to a player.
- Support resetting an alias to the normal displayed name.
- Use aliases in IMLCP-controlled UI, custom chat, and custom announcements where supported.
- Do not require changing the player's Microsoft/Xbox gamertag or transferring the Minecraft licence.

### API concept (not implemented)

Potential operator commands:

- `/imlcp identity set <player> <alias>`
- `/imlcp identity reset <player>`
- `/imlcp identity list`

The exact command syntax is provisional.

### Known limitations

- The current prototype stores an alias in a dynamic property on the player entity. Persistence must be confirmed on the target BDS build across disconnects and restarts.
- The current roster is a command-opened form; it is not bound to the Tab key.
- Bedrock's Script API exposes a player name tag that can change the overhead name shown above a character.
- This does not replace the authenticated gamertag everywhere. In particular, the vanilla player list and other native UI may continue to show the real gamertag.
- Custom chat and custom UI can display aliases, but vanilla chat and other client surfaces need separate investigation.
- A custom identity is a presentation alias, not anonymity from the server owner or server-side records.

## Join and leave announcement policy

### Requirements

- Allow configured ARG identities to be excluded from public join/leave announcements while retaining server-side administrative visibility.
- Keep ordinary players' announcements unchanged.
- Prefer explicit XUID-based rules over gamertag-prefix matching. Gamertags can change and prefix matching can unintentionally affect unrelated players.
- If name-pattern matching is ever supported, make it opt-in and document its limitations.

### Feasibility status

The stable Bedrock Script API provides player join/leave events, but a supported, reliable way to cancel the vanilla connection announcement has not yet been established. Do not claim this feature works until it is tested on the target BDS version.

If native announcements cannot be suppressed safely, investigate a custom announcement layer and clearly document what remains visible in vanilla UI/logs. Never discard administrative connection records just to hide a public announcement.

## Java-style TAB-inspired player list

### Goal

Provide a Bedrock-native-feeling custom player list inspired by Java Edition's TAB screen.

### Candidate information

- Online player count.
- Display aliases.
- Team/rank labels where configured.
- Optional player skin/head imagery if it can be obtained reliably.
- Optional ping/latency only if a trustworthy source is available.
- Configurable header and footer.

### Implementation direction

A Script API form can provide a basic functional player list, but it will not look or behave exactly like Java TAB. A more polished, integrated interface likely requires a resource-pack UI component and therefore client-side assets/UI work.

The existing core project is intentionally server-side-only. Keep that core architecture intact initially; treat a resource-pack UI as a separate optional companion pack or a separately reviewed architecture change. Do not promise a true native TAB-key replacement on Bedrock until client support and version compatibility are demonstrated.

## Browser-based 3D spectator view

### Goal

Explore a browser-based spectator view of the actual BDS world, with a movable camera and live player/entity updates. Player movement is a core desired capability; player animations are a stretch goal pending feasibility.

### Candidate architecture

- A server-side bridge exports only the world and entity data it can reliably access.
- A web client renders the received data using a 3D renderer.
- A separate authenticated control/API layer handles spectator camera controls and any permitted administrative actions.
- Integrate with `mcserverkonsole` for authentication, server status, logs, and command workflows where the upcoming version exposes suitable interfaces.

### Constraints and open questions

- BDS does not provide a built-in browser spectator feed.
- A 3D renderer alone is insufficient: it needs block/chunk data, block appearance information, entity state, and ongoing updates.
- Script API access to blocks/entities is constrained by loaded areas and available API surfaces; it is not automatically a complete world export.
- A bridge-based viewport is not the same thing as a real Bedrock client joining as a spectator.
- A true protocol client or proxy would be a much larger and more complex project.
- Real-time player movement should be investigated first. Animation replication is optional until the data source and renderer are proven.
- Do not expose arbitrary shell execution or unauthenticated world-control endpoints.

## ARG command integration

IMLCP should have a typed, permission-checked command registry for ARG operations.

Principles:

- Keep IMLCP commands separate from unrestricted host-shell commands.
- Validate command names and arguments against registered handlers.
- Apply operator/role checks to event-control and administrative commands.
- Log administrative actions for the server owner.
- Keep story content and event names configurable; this document does not establish additional ARG canon.

Example command names for discussion only:

- `/imlcp status`
- `/imlcp help`

No event names, entities, narrative details, or command effects are canonized by these examples.

## mcserverkonsole integration

The existing console project already provides a FastAPI-based dashboard/API for Bedrock command execution, logs, metrics, and authentication. IMLCP should integrate through a narrow authenticated API or shared service boundary once the upcoming `mcserverkonsole` v0.3 interface is available and inspected.

Requirements:

- Reuse the console's existing authentication model where appropriate.
- Do not create a second Docker-control implementation inside IMLCP.
- Do not add arbitrary shell execution.
- Keep ARG commands typed, validated, and permission-checked.
- Confirm the v0.3 routes and auth contract before implementing integration; do not assume an API that has not been inspected.

## Suggested implementation order

1. Inspect the current BDS Script API version and establish a minimal IMLCP command registry.
2. Implement and test alias storage and overhead name-tag presentation while retaining XUID identity.
3. Prototype custom chat and the custom player list; decide whether the optional resource-pack UI is worth maintaining.
4. Test whether native join/leave announcements can be suppressed through a supported mechanism. If not, document the limitation and choose a safe fallback.
5. Inspect `mcserverkonsole` v0.3 and define the authenticated integration contract.
6. Prototype a small live 3D viewport using only data the server bridge can reliably export.
7. Expand world coverage, entity updates, camera controls, and only then investigate player animation replication.

## Safety and operational requirements

- Test on a disposable world before using the live server.
- Back up world data before deployment.
- Preserve the existing server's normal operation and unrelated services.
- Keep administrative records available to the server owner even when public announcements are hidden.
- Clearly distinguish implemented, experimental, and not-yet-feasible capabilities in documentation.
