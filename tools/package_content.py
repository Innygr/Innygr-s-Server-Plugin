#!/usr/bin/env python3
"""Build the optional paired World Content packs and deterministic .mcaddon."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
CONTENT_ROOT = ROOT / "content_pack"
BEHAVIOR_ROOT = CONTENT_ROOT / "behavior"
RESOURCE_ROOT = CONTENT_ROOT / "resource"
VERSION_FILE = ROOT / "VERSION"
FIXED_TIMESTAMP = (2020, 1, 1, 0, 0, 0)
VERSION_PATTERN = re.compile(
    r"^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$"
)


def read_project_version() -> tuple[str, tuple[int, int, int, int]]:
    version = VERSION_FILE.read_text(encoding="utf-8").strip()
    match = VERSION_PATTERN.fullmatch(version)
    if not match:
        raise ValueError("VERSION must use vMAJOR.MINOR.PATCH.BUILD.")
    return version, tuple(int(part) for part in match.groups())


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Invalid JSON content pack file: {path.relative_to(ROOT)}") from error


def validate_content() -> tuple[str, tuple[int, int, int, int]]:
    version, parts = read_project_version()
    bp_manifest = read_json(BEHAVIOR_ROOT / "manifest.json")
    rp_manifest = read_json(RESOURCE_ROOT / "manifest.json")
    expected_version = list(parts[:3])

    for label, manifest in (("Behavior", bp_manifest), ("Resource", rp_manifest)):
        if manifest.get("format_version") != 2:
            raise ValueError(f"{label} pack manifest must use format_version 2.")
        if manifest.get("header", {}).get("version") != expected_version:
            raise ValueError(f"{label} pack version must match the first three VERSION components.")
        if manifest.get("header", {}).get("min_engine_version", [0, 0, 0]) > [1, 26, 63]:
            raise ValueError(f"{label} pack targets an engine newer than the documented baseline.")

    bp_modules = bp_manifest.get("modules", [])
    rp_modules = rp_manifest.get("modules", [])
    if len(bp_modules) != 1 or bp_modules[0].get("type") != "data":
        raise ValueError("World Content Behavior Pack must contain one data module.")
    if len(rp_modules) != 1 or rp_modules[0].get("type") != "resources":
        raise ValueError("World Content Resource Pack must contain one resources module.")

    rp_header = rp_manifest.get("header", {})
    dependencies = bp_manifest.get("dependencies", [])
    if not any(
        dependency.get("uuid") == rp_header.get("uuid")
        and dependency.get("version") == rp_header.get("version")
        for dependency in dependencies
    ):
        raise ValueError("Behavior Pack dependency must match the paired Resource Pack UUID and version.")

    for pack_root in (BEHAVIOR_ROOT, RESOURCE_ROOT):
        if not (pack_root / "manifest.json").is_file():
            raise FileNotFoundError(f"Missing manifest in {pack_root.relative_to(ROOT)}.")
        for path in pack_root.rglob("*.json"):
            read_json(path)

    behavior_entity = read_json(BEHAVIOR_ROOT / "entities" / "field_scout.json")
    client_entity = read_json(RESOURCE_ROOT / "entity" / "field_scout.entity.json")
    behavior_id = behavior_entity.get("minecraft:entity", {}).get("description", {}).get("identifier")
    client_id = client_entity.get("minecraft:client_entity", {}).get("description", {}).get("identifier")
    if not behavior_id or behavior_id != client_id:
        raise ValueError("Field Scout behavior and client entity identifiers must match.")

    block = read_json(BEHAVIOR_ROOT / "blocks" / "signal_block.json")
    block_description = block.get("minecraft:block", {}).get("description", {})
    block_components = block.get("minecraft:block", {}).get("components", {})
    block_id = block_description.get("identifier")
    if block_id != "innygr:signal_block":
        raise ValueError("Signal Block identifier is missing or incorrect.")
    if "minecraft:geometry" not in block_components or "minecraft:material_instances" not in block_components:
        raise ValueError("Custom blocks need both geometry and material_instances components.")
    if block_components["minecraft:material_instances"].get("*", {}).get("texture") != "innygr_signal_block":
        raise ValueError("Signal Block material must use the innygr_signal_block texture alias.")
    item_visual = block_components.get("minecraft:item_visual")
    if not isinstance(item_visual, dict):
        raise ValueError("Signal Block must define minecraft:item_visual for its held/inventory appearance.")
    if item_visual.get("geometry") != "minecraft:geometry.full_block":
        raise ValueError("Signal Block item_visual must use minecraft:geometry.full_block.")
    item_material = item_visual.get("material_instances", {}).get("*", {})
    if (
        item_material.get("texture") != "innygr_signal_block"
        or item_material.get("render_method") != "opaque"
    ):
        raise ValueError("Signal Block item_visual must reuse its opaque innygr_signal_block material.")

    terrain = read_json(RESOURCE_ROOT / "textures" / "terrain_texture.json")
    if "innygr_signal_block" not in terrain.get("texture_data", {}):
        raise ValueError("Missing innygr_signal_block terrain texture alias.")

    loot_table = read_json(BEHAVIOR_ROOT / "loot_tables" / "blocks" / "signal_block.json")
    pools = loot_table.get("minecraft:loot_table", {}).get("pools", [])
    if not pools or not any(
        entry.get("name") == block_id
        for pool in pools
        for entry in pool.get("entries", [])
    ):
        raise ValueError("Signal Block loot table must return the block itself.")

    return version, parts


def zip_bytes(files: dict[str, bytes]) -> bytes:
    output = io.BytesIO()
    with ZipFile(output, "w") as archive:
        for name in sorted(files):
            info = ZipInfo(name, date_time=FIXED_TIMESTAMP)
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            archive.writestr(info, files[name], compress_type=ZIP_DEFLATED)
    return output.getvalue()


def pack_files(pack_root: Path) -> dict[str, bytes]:
    return {
        path.relative_to(pack_root).as_posix(): path.read_bytes()
        for path in sorted(pack_root.rglob("*"))
        if path.is_file()
    }


def write_atomic(path: Path, data: bytes) -> str:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    checksum_path = path.with_name(path.name + ".sha256")
    checksum_temporary = checksum_path.with_name(checksum_path.name + ".tmp")
    try:
        temporary.write_bytes(data)
        temporary.replace(path)
        digest = hashlib.sha256(data).hexdigest()
        checksum_temporary.write_text(f"{digest}  {path.name}\n", encoding="utf-8")
        checksum_temporary.replace(checksum_path)
    except Exception:
        temporary.unlink(missing_ok=True)
        checksum_temporary.unlink(missing_ok=True)
        raise
    return digest


def ensure_safe_outputs(paths: list[Path]) -> None:
    repository_root = ROOT.resolve()
    generated_root = (ROOT / "dist").resolve()
    for path in paths:
        candidate = path.resolve()
        try:
            candidate.relative_to(repository_root)
        except ValueError:
            continue
        try:
            candidate.relative_to(generated_root)
        except ValueError as error:
            raise ValueError("Content pack output paths inside the repository must be under dist/.") from error


def build_content(output_path: Path | None = None) -> tuple[Path, Path, Path]:
    version, _ = validate_content()
    bundle_path = (output_path or ROOT / "dist" / f"InnygrWorldContent-{version}.mcaddon").resolve()
    behavior_path = bundle_path.with_name(f"InnygrWorldContent-Behavior-{version}.mcpack")
    resource_path = bundle_path.with_name(f"InnygrWorldContent-Resources-{version}.mcpack")
    outputs = [
        bundle_path, behavior_path, resource_path,
        bundle_path.with_name(bundle_path.name + ".sha256"),
        behavior_path.with_name(behavior_path.name + ".sha256"),
        resource_path.with_name(resource_path.name + ".sha256"),
    ]
    ensure_safe_outputs(outputs)

    behavior_archive = zip_bytes(pack_files(BEHAVIOR_ROOT))
    resource_archive = zip_bytes(pack_files(RESOURCE_ROOT))
    write_atomic(behavior_path, behavior_archive)
    write_atomic(resource_path, resource_archive)
    addon_archive = zip_bytes({
        behavior_path.name: behavior_archive,
        resource_path.name: resource_archive,
    })
    write_atomic(bundle_path, addon_archive)

    print(f"Built {bundle_path.name}")
    print(f"Behavior Pack SHA-256: {hashlib.sha256(behavior_archive).hexdigest()}")
    print(f"Resource Pack SHA-256: {hashlib.sha256(resource_archive).hexdigest()}")
    print(f"Add-on SHA-256: {hashlib.sha256(addon_archive).hexdigest()}")
    return bundle_path, behavior_path, resource_path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=None, help="Output .mcaddon path.")
    args = parser.parse_args()
    build_content(args.output)


if __name__ == "__main__":
    main()
