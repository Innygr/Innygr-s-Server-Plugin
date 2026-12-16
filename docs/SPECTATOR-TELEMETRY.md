# IMLCP Spectator Telemetry

## Purpose

The Behavior Pack can emit a bounded, structured snapshot for a future authenticated browser spectator viewer and the MCServerKonsole integration. The feed is disabled by default.

This is a telemetry bridge foundation, not a full spectator client. It describes players and a small loaded-block region around a few players; it does not replicate the entire world, entity animations, block models, lighting, or client rendering.

## Enable and disable

As an operator in-game:

```text
/imlcp:telemetry status
/imlcp:telemetry enable
/imlcp:telemetry disable
```

The setting is stored as a world dynamic property. A server restart does not automatically re-enable telemetry if it was disabled; verify its current status after changing worlds or backups.

When enabled, the server writes one line per second to the BDS log:

```text
IMLCP_TELEMETRY_V1 { ...JSON... }
```

The JSON is a single-line envelope with schema `imlcp.telemetry.v1`.

## Snapshot schema

Top-level fields:

- `schema`: protocol version string.
- `tick`: current server script tick.
- `timestamp`: Unix timestamp in milliseconds.
- `totalPlayers`: total players currently online.
- `playersTruncated`: whether the online player list exceeded the safety cap.
- `players`: up to 32 player snapshots.
- `blockRegions`: small loaded-block snapshots around up to four players.
- `capabilities`: flags describing which data is and is not present.

Each player has:
- `id`: runtime entity identifier (not an XUID and not guaranteed to persist between sessions).
- `name`: the IMLCP display name, or the normal gamertag when no alias is configured.
- `dimension`: Bedrock dimension identifier.
- `position`: world-space X/Y/Z coordinates.
- `rotation`: pitch and yaw in degrees.
- `velocity`: world-space X/Y/Z velocity.

Each block region has:
- `dimension` and `center`.
- `bounds.from` and `bounds.to`.
- `blocks`: non-air block locations and their type identifiers.
- `truncated`: true if the snapshot reached its block count cap.
- `loadedOnly`: always true; unloaded chunks are not exported.
- `error`: present if the region query could not be read.

## Resource limits

- Snapshot interval: once per second.
- Maximum exported players: 32.
- Block regions: first four online players only.
- Block area per region: 9 × 6 × 9 positions centered on the player.
- Non-air blocks per region: at most 320.
- Queries allow unloaded chunks to be omitted rather than forcing the server to load them.
- The telemetry loop does no work while disabled.

These are conservative initial limits. Adjust them only after profiling on a disposable world with multiple clients.

## Privacy and security

The feed contains player display names, runtime entity IDs, location, view direction, velocity, and nearby block coordinates/type identifiers. Treat the BDS log as privileged server data. Keep MCServerKonsole behind its existing bearer-token authentication and reverse proxy. Do not publish raw telemetry to an unauthenticated website or include XUIDs in the feed.

An alias is a presentation name; when no alias is configured, the current gamertag is exported as the display name. It does not anonymize a player from the server owner.

## Current limitations

- This does not yet provide an HTTP or WebSocket endpoint. The next integration step is to parse the prefix from MCServerKonsole's authenticated Bedrock log stream.
- This is not a full block/chunk export; it only captures small loaded regions around up to four players.
- No entity animation, custom geometry, resource-pack texture mapping, lighting, biome, redstone, or block state data is currently serialized.
- Native join/leave notices and vanilla chat are unaffected.
- The chat-send hook is marked pre-release in the Script API and is not used by this stable API build.

## Verification

Run `/imlcp:telemetry enable` in a disposable BDS world, observe the BDS logs for `IMLCP_TELEMETRY_V1`, parse one JSON line, and validate the schema. Move at least two players around and change the nearby blocks to confirm positions and block snapshots update. Then run `/imlcp:telemetry disable` and confirm output stops.

Do not leave telemetry enabled on a public or live server unless the log consumer is authenticated and access is restricted.
