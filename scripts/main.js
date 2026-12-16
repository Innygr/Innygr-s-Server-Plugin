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
import { BlockVolume } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const PACK_PREFIX = "§0[IE:";
const MAX_LORE_LINES = 20;
const IMLCP_ALIAS_PROPERTY = "imlcp:display_alias";
const IMLCP_MAX_ALIAS_LENGTH = 32;
const IMLCP_MAX_ROSTER_ENTRIES = 100;
const IMLCP_TELEMETRY_ENABLED_PROPERTY = "imlcp:telemetry_enabled";
const IMLCP_TELEMETRY_PREFIX = "IMLCP_TELEMETRY_V1 ";
const IMLCP_TELEMETRY_MAX_PLAYERS = 32;
const IMLCP_TELEMETRY_BLOCK_RADIUS = 4;
const IMLCP_TELEMETRY_BLOCKS_PER_REGION = 320;
const ROMAN_LEVELS = ["", "I", "II", "III"];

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


function getStoredAlias(player) {
  try {
    const value = player.getDynamicProperty(IMLCP_ALIAS_PROPERTY);
    return typeof value === "string" && value.length > 0 ? value : undefined;
  } catch { return undefined; }
}

function getDisplayName(player) {
  return getStoredAlias(player) ?? player.name;
}

function isValidAlias(alias) {
  if (typeof alias !== "string") return false;
  const normalized = alias.trim();
  return normalized.length > 0 &&
    normalized.length <= IMLCP_MAX_ALIAS_LENGTH &&
    !/[\u0000-\u001F\u007F§]/.test(normalized);
}

function getSelectedPlayers(selection) {
  const selected = Array.isArray(selection) ? selection : [selection];
  return selected.filter((player) =>
    player && player.typeId === "minecraft:player" && player.isValid
  );
}

function setIdentityAlias(selection, alias) {
  const targets = getSelectedPlayers(selection);
  if (targets.length === 0) {
    return commandResult(CustomCommandStatus.Failure, "Choose at least one online player.");
  }
  if (!isValidAlias(alias)) {
    return commandResult(
      CustomCommandStatus.Failure,
      `Aliases must be 1-${IMLCP_MAX_ALIAS_LENGTH} characters and cannot contain formatting codes or control characters.`
    );
  }

  const normalized = alias.trim();
  let updated = 0;
  for (const target of targets) {
    const previous = getStoredAlias(target);
    try {
      target.setDynamicProperty(IMLCP_ALIAS_PROPERTY, normalized);
      target.nameTag = normalized;
      updated += 1;
      try {
        target.sendMessage(`§b[IMLCP] §rYour displayed name is now ${normalized}.`);
      } catch {
        // The target may disconnect after the alias is saved.
      }
    } catch {
      try { target.setDynamicProperty(IMLCP_ALIAS_PROPERTY, previous); } catch {
        // Keep processing any other selected players.
      }
    }
  }

  if (updated === 0) {
    return commandResult(
      CustomCommandStatus.Failure,
      "Could not save or apply the alias to any selected player."
    );
  }
  return commandResult(
    CustomCommandStatus.Success,
    `Set the displayed alias to ${normalized} for ${updated} player(s).`
  );
}

function resetIdentityAlias(selection) {
  const targets = getSelectedPlayers(selection);
  if (targets.length === 0) {
    return commandResult(CustomCommandStatus.Failure, "Choose at least one online player.");
  }

  let reset = 0;
  let withoutAlias = 0;
  for (const target of targets) {
    const previous = getStoredAlias(target);
    if (!previous) {
      withoutAlias += 1;
      continue;
    }
    try {
      target.setDynamicProperty(IMLCP_ALIAS_PROPERTY, undefined);
      target.nameTag = target.name;
      reset += 1;
      try {
        target.sendMessage("§b[IMLCP] §rYour displayed name has been reset.");
      } catch {
        // The target may disconnect after the reset.
      }
    } catch {
      try { target.setDynamicProperty(IMLCP_ALIAS_PROPERTY, previous); } catch {
        // Continue processing the remaining selected players.
      }
    }
  }

  if (reset === 0) {
    return commandResult(
      CustomCommandStatus.Failure,
      withoutAlias === targets.length
        ? "None of the selected players has an IMLCP alias."
        : "Could not reset any selected player's displayed name."
    );
  }
  return commandResult(
    CustomCommandStatus.Success,
    `Reset the displayed name for ${reset} player(s).`
  );
}

function applyStoredIdentityAlias(player) {
  const alias = getStoredAlias(player);
  if (!alias) return;
  try { player.nameTag = alias; } catch {
    // A later spawn or reconnect can safely retry the saved alias.
  }
}

function openPlayerRoster(player) {
  const onlinePlayers = world.getPlayers().slice().sort((left, right) =>
    getDisplayName(left).localeCompare(getDisplayName(right))
  );
  const visiblePlayers = onlinePlayers.slice(0, IMLCP_MAX_ROSTER_ENTRIES);
  const form = new ActionFormData()
    .title(`Players Online (${onlinePlayers.length})`)
    .body(onlinePlayers.length > IMLCP_MAX_ROSTER_ENTRIES
      ? `Showing the first ${IMLCP_MAX_ROSTER_ENTRIES} players.`
      : "Select a player to view their current presence.");

  for (const onlinePlayer of visiblePlayers) {
    form.button(getDisplayName(onlinePlayer));
  }

  form.show(player).then((response) => {
    if (!player.isValid || response.canceled || response.selection === undefined) return;
    const selectedPlayer = visiblePlayers[response.selection];
    if (!selectedPlayer || !selectedPlayer.isValid) {
      player.sendMessage("§b[IMLCP] §rThat player is no longer online.");
      return;
    }
    player.sendMessage(
      `§b[IMLCP] §r${getDisplayName(selectedPlayer)} is online in ${selectedPlayer.dimension.id}.`
    );
  }).catch(() => {
    try {
      if (player.isValid) {
        player.sendMessage("§c[IMLCP] Could not open the player list. Close any other open form and try again.");
      }
    } catch {}
  });
}


function isTelemetryEnabled() {
  try {
    return world.getDynamicProperty(IMLCP_TELEMETRY_ENABLED_PROPERTY) === true;
  } catch {
    return false;
  }
}

function roundTelemetryNumber(value) {
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : 0;
}

function getPlayerTelemetry(player) {
  const location = player.location;
  const rotation = player.getRotation();
  const velocity = player.getVelocity();
  return {
    id: player.id,
    name: getDisplayName(player),
    dimension: player.dimension.id,
    position: {
      x: roundTelemetryNumber(location.x),
      y: roundTelemetryNumber(location.y),
      z: roundTelemetryNumber(location.z),
    },
    rotation: {
      pitch: roundTelemetryNumber(rotation.x),
      yaw: roundTelemetryNumber(rotation.y),
    },
    velocity: {
      x: roundTelemetryNumber(velocity.x),
      y: roundTelemetryNumber(velocity.y),
      z: roundTelemetryNumber(velocity.z),
    },
  };
}

function getPlayerBlockRegion(player) {
  const location = player.location;
  const dimension = player.dimension;
  const center = {
    x: Math.floor(location.x),
    y: Math.floor(location.y),
    z: Math.floor(location.z),
  };
  const radius = IMLCP_TELEMETRY_BLOCK_RADIUS;
  const from = { x: center.x - radius, y: center.y - 2, z: center.z - radius };
  const to = { x: center.x + radius, y: center.y + 3, z: center.z + radius };
  const result = {
    dimension: dimension.id,
    center,
    bounds: { from: from, to: to },
    blocks: [],
    truncated: false,
    loadedOnly: true,
  };

  try {
    const volume = new BlockVolume(from, to);
    const matchingBlocks = dimension.getBlocks(
      volume,
      { excludeTypes: ["minecraft:air"] },
      true
    );
    const iterator = matchingBlocks.getBlockLocationIterator();
    for (const blockLocation of iterator) {
      if (result.blocks.length >= IMLCP_TELEMETRY_BLOCKS_PER_REGION) {
        result.truncated = true;
        break;
      }
      const block = dimension.getBlock(blockLocation);
      if (!block || block.typeId === "minecraft:air") continue;
      result.blocks.push({
        x: blockLocation.x,
        y: blockLocation.y,
        z: blockLocation.z,
        typeId: block.typeId,
      });
    }
  } catch {
    result.error = "block_snapshot_unavailable";
  }
  return result;
}

function emitSpectatorTelemetry() {
  if (!isTelemetryEnabled()) return;
  try {
    const online = world.getPlayers();
    const players = [];
    const blockRegions = [];
    const cappedPlayers = online.slice(0, IMLCP_TELEMETRY_MAX_PLAYERS);
    for (const player of cappedPlayers) {
      try { players.push(getPlayerTelemetry(player)); } catch {
        // Skip an entity that became invalid during the snapshot.
      }
    }
    // Block reads are bounded and limited to the first four online players.
    // Each query checks a small region and includes loaded chunks only.
    for (const player of cappedPlayers.slice(0, 4)) {
      try { blockRegions.push(getPlayerBlockRegion(player)); } catch {
        // Keep player motion data even when a block query fails.
      }
    }
    const payload = {
      schema: "imlcp.telemetry.v1",
      tick: system.currentTick,
      timestamp: Date.now(),
      totalPlayers: online.length,
      playersTruncated: online.length > IMLCP_TELEMETRY_MAX_PLAYERS,
      players: players,
      blockRegions: blockRegions,
      capabilities: {
        playerPosition: true,
        playerRotation: true,
        playerVelocity: true,
        loadedBlockSnapshots: true,
        entityAnimations: false,
        fullWorldExport: false,
      },
    };
    console.warn(IMLCP_TELEMETRY_PREFIX + JSON.stringify(payload));
  } catch {
    // Telemetry must never interrupt normal server ticks.
  }
}

function setSpectatorTelemetry(action) {
  if (action === "status") {
    return commandResult(
      CustomCommandStatus.Success,
      "Spectator telemetry is " + (isTelemetryEnabled() ? "enabled." : "disabled.")
    );
  }
  const enabled = action === "enable";
  try {
    world.setDynamicProperty(IMLCP_TELEMETRY_ENABLED_PROPERTY, enabled);
  } catch {
    return commandResult(CustomCommandStatus.Failure, "Could not save the spectator telemetry setting.");
  }
  return commandResult(
    CustomCommandStatus.Success,
    enabled
      ? "Spectator telemetry enabled. Structured snapshots are now written to the BDS log."
      : "Spectator telemetry disabled."
  );
}

function getImlcpStatusText() {
  const online = world.getPlayers();
  const aliased = online.filter((player) => getStoredAlias(player)).length;
  return [
    "§5[IMLCP] §rSYSTEM STATUS",
    `Online players: ${online.length}`,
    `Active display aliases: ${aliased}`,
    "Identity store: player dynamic properties",
    "Terminal block: imlcp:terminal",
    "Template entity: imlcp:template_mob",
    "Spectator telemetry: " + (isTelemetryEnabled() ? "enabled" : "disabled"),
  ].join("\\n");
}

function sendImlcpHelp(player) {
  player.sendMessage([
    "§5[IMLCP] §rCOMMAND REFERENCE",
    "/imlcp:menu — open the IMLCP interface",
    "/imlcp:roster — show online players",
    "/imlcp:identity — view your displayed identity",
    "/imlcp:status — show system status",
    "/imlcp:nick <players> <alias> — operator alias assignment",
    "/imlcp:unnick <players> — operator alias reset",
    "/imlcp:inspect <players> — operator identity inspection",
    "/imlcp:announce <message> — operator announcement",
    "/imlcp:spawn_template — spawn the development test entity",
  ].join("\\n"));
}

function openImlcpMenu(player) {
  const form = new ActionFormData()
    .title("IMLCP | Main Interface")
    .body("Intermediate Level Containment Program\\nSelect a panel.")
    .button("Player roster")
    .button("My identity")
    .button("System status")
    .button("Command reference");

  form.show(player).then((response) => {
    if (!player.isValid || response.canceled || response.selection === undefined) return;
    switch (response.selection) {
      case 0:
        openPlayerRoster(player);
        break;
      case 1: {
        const alias = getStoredAlias(player);
        player.sendMessage(
          alias
            ? `§5[IMLCP] §rDisplayed identity: ${alias} (account: ${player.name}).`
            : `§5[IMLCP] §rDisplayed identity: ${player.name} (no alias configured).`
        );
        break;
      }
      case 2:
        player.sendMessage(getImlcpStatusText());
        break;
      case 3:
        sendImlcpHelp(player);
        break;
      default:
        break;
    }
  }).catch(() => {
    try {
      if (player.isValid) {
        player.sendMessage("§c[IMLCP] Could not open the interface. Close any other open form and retry.");
      }
    } catch {
      // Ignore disconnect during UI failure reporting.
    }
  });
}

function handleTerminalInteraction(event) {
  try {
    const player = event.player;
    if (!player) return;

    const properties = event.block.getComponent("minecraft:dynamic_properties");
    if (!properties) {
      player.sendMessage("§c[IMLCP] This terminal could not access its local storage.");
      return;
    }

    const previous = properties.get("interaction_count");
    const count = (typeof previous === "number" && Number.isFinite(previous) && previous >= 0)
      ? previous
      : 0;
    const nextCount = count + 1;
    properties.set("interaction_count", nextCount);

    system.run(() => {
      try {
        if (!player.isValid) return;
        const form = new ActionFormData()
          .title("IMLCP | Access Terminal")
          .body([
            "TERMINAL STATUS: ONLINE",
            `Local interaction count: ${nextCount}`,
            `Connected account: ${getDisplayName(player)}`,
            "",
            "Select an available panel.",
          ].join("\\n"))
          .button("Open player roster")
          .button("My identity")
          .button("System status")
          .button("Close");

        form.show(player).then((response) => {
          if (!player.isValid || response.canceled || response.selection === undefined) return;
          if (response.selection === 0) openPlayerRoster(player);
          else if (response.selection === 1) {
            const alias = getStoredAlias(player);
            player.sendMessage(
              alias
                ? `§5[IMLCP] §rDisplayed identity: ${alias} (account: ${player.name}).`
                : `§5[IMLCP] §rDisplayed identity: ${player.name} (no alias configured).`
            );
          } else if (response.selection === 2) {
            player.sendMessage(getImlcpStatusText());
          }
        }).catch(() => {
          try {
            if (player.isValid) player.sendMessage("§c[IMLCP] The terminal interface could not be displayed.");
          } catch {
            // Ignore disconnect during UI error reporting.
          }
        });
      } catch {
        // A terminal interaction must never interrupt the game tick.
      }
    });
  } catch {
    // Fail closed if a block is unloaded or its block-entity storage is unavailable.
  }
}

function inspectSelectedPlayers(admin, selection) {
  const targets = getSelectedPlayers(selection);
  if (targets.length === 0) {
    return commandResult(CustomCommandStatus.Failure, "No online players matched that selector.");
  }

  for (const target of targets) {
    const alias = getStoredAlias(target);
    admin.sendMessage([
      "§5[IMLCP] §rIDENTITY RECORD",
      `Account gamertag: ${target.name}`,
      `Displayed name: ${getDisplayName(target)}`,
      `Alias configured: ${alias ? "yes" : "no"}`,
      `Dimension: ${target.dimension.id}`,
      "Note: this is not an Xbox XUID or an anonymity guarantee.",
    ].join("\\n"));
  }

  return commandResult(CustomCommandStatus.Success, `Displayed ${targets.length} identity record(s).`);
}

function announceImlcpMessage(message) {
  if (typeof message !== "string") {
    return commandResult(CustomCommandStatus.Failure, "Provide an announcement message.");
  }

  const normalized = message.trim();
  if (
    normalized.length < 1 ||
    normalized.length > 240 ||
    /[\u0000-\u001F\u007F§]/.test(normalized)
  ) {
    return commandResult(
      CustomCommandStatus.Failure,
      "Announcements must be 1-240 characters and cannot contain formatting or control characters."
    );
  }

  world.sendMessage(`§5[IMLCP ANNOUNCEMENT] §r${normalized}`);
  return commandResult(CustomCommandStatus.Success, "Announcement sent.");
}

function spawnTemplateMob(player) {
  try {
    const location = player.location;
    const mob = player.dimension.spawnEntity("imlcp:template_mob", {
      x: location.x + 2,
      y: location.y,
      z: location.z,
    });
    mob.nameTag = "Template Mob (Development)";
    return commandResult(
      CustomCommandStatus.Success,
      "Spawned the non-canon template entity for testing."
    );
  } catch {
    return commandResult(
      CustomCommandStatus.Failure,
      "Could not spawn the template entity here. Confirm both packs are enabled."
    );
  }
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

function handleVoidbound(event) {
  try {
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

    const vitalityLevel = readEnchantmentLevel(chest, "vitality");
    if (vitalityLevel > 0) {
      applyEffectIfNeeded(player, "regeneration", vitalityLevel - 1);
    }

    const aquaticLevel = readEnchantmentLevel(helmet, "aquatic");
    if (aquaticLevel > 0) {
      applyEffectIfNeeded(player, "water_breathing", 0);
      applyEffectIfNeeded(player, "conduit_power", aquaticLevel - 1);
    }

    const safeguardLevel = readEnchantmentLevel(chest, "safeguard");
    if (safeguardLevel > 0) {
      applyEffectIfNeeded(player, "resistance", safeguardLevel - 1);
    }

    const springloadLevel = readEnchantmentLevel(boots, "springload");
    if (springloadLevel > 0) {
      applyEffectIfNeeded(player, "jump_boost", springloadLevel - 1);
    }

    const defenderLevel = readEnchantmentLevel(offhand, "defender");
    if (defenderLevel > 0) {
      applyEffectIfNeeded(player, "resistance", defenderLevel - 1);
    }

    const waterAffinityLevel = readEnchantmentLevel(offhand, "water_affinity");
    if (waterAffinityLevel > 0) {
      applyEffectIfNeeded(player, "conduit_power", waterAffinityLevel - 1);
    }
  } catch {
    // Players can change dimensions, disconnect, or have invalid entities
    // between scheduled ticks. The next interval safely tries again.
  }
}

function handleProspectorBlockBreak(event) {
  try {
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
  event.blockComponentRegistry.registerCustomComponent(
    "imlcp:terminal_interaction",
    { onPlayerInteract: handleTerminalInteraction }
  );

  registry.registerCommand(
    {
      name: "imlcp:nick",
      description: "Set an online player's IMLCP display alias.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.PlayerSelector, name: "target" },
        { type: CustomCommandParamType.String, name: "alias" },
      ],
    },
    (origin, args) => {
      const source = origin.sourceEntity;
      if (!source || source.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(source, () => setIdentityAlias(args[0], args[1]));
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:unnick",
      description: "Remove an online player's IMLCP display alias.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.PlayerSelector, name: "target" },
      ],
    },
    (origin, args) => {
      const source = origin.sourceEntity;
      if (!source || source.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(source, () => resetIdentityAlias(args[0]));
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:identity",
      description: "Show your current IMLCP display identity.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        const alias = getStoredAlias(player);
        return commandResult(CustomCommandStatus.Success,
          alias ? `Your displayed name is ${alias}.` : `No alias is set. Your displayed name is ${player.name}.`);
      });
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:roster",
      description: "Open the IMLCP online player list.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        openPlayerRoster(player);
        return commandResult(CustomCommandStatus.Success, "Opening the player list.");
      });
    }
  );


  registry.registerCommand(
    {
      name: "imlcp:menu",
      description: "Open the IMLCP main interface.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        openImlcpMenu(player);
        return commandResult(CustomCommandStatus.Success, "Opening IMLCP.");
      });
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:help",
      description: "Show the IMLCP command reference.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        sendImlcpHelp(player);
        return commandResult(CustomCommandStatus.Success, "Command reference displayed.");
      });
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:status",
      description: "Show current IMLCP service status.",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!player || player.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as a player.");
      }
      return queuePlayerAction(player, () => {
        player.sendMessage(getImlcpStatusText());
        return commandResult(CustomCommandStatus.Success, "Status displayed.");
      });
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:inspect",
      description: "Inspect selected online players' display identities.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.PlayerSelector, name: "targets" },
      ],
    },
    (origin, args) => {
      const admin = origin.sourceEntity;
      if (!admin || admin.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(admin, () => inspectSelectedPlayers(admin, args[0]));
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:announce",
      description: "Broadcast an IMLCP announcement.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.String, name: "message" },
      ],
    },
    (origin, args) => {
      const admin = origin.sourceEntity;
      if (!admin || admin.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(admin, () => announceImlcpMessage(args[0]));
    }
  );

  registry.registerEnum("imlcp:telemetry_action", ["enable", "disable", "status"]);
  registry.registerCommand(
    {
      name: "imlcp:telemetry",
      description: "Enable, disable, or inspect the web-spectator telemetry feed.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
      mandatoryParameters: [
        { type: CustomCommandParamType.Enum, name: "imlcp:telemetry_action" },
      ],
    },
    (origin, args) => {
      const admin = origin.sourceEntity;
      if (!admin || admin.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(admin, () => setSpectatorTelemetry(args[0]));
    }
  );

  registry.registerCommand(
    {
      name: "imlcp:spawn_template",
      description: "Spawn the generic development test entity.",
      permissionLevel: CommandPermissionLevel.Admin,
      cheatsRequired: false,
    },
    (origin) => {
      const admin = origin.sourceEntity;
      if (!admin || admin.typeId !== "minecraft:player") {
        return commandResult(CustomCommandStatus.Failure, "Run this command in-game as an operator.");
      }
      return queuePlayerAction(admin, () => spawnTemplateMob(admin));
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
world.afterEvents.playerSpawn.subscribe((event) => {
  const player = event.player;
  system.run(() => {
    if (!player?.isValid) return;
    applyStoredIdentityAlias(player);
  });
});
world.beforeEvents.entityHurt.subscribe(handleVoidbound);

// One check per second per online player. No client-side scripts or assets.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    updatePlayerEnchantments(player);
  }
}, 20);

// Export bounded spectator data once per second only when an operator enables it.
system.runInterval(emitSpectatorTelemetry, 20);
