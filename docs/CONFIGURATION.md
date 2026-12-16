# Per-world configuration

Current features can be enabled or disabled independently in each Bedrock world. The settings are stored as world dynamic properties by the Behavior Pack; they are not global to the BDS process.

## Operator commands

Open the interactive settings screen:

```text
/innygr:settings
```

Change one setting directly:

```text
/innygr:feature prospector disable
/innygr:feature prospector status
/innygr:feature prospector enable
/innygr:feature prospector reset
```

The `/innygr:settings` and `/innygr:feature` commands require operator permissions. The settings menu also includes **Reset all to defaults**.

Players can view the current state with:

```text
/innygr:status
/innygr:help
```

## Feature identifiers

| Identifier | What it controls |
| --- | --- |
| `vitality` | Vitality application and regeneration refresh |
| `aquatic` | Aquatic water-breathing and conduit-power refresh |
| `prospector` | Bonus ore drops |
| `safeguard` | Safeguard resistance refresh |
| `springload` | Springload jump-boost refresh |
| `surefooted` | Surefooted fall-damage reduction |
| `swift` | Swift boots Speed effect |
| `haste` | Haste pickaxe Haste effect |
| `health_synergy` | Health Synergy regeneration after a credited mob defeat |
| `resilience` | Resilience low-health damage reduction |
| `defender` | Defender shield resistance refresh |
| `water_affinity` | Water Affinity conduit-power refresh |
| `endersteel_voidbound` | Voidbound full-set return effect |
| `guardian_companions` | New guardian companion summons |
| `player_roster` | Player roster access |

All settings default to enabled when the world has no stored value. A per-feature `reset` or the settings menu's Reset all to defaults action removes the stored value so the default applies again. Existing worlds therefore retain their current behavior after updating the pack.

## Behavior when disabling

- Disabling an enchantment prevents new applications and stops refreshing its associated effect. Any effect already applied is allowed to expire naturally.
- Disabling Prospector prevents subsequent bonus drops but does not affect normal ore drops.
- Disabling Surefooted restores vanilla fall damage.
- Disabling Endersteel/Voidbound leaves marked armor intact but suspends the Voidbound return effect.
- Disabling guardian companions blocks new summons. The dismiss action remains available so players can remove existing companions.
- Disabling the player roster makes `/innygr:roster` return an unavailable message.

## Scope and persistence

Settings are stored under namespaced world dynamic properties. Different worlds using the same pack keep independent setting values. The settings are retained with the world save, but should still be verified across a BDS restart before using them on a live world.

This configuration screen controls the current feature set only. It is not a general-purpose script console, command evaluator, or arbitrary module loader.
