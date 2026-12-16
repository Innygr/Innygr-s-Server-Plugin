# Enchantment Plan

These are **server-managed enchantment effects** applied to vanilla items. They are not entries in Bedrock's native enchantment registry. The pack stores hidden lore markers and applies supported effects from the dedicated server.

## Implemented prototypes

| Enchantment | Equipment | Effect | Status |
|---|---|---|---|
| Vitality I–III | Chestplate | Passive regeneration; higher levels increase strength | Implemented |
| Safeguard I–III | Chestplate | Resistance; higher levels increase strength | Implemented; needs in-game balance testing |
| Aquatic I–III | Helmet | Water Breathing and level-scaled Conduit Power | Implemented |
| Springload I–III | Boots | Jump Boost; higher levels increase strength | Implemented; needs in-game balance testing |
| Surefooted I–III | Boots | Reduces fall damage by 25% / 50% / 75% | Implemented; needs in-game balance testing |
| Swift I–III | Boots | Speed; higher levels increase effect strength | Implemented; needs in-game balance testing |
| Haste I–III | Main-hand pickaxe | Haste; higher levels increase effect strength | Implemented; needs in-game balance testing |
| Health Synergy I–III | Chestplate | Short regeneration burst when the wearer defeats a non-player mob | Implemented; needs in-game balance testing |
| Resilience I–III | Chestplate | Reduces incoming damage by 10% / 20% / 30% while at or below half of effective max health | Implemented; needs in-game balance testing |
| Prospector I–III | Pickaxe | Chance for one bonus ore drop | Implemented; needs in-game balance testing |
| Defender I–III | Off-hand shield | Resistance while the vanilla shield is held | Implemented; needs in-game balance testing |
| Water Affinity I–III | Off-hand nautilus shell | Water Breathing and level-scaled Conduit Power | Implemented; needs in-game balance testing |

Multiple Innygr enchantments can coexist on one compatible vanilla item. Reapplying an enchantment replaces only that enchantment's level.

## Endersteel armor progression

Endersteel is intended to be the End's counterpart to Netherite. In the current server-only prototype, it is represented by a hidden marker and visible lore on vanilla diamond armor; it is not yet a distinct item and does not change vanilla armor attributes, durability, or appearance.

Operators upgrade one currently worn diamond armor piece at a time:

```text
/innygr:endersteel head
/innygr:endersteel chest
/innygr:endersteel legs
/innygr:endersteel feet
```

All four pieces are required for **Voidbound**. The pack listens to the cancellable `world.beforeEvents.entityHurt` event, cancels incoming void damage, and schedules the return to the Overworld's default spawn for the next script tick. The effect is disabled immediately when any one of the four Endersteel pieces is removed.

Voidbound is a full-set bonus, not a normal enchantment level. The current implementation intentionally chooses Voidbound over a random teleport proc so the armor has a clear, predictable identity.

## Prototype enchantment command

Operators apply a prototype to the matching item held in the main hand or worn in the relevant armor slot:

```text
/innygr:enchant vitality 1
/innygr:enchant safeguard 2
/innygr:enchant aquatic 1
/innygr:enchant springload 2
/innygr:enchant surefooted 2
/innygr:enchant swift 2
/innygr:enchant haste 2
/innygr:enchant health_synergy 2
/innygr:enchant resilience 2
/innygr:enchant prospector 3
/innygr:enchant defender 1
/innygr:enchant water_affinity 2
```

Vitality, Safeguard, Health Synergy, and Resilience require a chestplate; Aquatic requires a helmet, Springload, Surefooted, and Swift require boots; Haste and Prospector require a pickaxe in the main hand, Defender requires a shield in the off-hand, and Water Affinity requires a nautilus shell in the off-hand.

## Swift and Haste

- **Swift** is applied to boots. Levels I–III apply Speed I–III while those boots are equipped.
- **Haste** is applied to a pickaxe in the main hand. Levels I–III apply Haste I–III while that pickaxe is held.
- Both effects use the same periodic, server-side effect refresh helper as the existing enchantments.
- Their effect refreshes stop when the item is removed or that feature is disabled; any remaining short-duration effect expires naturally.
- These are server-managed effects on vanilla gear, not entries in Bedrock's native enchantment registry.

## Health Synergy

- **Health Synergy** is applied to a chestplate.
- When the wearer is credited with defeating a non-player mob, it grants a short regeneration burst.
- Levels I–III increase the regeneration strength; the initial prototype duration is 2 seconds.
- It does not trigger for player deaths or deaths without a player attacker recorded in the event.
- The feature can be disabled independently with `/innygr:feature health_synergy disable`.

## Resilience

- **Resilience** is applied to a chestplate.
- It activates when the wearer's current health is at or below 50% of the health component's effective maximum.
- Levels I–III reduce incoming damage by 10% / 20% / 30% respectively.
- It modifies only positive, finite incoming damage in the before-hurt event; it does not poll players or add a timed effect.
- It can be disabled independently with `/innygr:feature resilience disable`.
- Resilience is a low-health safeguard, not a substitute for in-game balance testing. Its reduction can combine with other event-based mitigation such as Surefooted.

## Prospector behavior

- Triggers from the server's player-break-block event.
- Applies only to supported vanilla ore blocks broken with a pickaxe carrying the Prospector marker.
- Bonus chance: 5% / 10% / 15% for levels I / II / III.
- Awards one additional item matching the ore's ordinary non-Silk-Touch drop.
- Silk Touch suppresses the bonus; Fortune remains compatible.
- The bonus is spawned by the server at the mined block.

## Approved candidate catalogue

The next candidates come from the agreed design pool drawing inspiration from **Minecraft Dungeons**, **Minecraft Dungeons II**, and **Diary of an 8-Bit Warrior**. This is a design catalogue, not a claim that every effect is already implemented or that every name is a direct source-game enchantment.

- **Defence and survival:** Resilience, Potion Barrier, Deflect, Health Synergy, Stone.
- **Movement and exploration:** Surefooted, Explorer.
- **Utility and defensive effects:** Chilling, Snowball, Stealth, Cool Down, Shadowcloak.
- **Implemented from the approved pool:** Defender, Water Affinity, Vitality, Safeguard, Springload, Surefooted.

## Technical notes

- Vitality, Aquatic, Safeguard, Springload, Defender, and Water Affinity are refreshed once per second per online player.
- Surefooted and Resilience are event-driven: they modify incoming damage in the before-hurt callback, with no polling loop.
- Defender uses the vanilla off-hand shield; Water Affinity uses a vanilla off-hand nautilus shell. Neither replaces vanilla equipment or requires client assets.
- Prospector uses an event callback rather than a repeating block scan.
- Endersteel markers are stored in armor lore and checked on the cancellable before-hurt event; no continuous void scan is used. The damage is cancelled before the cross-dimension teleport is scheduled.
- Effects and bonus drops are applied by the server; no client script or Resource Pack is used.
- Lore markers are the current storage format. A later iteration may move metadata to item dynamic properties after compatibility testing.
- Bedrock does not expose a general-purpose API for registering arbitrary native enchantment types, so the initial system emulates selected effects on vanilla items.
- All prototypes still require testing in a disposable world before live deployment.

## Design rules

- Enchant vanilla equipment only; do not add custom armor or weapons.
- Keep effects modular and individually testable.
- Prefer stable Script APIs and verify event support before implementing event-driven effects.
- Avoid excessive particles, tick-heavy scans, and unnecessary entity iteration.
- Keep levels meaningful and balanced.
