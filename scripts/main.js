import {
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  EntityComponentTypes,
  EquipmentSlot,
  ItemStack,
  system,
  world,
} from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const PACK_PREFIX = "§0[IE:";
const MAX_LORE_LINES = 20;
const ROMAN_LEVELS = ["", "I", "II", "III"];
const ROSTER_PAGE_SIZE = 20;

const FEATURE_SETTINGS = [
  { id: "vitality", label: "Vitality enchantment", group: "Enchantments" },
  { id: "aquatic", label: "Aquatic enchantment", group: "Enchantments" },
  { id: "prospector", label: "Prospector enchantment", group: "Enchantments" },
  { id: "safeguard", label: "Safeguard enchantment", group: "Enchantments" },
  { id: "springload", label: "Springload enchantment", group: "Enchantments" },
  { id: "surefooted", label: "Surefooted enchantment", group: "Enchantments" },
  { id: "swift", label: "Swift enchantment", group: "Enchantments" },
  { id: "haste", label: "Haste enchantment", group: "Enchantments" },
  { id: "health_synergy", label: "Health Synergy enchantment", group: "Enchantments" },
  { id: "resilience", label: "Resilience enchantment", group: "Enchantments" },
  { id: "defender", label: "Defender enchantment", group: "Enchantments" },
  { id: "water_affinity", label: "Water Affinity enchantment", group: "Enchantments" },
  { id: "endersteel_voidbound", label: "Endersteel / Voidbound", group: "Gameplay" },
  { id: "guardian_companions", label: "Guardian companions", group: "Gameplay" },
  { id: "player_roster", label: "Player roster", group: "Interface" },
];
const FEATURE_SETTINGS_BY_ID = new Map(
  FEATURE_SETTINGS.map((feature) => [feature.id, feature])
);

const ENCHANTMENT_DEFINITIONS = {
  vitality: {
    displayName: "Vitality",
    slot: EquipmentSlot.Chest,
    accepts: (typeId) => typeId.endsWith("_chestplate"),
    slotName: "a chestplate",
    maxLevel: 3,
  },
  aquatic: {
    displayName: "Aquatic",
    slot: EquipmentSlot.Head,
    accepts: (typeId) =>
      typeId.endsWith("_helmet") || typeId === "minecraft:turtle_helmet",
    slotName: "a helmet",
    maxLevel: 3,
  },
  prospector: {
    displayName: "Prospector",
    slot: EquipmentSlot.Mainhand,
    accepts: (typeId) => typeId.endsWith("_pickaxe"),
    slotName: "a pickaxe in your main hand",
    maxLevel: 3,
  },
  safeguard: {
    displayName: "Safeguard",
    slot: EquipmentSlot.Chest,
    accepts: (typeId) => typeId.endsWith("_chestplate"),
    slotName: "a chestplate",
    maxLevel: 3,
  },
  springload: {
    displayName: "Springload",
    slot: EquipmentSlot.Feet,
    accepts: (typeId) => typeId.endsWith("_boots"),
    slotName: "boots",
    maxLevel: 3,
  },
  surefooted: {
    displayName: "Surefooted",
    slot: EquipmentSlot.Feet,
    accepts: (typeId) => typeId.endsWith("_boots"),
    slotName: "boots",
    maxLevel: 3,
  },
  swift: {
    displayName: "Swift",
    slot: EquipmentSlot.Feet,
    accepts: (typeId) => typeId.endsWith("_boots"),
    slotName: "boots",
    maxLevel: 3,
  },
  haste: {
    displayName: "Haste",
    slot: EquipmentSlot.Mainhand,
    accepts: (typeId) => typeId.endsWith("_pickaxe"),
    slotName: "a pickaxe in your main hand",
    maxLevel: 3,
  },
  health_synergy: {
    displayName: "Health Synergy",
    slot: EquipmentSlot.Chest,
    accepts: (typeId) => typeId.endsWith("_chestplate"),
    slotName: "a chestplate",
    maxLevel: 3,
  },
  resilience: {
    displayName: "Resilience",
    slot: EquipmentSlot.Chest,
    accepts: (typeId) => typeId.endsWith("_chestplate"),
    slotName: "a chestplate",
    maxLevel: 3,
  },
  defender: {
    displayName: "Defender",
    slot: EquipmentSlot.Offhand,
    accepts: (typeId) => typeId === "minecraft:shield",
    slotName: "a shield in your off hand",
    maxLevel: 3,
  },
  water_affinity: {
    displayName: "Water Affinity",
    slot: EquipmentSlot.Offhand,
    accepts: (typeId) => typeId === "minecraft:nautilus_shell",
    slotName: "a nautilus shell in your off hand",
    maxLevel: 3,
  },
};

const PROSPECTOR_CHANCES = [0, 0.05, 0.10, 0.15];
const SUREFOOTED_DAMAGE_MULTIPLIERS = [1, 0.75, 0.5, 0.25];
const RESILIENCE_DAMAGE_MULTIPLIERS = [1, 0.9, 0.8, 0.7];
const ENDERSTEEL_PIECES = {
  head: {
    slot: EquipmentSlot.Head,
    typeId: "minecraft:diamond_helmet",
    name: "diamond helmet",
  },
  chest: {
    slot: EquipmentSlot.Chest,
    typeId: "minecraft:diamond_chestplate",
    name: "diamond chestplate",
  },
  legs: {
    slot: EquipmentSlot.Legs,
    typeId: "minecraft:diamond_leggings",
    name: "diamond leggings",
  },
  feet: {
    slot: EquipmentSlot.Feet,
    typeId: "minecraft:diamond_boots",
    name: "diamond boots",
  },
};
const ENDERSTEEL_MARKER = `${PACK_PREFIX}endersteel]`;

const ORE_BONUS_DROPS = {
  "minecraft:coal_ore": "minecraft:coal",
  "minecraft:deepslate_coal_ore": "minecraft:coal",
  "minecraft:iron_ore": "minecraft:raw_iron",
  "minecraft:deepslate_iron_ore": "minecraft:raw_iron",
  "minecraft:copper_ore": "minecraft:raw_copper",
  "minecraft:deepslate_copper_ore": "minecraft:raw_copper",
  "minecraft:gold_ore": "minecraft:raw_gold",
  "minecraft:deepslate_gold_ore": "minecraft:raw_gold",
  "minecraft:redstone_ore": "minecraft:redstone",
  "minecraft:lit_redstone_ore": "minecraft:redstone",
  "minecraft:deepslate_redstone_ore": "minecraft:redstone",
  "minecraft:lit_deepslate_redstone_ore": "minecraft:redstone",
  "minecraft:lapis_ore": "minecraft:lapis_lazuli",
  "minecraft:deepslate_lapis_ore": "minecraft:lapis_lazuli",
  "minecraft:diamond_ore": "minecraft:diamond",
  "minecraft:deepslate_diamond_ore": "minecraft:diamond",
  "minecraft:emerald_ore": "minecraft:emerald",
  "minecraft:deepslate_emerald_ore": "minecraft:emerald",
  "minecraft:nether_quartz_ore": "minecraft:quartz",
  "minecraft:nether_gold_ore": "minecraft:gold_nugget",
};

function commandResult(status, message) {
  return { status, message };
}

// Custom command callbacks run in a restricted "before" context. Queue all
// state-changing work for the next normal script tick.
function queuePlayerAction(player, action) {
  system.run(() => {
    try {
      if (!player.isValid) return;
      const result = action();
      const prefix =
        result.status === CustomCommandStatus.Success ? "§a[Innygr] §r" : "§c[Innygr] §r";
      player.sendMessage(`${prefix}${result.message}`);
    } catch {
      try {
        if (player.isValid) {
          player.sendMessage("§c[Innygr] The server could not complete that request.");
        }
      } catch {
        // The player may have disconnected before the result could be sent.
      }
    }
  });

  return commandResult(
    CustomCommandStatus.Success,
    "Request queued. Check chat for the result."
  );
}


function getDimensionDisplayName(dimensionId) {
  switch (dimensionId) {
    case "overworld":
    case "minecraft:overworld":
      return "Overworld";
    case "nether":
    case "minecraft:nether":
      return "Nether";
    case "the_end":
    case "minecraft:the_end":
      return "The End";
    default:
      return typeof dimensionId === "string" ? dimensionId : "an unknown dimension";
  }
}

function notifyRosterOpenFailure(player) {
  try {
    if (player.isValid) {
      player.sendMessage("§c[Innygr] Could not open the player list. Close any other open form and try again.");
    }
  } catch {
    // The player may have disconnected while the form was open.
  }
}

function openPlayerRoster(player, requestedPage = 0) {
  if (!isFeatureEnabled("player_roster")) return false;
  let onlinePlayers;
  try {
    onlinePlayers = world.getPlayers().slice().sort((left, right) =>
      left.name.localeCompare(right.name, undefined, { sensitivity: "base" })
    );
  } catch {
    return false;
  }

  const pageCount = Math.max(1, Math.ceil(onlinePlayers.length / ROSTER_PAGE_SIZE));
  const page = Math.min(Math.max(0, Number.isInteger(requestedPage) ? requestedPage : 0), pageCount - 1);
  const start = page * ROSTER_PAGE_SIZE;
  const pagePlayers = onlinePlayers.slice(start, start + ROSTER_PAGE_SIZE);
  const hasPrevious = page > 0;
  const hasNext = page < pageCount - 1;

  let form;
  try {
    form = new ActionFormData()
      .title(`Players Online (${onlinePlayers.length})`)
      .body(onlinePlayers.length
        ? `Page ${page + 1}/${pageCount}. Select a player to see their current dimension.`
        : "No players are currently online.");

    for (const onlinePlayer of pagePlayers) form.button(onlinePlayer.name);
    if (hasPrevious) form.button("← Previous page");
    if (hasNext) form.button("Next page →");
  } catch {
    return false;
  }

  let responsePromise;
  try {
    responsePromise = form.show(player);
  } catch {
    // ActionFormData.show can throw before returning its Promise.
    return false;
  }

  responsePromise.then((response) => {
    if (!player.isValid || response.canceled || response.selection === undefined) return;
    if (response.selection < pagePlayers.length) {
      const selectedPlayer = pagePlayers[response.selection];
      if (!selectedPlayer || !selectedPlayer.isValid) {
        player.sendMessage("§b[Innygr] §rThat player is no longer online.");
        return;
      }
      player.sendMessage(
        `§b[Innygr] §r${selectedPlayer.name} is online in ${getDimensionDisplayName(selectedPlayer.dimension?.id)}.`
      );
      return;
    }

    let navigationIndex = pagePlayers.length;
    if (hasPrevious) {
      if (response.selection === navigationIndex) {
        if (!openPlayerRoster(player, page - 1)) notifyRosterOpenFailure(player);
        return;
      }
      navigationIndex += 1;
    }
    if (hasNext && response.selection === navigationIndex) {
      if (!openPlayerRoster(player, page + 1)) notifyRosterOpenFailure(player);
    }
  }).catch(() => notifyRosterOpenFailure(player));

  return true;
}


function getFeaturePropertyId(featureId) {
  return `innygr:feature_${featureId}`;
}

function isFeatureEnabled(featureId) {
  if (!FEATURE_SETTINGS_BY_ID.has(featureId)) return false;
  try {
    const stored = world.getDynamicProperty(getFeaturePropertyId(featureId));
    return stored === undefined ? true : stored === true;
  } catch {
    return true;
  }
}

function setFeatureEnabled(featureId, enabled) {
  if (!FEATURE_SETTINGS_BY_ID.has(featureId)) {
    return commandResult(CustomCommandStatus.Failure, "Unknown feature setting.");
  }
  try {
    world.setDynamicProperty(getFeaturePropertyId(featureId), Boolean(enabled));
  } catch {
    return commandResult(CustomCommandStatus.Failure, "Could not save that world setting.");
  }
  return commandResult(
    CustomCommandStatus.Success,
    `${FEATURE_SETTINGS_BY_ID.get(featureId).label} ${enabled ? "enabled" : "disabled"}.`
  );
}


function resetFeatureSettings() {
  try {
    for (const feature of FEATURE_SETTINGS) {
      world.setDynamicProperty(getFeaturePropertyId(feature.id), undefined);
    }
  } catch {
    return commandResult(CustomCommandStatus.Failure, "Could not reset all world settings.");
  }
  return commandResult(
    CustomCommandStatus.Success,
    "All world feature settings were reset to their default enabled state."
  );
}

function openFeatureSettings(player) {
  const form = new ActionFormData()
    .title("Innygr | World Settings")
    .body("Settings are saved per world. Select an entry to toggle it. New features default to ON.");

  for (const feature of FEATURE_SETTINGS) {
    const state = isFeatureEnabled(feature.id) ? "§a[ON]§r" : "§c[OFF]§r";
    form.button(`${state} ${feature.label}`);
  }
  form.button("↺ Reset all to defaults");
  form.button("Close");

  form.show(player).then((response) => {
    if (!player.isValid || response.canceled || response.selection === undefined) return;
    if (response.selection === FEATURE_SETTINGS.length) {
      const result = resetFeatureSettings();
      player.sendMessage(`§b[Innygr] §r${result.message}`);
      openFeatureSettings(player);
      return;
    }
    if (response.selection > FEATURE_SETTINGS.length) return;
    const selected = FEATURE_SETTINGS[response.selection];
    const result = setFeatureEnabled(selected.id, !isFeatureEnabled(selected.id));
    player.sendMessage(`§b[Innygr] §r${result.message}`);
    openFeatureSettings(player);
  }).catch(() => {
    try {
      if (player.isValid) {
        player.sendMessage("§c[Innygr] Could not open world settings. Close any other form and retry.");
      }
    } catch {
      // Ignore disconnect during form error reporting.
    }
  });
}

function getWorldStatusMessage() {
  const online = world.getPlayers();
  const enabled = FEATURE_SETTINGS.filter((feature) => isFeatureEnabled(feature.id)).length;
  const disabled = FEATURE_SETTINGS
    .filter((feature) => !isFeatureEnabled(feature.id))
    .map((feature) => feature.label);
  return [
    "§b[Innygr] §rWORLD STATUS",
    `Online players: ${online.length}`,
    `Gameplay systems enabled: ${enabled}/${FEATURE_SETTINGS.length}`,
    disabled.length ? `Disabled: ${disabled.join(", ")}` : "Disabled: none",
    "Use /innygr:settings to manage world features.",
  ].join("\\n");
}

function getCommandHelpMessage() {
  return [
    "§b[Innygr] §rCOMMAND REFERENCE",
    "/innygr:roster — show online players",
    "/innygr:companion <summon|dismiss> — manage your guardian wolf",
    "/innygr:enchant <type> <1-3> — apply a prototype enchantment (operator)",
    "/innygr:endersteel <head|chest|legs|feet> — upgrade worn diamond armor (operator)",
    "/innygr:settings — open per-world feature settings (operator)",
    "/innygr:feature <feature> <enable|disable|status> — manage a setting (operator)",
    "/innygr:status — show world feature status",
  ].join("\\n");
}

function getEquippable(player) {
  return player.getComponent(EntityComponentTypes.Equippable);
}

function getMarkerLine(enchantment, level) {
  return `${PACK_PREFIX}${enchantment}:${level}]`;
}

function getLoreEntryText(entry) {
  if (typeof entry === "string") return entry;
  if (entry && typeof entry.text === "string") return entry.text;
  return undefined;
}

function readEnchantmentLevel(item, enchantment) {
  if (!item) return 0;

  try {
    const marker = new RegExp(
      `^\\u00A70\\[IE:${enchantment}:([1-3])\\]$`
    );

    for (const entry of item.getRawLore()) {
      const line = getLoreEntryText(entry);
      if (typeof line !== "string") continue;
      const match = line.match(marker);
      if (match) return Number(match[1]);
    }
  } catch {
    // Invalid or unavailable item lore is treated as no custom enchantment.
  }

  return 0;
}

function applyEnchantment(player, enchantment, level) {
  const definition = ENCHANTMENT_DEFINITIONS[enchantment];
  if (!definition) {
    return commandResult(
      CustomCommandStatus.Failure,
      "Unknown prototype enchantment."
    );
  }

  if (!isFeatureEnabled(enchantment)) {
    return commandResult(
      CustomCommandStatus.Failure,
      `${definition.displayName} is disabled in this world.`
    );
  }

  if (!Number.isInteger(level) || level < 1 || level > definition.maxLevel) {
    return commandResult(
      CustomCommandStatus.Failure,
      `${definition.displayName} supports levels 1-${definition.maxLevel}.`
    );
  }

  const equippable = getEquippable(player);
  if (!equippable) {
    return commandResult(CustomCommandStatus.Failure, "Equipment access is unavailable.");
  }

  const item = equippable.getEquipment(definition.slot);
  if (!item || !definition.accepts(item.typeId)) {
    return commandResult(
      CustomCommandStatus.Failure,
      `Hold ${definition.slotName}, then run this command again.`
    );
  }

  // Replace only this enchantment's marker so compatible vanilla items can
  // carry multiple Innygr enchantments at once.
  const markerPrefix = `${PACK_PREFIX}${enchantment}:`;
  const lore = [];
  for (const entry of item.getRawLore()) {
    const line = getLoreEntryText(entry);
    if (typeof line === "string" && line.startsWith(markerPrefix)) {
      const previousLine = getLoreEntryText(lore[lore.length - 1]);
      if (
        typeof previousLine === "string" &&
        previousLine.startsWith(`§7${definition.displayName} `)
      ) {
        lore.pop();
      }
      continue;
    }
    // Keep non-string RawMessage lore intact instead of flattening or
    // rebuilding the player's existing translated/structured tooltip text.
    lore.push(entry);
  }
  if (lore.length + 2 > MAX_LORE_LINES) {
    return commandResult(
      CustomCommandStatus.Failure,
      "This item's lore is full. Remove a lore line before applying an Innygr enchantment."
    );
  }
  lore.push(`§7${definition.displayName} ${ROMAN_LEVELS[level]}`);
  lore.push(getMarkerLine(enchantment, level));
  item.setLore(lore);
  equippable.setEquipment(definition.slot, item);

  return commandResult(
    CustomCommandStatus.Success,
    `Applied ${definition.displayName} ${ROMAN_LEVELS[level]}.`
  );
}

function hasEndersteel(item) {
  if (!item) return false;
  try {
    return item.getRawLore().some(
      (entry) => getLoreEntryText(entry) === ENDERSTEEL_MARKER
    );
  } catch {
    return false;
  }
}

function applyEndersteel(player, pieceName) {
  if (!isFeatureEnabled("endersteel_voidbound")) {
    return commandResult(CustomCommandStatus.Failure, "Endersteel / Voidbound is disabled in this world.");
  }
  const piece = ENDERSTEEL_PIECES[pieceName];
  if (!piece) {
    return commandResult(CustomCommandStatus.Failure, "Choose head, chest, legs, or feet.");
  }

  const equippable = getEquippable(player);
  if (!equippable) {
    return commandResult(CustomCommandStatus.Failure, "Equipment access is unavailable.");
  }

  const item = equippable.getEquipment(piece.slot);
  if (!item || item.typeId !== piece.typeId) {
    return commandResult(
      CustomCommandStatus.Failure,
      `Wear a ${piece.name} in the matching armor slot first.`
    );
  }

  if (hasEndersteel(item)) {
    return commandResult(CustomCommandStatus.Failure, "That armor piece is already Endersteel.");
  }

  const lore = item.getRawLore();
  if (lore.length + 2 > MAX_LORE_LINES) {
    return commandResult(
      CustomCommandStatus.Failure,
      "This item's lore is full. Remove a lore line before upgrading it to Endersteel."
    );
  }
  lore.push("§7Endersteel");
  lore.push(ENDERSTEEL_MARKER);
  item.setLore(lore);
  equippable.setEquipment(piece.slot, item);

  return commandResult(
    CustomCommandStatus.Success,
    `Upgraded your diamond ${piece.name} to Endersteel.`
  );
}

function hasFullEndersteelSet(equippable) {
  return Object.values(ENDERSTEEL_PIECES).every((piece) => {
    const item = equippable.getEquipment(piece.slot);
    return item?.typeId === piece.typeId && hasEndersteel(item);
  });
}

function getVoidboundDestination() {
  const spawn = world.getDefaultSpawnLocation();
  const overworld = world.getDimension("overworld");
  let y = spawn.y + 1;

  // Bedrock uses 32767 as a sentinel when the default spawn height should be
  // selected from terrain. Never try to teleport to sentinel + 1.
  if (spawn.y === 32767) {
    const surface = overworld.getTopmostBlock({ x: spawn.x, z: spawn.z });
    if (!surface || surface.isLiquid) return undefined;

    y = surface.y + 1;
    const feetBlock = overworld.getBlock({ x: spawn.x, y, z: spawn.z });
    const headBlock = overworld.getBlock({ x: spawn.x, y: y + 1, z: spawn.z });
    if (!feetBlock?.isAir || !headBlock?.isAir) return undefined;
  }

  return {
    dimension: overworld,
    location: { x: spawn.x, y, z: spawn.z },
  };
}


function handleSurefooted(event) {
  try {
    if (!isFeatureEnabled("surefooted")) return;
    if (event.damageSource?.cause !== "fall") return;

    const player = event.hurtEntity;
    if (!player || player.typeId !== "minecraft:player") return;

    const equippable = getEquippable(player);
    if (!equippable) return;

    const boots = equippable.getEquipment(EquipmentSlot.Feet);
    const level = readEnchantmentLevel(boots, "surefooted");
    if (level < 1 || level > 3) return;
    if (typeof event.damage !== "number" || !Number.isFinite(event.damage) || event.damage <= 0) return;

    event.damage = Math.max(0, event.damage * SUREFOOTED_DAMAGE_MULTIPLIERS[level]);
  } catch {
    // If equipment or damage data is unavailable, leave vanilla damage unchanged.
  }
}

function handleResilience(event) {
  try {
    if (!isFeatureEnabled("resilience")) return;

    const player = event.hurtEntity;
    if (!player || player.typeId !== "minecraft:player") return;
    if (typeof event.damage !== "number" || !Number.isFinite(event.damage) || event.damage <= 0) return;

    const equippable = getEquippable(player);
    if (!equippable) return;

    const chest = equippable.getEquipment(EquipmentSlot.Chest);
    const level = readEnchantmentLevel(chest, "resilience");
    if (level < 1 || level > 3) return;

    const health = player.getComponent("minecraft:health");
    if (!health) return;

    const currentHealth = health.currentValue;
    const effectiveMaxHealth = health.effectiveMax;
    if (
      !Number.isFinite(currentHealth) ||
      !Number.isFinite(effectiveMaxHealth) ||
      effectiveMaxHealth <= 0 ||
      currentHealth > effectiveMaxHealth * 0.5
    ) {
      return;
    }

    event.damage = Math.max(0, event.damage * RESILIENCE_DAMAGE_MULTIPLIERS[level]);
  } catch {
    // Missing or invalid health/equipment data leaves incoming damage unchanged.
  }
}

function handleVoidbound(event) {
  try {
    if (!isFeatureEnabled("endersteel_voidbound")) return;
    const player = event.hurtEntity;
    if (!player || player.typeId !== "minecraft:player") return;
    if (event.damageSource?.cause !== "void") return;

    const equippable = getEquippable(player);
    if (!equippable || !hasFullEndersteelSet(equippable)) return;

    // Resolve the destination before cancelling damage. If the automatic
    // world-spawn height cannot be resolved safely, normal void damage applies.
    const destination = getVoidboundDestination();
    if (!destination) return;

    event.cancel = true;
    system.run(() => {
      try {
        if (!player.isValid) return;
        player.teleport(destination.location, {
          dimension: destination.dimension,
          checkForBlocks: true,
          forceProvidedPositionOnDimensionChange: true,
        });
        player.sendMessage("§5[Endersteel] §rVoidbound returned you to the Overworld.");
      } catch {
        // A failed teleport must not interrupt the server tick.
      }
    });
  } catch {
    // Never interrupt normal damage handling if the event cannot be processed.
  }
}

function applyEffectIfNeeded(player, effectId, amplifier) {
  const existing = player.getEffect(effectId);

  // Do not overwrite a stronger effect supplied by another source.
  if (existing && existing.amplifier > amplifier) return;

  // Refresh only when the current effect is about to expire.
  if (
    existing &&
    existing.amplifier === amplifier &&
    existing.duration > 25
  ) {
    return;
  }

  player.addEffect(effectId, 40, {
    amplifier,
    showParticles: false,
  });
}

function updatePlayerEnchantments(player) {
  try {
    const equippable = getEquippable(player);
    if (!equippable) return;

    const chest = equippable.getEquipment(EquipmentSlot.Chest);
    const helmet = equippable.getEquipment(EquipmentSlot.Head);
    const boots = equippable.getEquipment(EquipmentSlot.Feet);
    const offhand = equippable.getEquipment(EquipmentSlot.Offhand);
    const mainhand = equippable.getEquipment(EquipmentSlot.Mainhand);

    const vitalityLevel = isFeatureEnabled("vitality") ? readEnchantmentLevel(chest, "vitality") : 0;
    if (vitalityLevel > 0) {
      applyEffectIfNeeded(player, "regeneration", vitalityLevel - 1);
    }

    const aquaticLevel = isFeatureEnabled("aquatic") ? readEnchantmentLevel(helmet, "aquatic") : 0;
    if (aquaticLevel > 0) {
      applyEffectIfNeeded(player, "water_breathing", 0);
      applyEffectIfNeeded(player, "conduit_power", aquaticLevel - 1);
    }

    const safeguardLevel = isFeatureEnabled("safeguard") ? readEnchantmentLevel(chest, "safeguard") : 0;
    if (safeguardLevel > 0) {
      applyEffectIfNeeded(player, "resistance", safeguardLevel - 1);
    }

    const springloadLevel = isFeatureEnabled("springload") ? readEnchantmentLevel(boots, "springload") : 0;
    if (springloadLevel > 0) {
      applyEffectIfNeeded(player, "jump_boost", springloadLevel - 1);
    }

    const swiftLevel = isFeatureEnabled("swift") ? readEnchantmentLevel(boots, "swift") : 0;
    if (swiftLevel > 0) {
      applyEffectIfNeeded(player, "speed", swiftLevel - 1);
    }

    const hasteLevel = isFeatureEnabled("haste") ? readEnchantmentLevel(mainhand, "haste") : 0;
    if (hasteLevel > 0) {
      applyEffectIfNeeded(player, "haste", hasteLevel - 1);
    }

    const defenderLevel = isFeatureEnabled("defender") ? readEnchantmentLevel(offhand, "defender") : 0;
    if (defenderLevel > 0) {
      applyEffectIfNeeded(player, "resistance", defenderLevel - 1);
    }

    const waterAffinityLevel = isFeatureEnabled("water_affinity") ? readEnchantmentLevel(offhand, "water_affinity") : 0;
    if (waterAffinityLevel > 0) {
      applyEffectIfNeeded(player, "conduit_power", waterAffinityLevel - 1);
    }
  } catch {
    // Players can change dimensions, disconnect, or have invalid entities
    // between scheduled ticks. The next interval safely tries again.
  }
}

function handleHealthSynergy(event) {
  try {
    if (!isFeatureEnabled("health_synergy")) return;
    const deadEntity = event.deadEntity;
    const player = event.damageSource?.damagingEntity;
    if (!deadEntity || deadEntity.typeId === "minecraft:player") return;
    if (!player || player.typeId !== "minecraft:player" || !player.isValid) return;

    const equippable = getEquippable(player);
    if (!equippable) return;
    const chest = equippable.getEquipment(EquipmentSlot.Chest);
    const level = readEnchantmentLevel(chest, "health_synergy");
    if (level < 1) return;

    // A credited non-player defeat grants a short regeneration burst.
    // The shared helper preserves any stronger regeneration already active.
    applyEffectIfNeeded(player, "regeneration", level - 1);
  } catch {
    // A kill reward must never interrupt entity-death handling.
  }
}

function handleProspectorBlockBreak(event) {
  try {
    if (!isFeatureEnabled("prospector")) return;
    const tool = event.itemStackBeforeBreak;
    if (!tool || !tool.typeId.endsWith("_pickaxe")) return;

    const level = readEnchantmentLevel(tool, "prospector");
    if (level < 1) return;

    const blockId = event.brokenBlockPermutation.type.id;
    const bonusDropId = ORE_BONUS_DROPS[blockId];
    if (!bonusDropId) return;

    // Silk Touch keeps its normal block drop and does not receive a bonus.
    const enchantable = tool.getComponent("minecraft:enchantable");
    if (enchantable?.hasEnchantment("silk_touch")) return;

    if (Math.random() >= PROSPECTOR_CHANCES[level]) return;

    const location = event.block.location;
    event.dimension.spawnItem(
      new ItemStack(bonusDropId, 1),
      {
        x: location.x + 0.5,
        y: location.y + 0.5,
        z: location.z + 0.5,
      }
    );
  } catch {
    // A failed bonus must never interrupt normal block breaking.
  }
}

system.beforeEvents.startup.subscribe((event) => {
  const registry = event.customCommandRegistry;


  registry.registerCommand(
    {
      name: "innygr:settings",
      description: "Open per-world Innygr feature settings.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(player, () => {
        openFeatureSettings(player);
        return commandResult(CustomCommandStatus.Success, "Opening world settings.");
      });
    }
  );

  registry.registerEnum("innygr:feature_id", [
    "vitality", "aquatic", "prospector", "safeguard", "springload",
    "surefooted", "swift", "haste", "health_synergy", "resilience", "defender", "water_affinity", "endersteel_voidbound",
    "guardian_companions", "player_roster",
  ]);
  registry.registerEnum("innygr:feature_action", ["enable", "disable", "status", "reset"]);

  registry.registerCommand(
    {
      name: "innygr:feature",
      description: "Enable, disable, or inspect a world feature.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.Enum, name: "innygr:feature_id" },
        { type: CustomCommandParamType.Enum, name: "innygr:feature_action" },
      ],
    },
    (origin, args) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(player, () => {
        const [featureId, action] = args;
        if (action === "reset") {
          const feature = FEATURE_SETTINGS_BY_ID.get(featureId);
          if (!feature) return commandResult(CustomCommandStatus.Failure, "Unknown feature setting.");
          try {
            world.setDynamicProperty(getFeaturePropertyId(featureId), undefined);
          } catch {
            return commandResult(CustomCommandStatus.Failure, "Could not reset that world setting.");
          }
          return commandResult(
            CustomCommandStatus.Success,
            `${feature.label} reset to its default enabled state.`
          );
        }
        if (action === "status") {
          const feature = FEATURE_SETTINGS_BY_ID.get(featureId);
          if (!feature) return commandResult(CustomCommandStatus.Failure, "Unknown feature setting.");
          return commandResult(
            CustomCommandStatus.Success,
            `${feature.label}: ${isFeatureEnabled(featureId) ? "enabled" : "disabled"}.`
          );
        }
        return setFeatureEnabled(featureId, action === "enable");
      });
    }
  );

  registry.registerCommand(
    {
      name: "innygr:status",
      description: "Show current Innygr world status.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        player.sendMessage(getWorldStatusMessage());
        return commandResult(CustomCommandStatus.Success, "World status displayed.");
      });
    }
  );

  registry.registerCommand(
    {
      name: "innygr:help",
      description: "Show the Innygr command reference.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        player.sendMessage(getCommandHelpMessage());
        return commandResult(CustomCommandStatus.Success, "Command reference displayed.");
      });
    }
  );

  registry.registerEnum("innygr:companion_action", ["summon", "dismiss"]);

  registry.registerCommand(
    {
      name: "innygr:companion",
      description: "Summon or dismiss your personal guardian companion.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
      mandatoryParameters: [
        {
          type: CustomCommandParamType.Enum,
          name: "innygr:companion_action",
        },
      ],
    },
    (origin, args) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(
          CustomCommandStatus.Failure,
          "Run this command in-game as a player."
        );
      }

      return queuePlayerAction(player, () => {
        if (args[0] === "summon" && !isFeatureEnabled("guardian_companions")) {
          return commandResult(CustomCommandStatus.Failure, "Guardian companions are disabled in this world.");
        }
        const ownedWolves = player.dimension
          .getEntities({ type: "minecraft:wolf" })
          .filter((entity) => {
            try {
              const tameable = entity.getComponent(EntityComponentTypes.Tameable);
              return tameable?.tamedToPlayerId === player.id;
            } catch {
              return false;
            }
          });

        if (args[0] === "dismiss") {
          for (const wolf of ownedWolves) {
            try {
              wolf.remove();
            } catch {
              // Continue dismissing any remaining owned companions.
            }
          }
          return commandResult(
            CustomCommandStatus.Success,
            ownedWolves.length
              ? "Your guardian companion has been dismissed."
              : "You do not have a guardian companion in this dimension."
          );
        }

        if (ownedWolves.length > 0) {
          return commandResult(
            CustomCommandStatus.Failure,
            "You already have a guardian companion in this dimension. Dismiss it first."
          );
        }

        let wolf;
        try {
          const location = player.location;
          wolf = player.dimension.spawnEntity("minecraft:wolf", {
            x: location.x + 1.5,
            y: location.y,
            z: location.z,
          });
          const tameable = wolf.getComponent(EntityComponentTypes.Tameable);
          if (!tameable?.tame(player)) {
            try {
              wolf.remove();
            } catch {
              // Best effort cleanup if the spawned entity is already invalid.
            }
            return commandResult(
              CustomCommandStatus.Failure,
              "The guardian companion could not be bound to you."
            );
          }
          wolf.nameTag = `${player.name}'s Guardian`;
          return commandResult(
            CustomCommandStatus.Success,
            "Your guardian companion has been summoned. It recognizes you as its owner and can defend you when threatened."
          );
        } catch {
          // Once spawnEntity succeeds, every later failure must attempt cleanup
          // so a partially initialized, untamed wolf is not left behind.
          try {
            wolf?.remove();
          } catch {
            // Ignore cleanup errors while reporting the summon failure.
          }
          return commandResult(
            CustomCommandStatus.Failure,
            "Could not summon a guardian companion here."
          );
        }
      });
    }
  );

  registry.registerCommand(
    {
      name: "innygr:roster",
      description: "Open a paginated list of online players.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        const opened = openPlayerRoster(player);
        return opened
          ? commandResult(CustomCommandStatus.Success, "Opening the online player list.")
          : commandResult(CustomCommandStatus.Failure, "Could not open the player list. Close any other open form and try again.");
      });
    }
  );

  registry.registerEnum("innygr:endersteel_piece", ["head", "chest", "legs", "feet"]);

  registry.registerCommand(
    {
      name: "innygr:endersteel",
      description: "Upgrade one equipped diamond armor piece to Endersteel.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        {
          type: CustomCommandParamType.Enum,
          name: "innygr:endersteel_piece",
        },
      ],
    },
    (origin, args) => {
      const source = origin.sourceEntity;
      if (!source || source.typeId !== "minecraft:player") {
        return commandResult(
          CustomCommandStatus.Failure,
          "Run this command in-game as a player."
        );
      }
      return queuePlayerAction(source, () => applyEndersteel(source, args[0]));
    }
  );

  registry.registerEnum("innygr:enchantment", [
    "vitality",
    "aquatic",
    "prospector",
    "safeguard",
    "springload",
    "surefooted",
    "swift",
    "haste",
    "health_synergy",
    "resilience",
    "defender",
    "water_affinity",
  ]);

  registry.registerCommand(
    {
      name: "innygr:enchant",
      description: "Apply a prototype Innygr enchantment to equipped gear.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        {
          type: CustomCommandParamType.Enum,
          name: "innygr:enchantment",
        },
        {
          type: CustomCommandParamType.Integer,
          name: "level",
        },
      ],
    },
    (origin, args) => {
      const source = origin.sourceEntity;
      if (!source || source.typeId !== "minecraft:player") {
        return commandResult(
          CustomCommandStatus.Failure,
          "Run this command as a player while holding the target item."
        );
      }

      return queuePlayerAction(source, () => applyEnchantment(source, args[0], args[1]));
    }
  );
});

world.afterEvents.playerBreakBlock.subscribe(handleProspectorBlockBreak);
world.afterEvents.entityDie.subscribe(handleHealthSynergy);
world.beforeEvents.entityHurt.subscribe((event) => {
  handleSurefooted(event);
  handleResilience(event);
  handleVoidbound(event);
});

// One check per second per online player. No client-side scripts or assets.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    updatePlayerEnchantments(player);
  }
}, 20);
