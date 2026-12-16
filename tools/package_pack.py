#!/usr/bin/env python3
"""Build reproducible IMLCP Behavior Pack, Resource Pack, and .mcaddon archives."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
VERSION_FILE = ROOT / "VERSION"
FIXED_TIMESTAMP = (2020, 1, 1, 0, 0, 0)
VERSION_PATTERN = re.compile(
    r"^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$"
)

BEHAVIOR_FILES = (
    Path("manifest.json"),
    Path("scripts/main.js"),
    Path("blocks/imlcp_terminal.json"),
    Path("entities/template_mob.json"),
    Path("loot_tables/blocks/imlcp_terminal.json"),
)
RESOURCE_FILES = (
    (Path("resource_pack/manifest.json"), "manifest.json"),
    (Path("resource_pack/entity/template_mob.entity.json"), "entity/template_mob.entity.json"),
    (Path("resource_pack/textures/terrain_texture.json"), "textures/terrain_texture.json"),
    (Path("resource_pack/texts/en_US.lang"), "texts/en_US.lang"),
)


def read_project_version() -> tuple[str, tuple[int, int, int, int]]:
    version = VERSION_FILE.read_text(encoding="utf-8").strip()
    match = VERSION_PATTERN.fullmatch(version)
    if not match:
        raise ValueError("VERSION must use vMAJOR.MINOR.PATCH.BUILD.")
    return version, tuple(int(part) for part in match.groups())


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def validate_sources(version_parts: tuple[int, int, int, int]) -> None:
    expected = list(version_parts[:3])
    behavior_manifest = read_json(ROOT / "manifest.json")
    resource_manifest = read_json(ROOT / "resource_pack/manifest.json")

    modules = behavior_manifest.get("modules", [])
    if len(modules) != 1 or modules[0].get("type") != "script":
        raise ValueError("Behavior Pack must contain exactly one script module.")
    if modules[0].get("language") != "javascript" or modules[0].get("entry") != "scripts/main.js":
        raise ValueError("Behavior Pack script module must use scripts/main.js.")
    if behavior_manifest.get("header", {}).get("version") != expected:
        raise ValueError("Behavior Pack header version does not match VERSION.")
    if modules[0].get("version") != expected:
        raise ValueError("Behavior Pack module version does not match VERSION.")
    if resource_manifest.get("header", {}).get("version") != expected:
        raise ValueError("Resource Pack header version does not match VERSION.")
    resource_modules = resource_manifest.get("modules", [])
    if len(resource_modules) != 1 or resource_modules[0].get("type") != "resources":
        raise ValueError("Resource Pack must contain exactly one resources module.")
    if resource_modules[0].get("version") != expected:
        raise ValueError("Resource Pack module version does not match VERSION.")

    resource_uuid = resource_manifest["header"]["uuid"]
    dependencies = behavior_manifest.get("dependencies", [])
    if not any(
        dependency.get("uuid") == resource_uuid and dependency.get("version") == expected
        for dependency in dependencies
    ):
        raise ValueError("Behavior Pack must depend on the matching Resource Pack UUID/version.")
    if not any(
        dependency.get("module_name") == "@minecraft/server" and dependency.get("version") == "2.10.0"
        for dependency in dependencies
    ):
        raise ValueError("Expected stable @minecraft/server 2.10.0 dependency.")
    if not any(
        dependency.get("module_name") == "@minecraft/server-ui" and dependency.get("version") == "2.0.0"
        for dependency in dependencies
    ):
        raise ValueError("Expected stable @minecraft/server-ui 2.0.0 dependency.")

    block = read_json(ROOT / "blocks/imlcp_terminal.json")["minecraft:block"]
    if block["description"]["identifier"] != "imlcp:terminal":
        raise ValueError("Unexpected IMLCP terminal block identifier.")
    if not block["components"].get("minecraft:block_entity", {}).get("dynamic_properties"):
        raise ValueError("Terminal block must enable per-instance dynamic properties.")
    if "imlcp:terminal_interaction" not in block["components"]:
        raise ValueError("Terminal block is missing its script custom component.")
    if block["components"].get("minecraft:loot") != "loot_tables/blocks/imlcp_terminal.json":
        raise ValueError("Terminal block is missing its loot table reference.")

    behavior_entity = read_json(ROOT / "entities/template_mob.json")
    client_entity = read_json(ROOT / "resource_pack/entity/template_mob.entity.json")
    behavior_id = behavior_entity["minecraft:entity"]["description"]["identifier"]
    client_id = client_entity["minecraft:client_entity"]["description"]["identifier"]
    if behavior_id != "imlcp:template_mob" or behavior_id != client_id:
        raise ValueError("Template mob Behavior/Resource Pack identifiers must match.")

    terrain = read_json(ROOT / "resource_pack/textures/terrain_texture.json")
    if "imlcp_terminal" not in terrain.get("texture_data", {}):
        raise ValueError("Resource Pack is missing the imlcp_terminal terrain texture mapping.")

    script = (ROOT / "scripts/main.js").read_text(encoding="utf-8")
    if 'registerCustomComponent(\n    "imlcp:terminal_interaction"' not in script:
        raise ValueError("Script does not register the terminal block component.")

    for relative_path in BEHAVIOR_FILES:
        if not (ROOT / relative_path).is_file():
            raise FileNotFoundError(f"Missing Behavior Pack source: {relative_path}")
    for source_path, _ in RESOURCE_FILES:
        if not (ROOT / source_path).is_file():
            raise FileNotFoundError(f"Missing Resource Pack source: {source_path}")


def write_archive(output_path: Path, files: list[tuple[str, bytes]]) -> None:
    temporary_path = output_path.with_name(output_path.name + ".tmp")
    try:
        with ZipFile(temporary_path, "w") as archive:
            for archive_name, content in sorted(files, key=lambda entry: entry[0]):
                info = ZipInfo(archive_name, date_time=FIXED_TIMESTAMP)
                info.compress_type = ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                archive.writestr(info, content, compress_type=ZIP_DEFLATED)
        temporary_path.replace(output_path)
    except Exception:
        temporary_path.unlink(missing_ok=True)
        raise


def write_checksum(output_path: Path) -> str:
    checksum_path = output_path.with_name(output_path.name + ".sha256")
    temporary_path = checksum_path.with_name(checksum_path.name + ".tmp")
    digest = hashlib.sha256(output_path.read_bytes()).hexdigest()
    try:
        temporary_path.write_text(f"{digest}  {output_path.name}\n", encoding="utf-8")
        temporary_path.replace(checksum_path)
    except Exception:
        temporary_path.unlink(missing_ok=True)
        raise
    return digest


def build_packs(output_dir: Path) -> list[Path]:
    version, version_parts = read_project_version()
    validate_sources(version_parts)

    output_dir = output_dir.resolve()
    repository_root = ROOT.resolve()
    generated_root = (ROOT / "dist").resolve()
    try:
        output_dir.relative_to(repository_root)
        is_inside_repository = True
    except ValueError:
        is_inside_repository = False
    if is_inside_repository:
        try:
            output_dir.relative_to(generated_root)
        except ValueError as exc:
            raise ValueError("Output directory inside the repository must be under dist/.") from exc

    output_dir.mkdir(parents=True, exist_ok=True)
    behavior_name = f"Innygr-IMLCP-Behavior-{version}.mcpack"
    resource_name = f"Innygr-IMLCP-Resources-{version}.mcpack"
    addon_name = f"Innygr-IMLCP-{version}.mcaddon"

    behavior_path = output_dir / behavior_name
    resource_path = output_dir / resource_name
    addon_path = output_dir / addon_name

    behavior_files = [
        (path.as_posix(), (ROOT / path).read_bytes())
        for path in BEHAVIOR_FILES
    ]
    resource_files = [
        (archive_path, (ROOT / source_path).read_bytes())
        for source_path, archive_path in RESOURCE_FILES
    ]
    write_archive(behavior_path, behavior_files)
    write_archive(resource_path, resource_files)
    write_archive(
        addon_path,
        [
            (behavior_name, behavior_path.read_bytes()),
            (resource_name, resource_path.read_bytes()),
        ],
    )

    outputs = [behavior_path, resource_path, addon_path]
    for output in outputs:
        digest = write_checksum(output)
        print(f"Built {output.name} ({output.stat().st_size} bytes)")
        print(f"SHA-256: {digest}")
    return outputs


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=ROOT / "dist",
        help="Output directory (default: dist/).",
    )
    args = parser.parse_args()
    build_packs(args.output_dir)


if __name__ == "__main__":
    main()
