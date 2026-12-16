from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import unittest
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / "content_pack"


class WorldContentDefinitionTests(unittest.TestCase):
    def test_behavior_resource_manifests_are_paired(self):
        behavior = json.loads((CONTENT / "behavior" / "manifest.json").read_text(encoding="utf-8"))
        resource = json.loads((CONTENT / "resource" / "manifest.json").read_text(encoding="utf-8"))
        dependency = next(
            item for item in behavior["dependencies"]
            if item["uuid"] == resource["header"]["uuid"]
        )
        self.assertEqual(dependency["version"], resource["header"]["version"])
        self.assertEqual(behavior["header"]["version"], resource["header"]["version"])
        self.assertEqual(behavior["modules"][0]["type"], "data")
        self.assertEqual(resource["modules"][0]["type"], "resources")

    def test_behavior_and_client_entity_identifiers_match(self):
        behavior = json.loads((CONTENT / "behavior" / "entities" / "field_scout.json").read_text(encoding="utf-8"))
        client = json.loads((CONTENT / "resource" / "entity" / "field_scout.entity.json").read_text(encoding="utf-8"))
        behavior_id = behavior["minecraft:entity"]["description"]["identifier"]
        client_id = client["minecraft:client_entity"]["description"]["identifier"]
        self.assertEqual(behavior_id, "innygr:field_scout")
        self.assertEqual(client_id, behavior_id)
        self.assertTrue(behavior["minecraft:entity"]["description"]["is_summonable"])

    def test_field_scout_is_a_passive_template(self):
        behavior = json.loads((CONTENT / "behavior" / "entities" / "field_scout.json").read_text(encoding="utf-8"))
        components = behavior["minecraft:entity"]["components"]
        self.assertIn("minecraft:behavior.random_stroll", components)
        self.assertIn("minecraft:behavior.look_at_player", components)
        self.assertNotIn("minecraft:behavior.nearest_attackable_target", components)
        self.assertNotIn("minecraft:behavior.melee_attack", components)

    def test_signal_block_has_matching_texture_alias_and_self_drop(self):
        block = json.loads((CONTENT / "behavior" / "blocks" / "signal_block.json").read_text(encoding="utf-8"))
        terrain = json.loads((CONTENT / "resource" / "textures" / "terrain_texture.json").read_text(encoding="utf-8"))
        loot = json.loads((CONTENT / "behavior" / "loot_tables" / "blocks" / "signal_block.json").read_text(encoding="utf-8"))
        components = block["minecraft:block"]["components"]
        self.assertEqual(block["minecraft:block"]["description"]["identifier"], "innygr:signal_block")
        self.assertEqual(components["minecraft:material_instances"]["*"]["texture"], "innygr_signal_block")
        item_visual = components["minecraft:item_visual"]
        self.assertEqual(item_visual["geometry"], "minecraft:geometry.full_block")
        self.assertEqual(item_visual["material_instances"]["*"]["texture"], "innygr_signal_block")
        self.assertEqual(item_visual["material_instances"]["*"]["render_method"], "opaque")
        self.assertIn("innygr_signal_block", terrain["texture_data"])
        self.assertEqual(loot["minecraft:loot_table"]["pools"][0]["entries"][0]["name"], "innygr:signal_block")

    def test_every_content_json_file_is_valid(self):
        for root in (CONTENT / "behavior", CONTENT / "resource"):
            for path in root.rglob("*.json"):
                with self.subTest(path=path.relative_to(ROOT)):
                    json.loads(path.read_text(encoding="utf-8"))


class WorldContentPackagingTests(unittest.TestCase):
    def run_builder(self, output: Path):
        subprocess.run(
            [sys.executable, str(ROOT / "tools" / "package_content.py"), "--output", str(output)],
            check=True,
            capture_output=True,
            text=True,
        )

    def assert_checksum_matches(self, archive_path: Path) -> bytes:
        archive_bytes = archive_path.read_bytes()
        sidecar = Path(str(archive_path) + ".sha256")
        checksum, filename = sidecar.read_text(encoding="utf-8").split()
        self.assertEqual(filename, archive_path.name)
        self.assertEqual(checksum, hashlib.sha256(archive_bytes).hexdigest())
        return archive_bytes

    def test_builder_creates_reproducible_mcaddon_and_paired_mcpacks(self):
        with TemporaryDirectory() as temporary:
            output_a = Path(temporary) / "build-a.mcaddon"
            output_b = Path(temporary) / "build-b.mcaddon"
            version = (ROOT / "VERSION").read_text(encoding="utf-8").strip()
            behavior_path = Path(temporary) / f"InnygrWorldContent-Behavior-{version}.mcpack"
            resource_path = Path(temporary) / f"InnygrWorldContent-Resources-{version}.mcpack"

            self.run_builder(output_a)
            addon_a = self.assert_checksum_matches(output_a)
            behavior_a = self.assert_checksum_matches(behavior_path)
            resource_a = self.assert_checksum_matches(resource_path)

            self.run_builder(output_b)
            addon_b = self.assert_checksum_matches(output_b)
            behavior_b = self.assert_checksum_matches(behavior_path)
            resource_b = self.assert_checksum_matches(resource_path)

            self.assertEqual(hashlib.sha256(addon_a).digest(), hashlib.sha256(addon_b).digest())
            self.assertEqual(behavior_a, behavior_b)
            self.assertEqual(resource_a, resource_b)

            with zipfile.ZipFile(io_bytes(addon_a)) as addon:
                names = set(addon.namelist())
                self.assertEqual(names, {behavior_path.name, resource_path.name})
                self.assertFalse(any("music_wip" in name for name in names))

                nested_behavior = addon.read(behavior_path.name)
                nested_resource = addon.read(resource_path.name)
                self.assertEqual(nested_behavior, behavior_a)
                self.assertEqual(nested_resource, resource_a)

                with zipfile.ZipFile(io_bytes(nested_behavior)) as behavior:
                    self.assertIn("entities/field_scout.json", behavior.namelist())
                    self.assertIn("blocks/signal_block.json", behavior.namelist())
                    self.assertFalse(any("music_wip" in name for name in behavior.namelist()))
                with zipfile.ZipFile(io_bytes(nested_resource)) as resource:
                    self.assertIn("entity/field_scout.entity.json", resource.namelist())
                    self.assertIn("textures/terrain_texture.json", resource.namelist())
                    self.assertFalse(any("music_wip" in name for name in resource.namelist()))

    def test_wip_music_workspace_is_outside_packaging_roots(self):
        music_workspace = CONTENT / "music_wip"
        self.assertTrue((music_workspace / "README.md").is_file())
        self.assertFalse(music_workspace.is_relative_to(CONTENT / "behavior"))
        self.assertFalse(music_workspace.is_relative_to(CONTENT / "resource"))

    def test_builder_refuses_to_write_into_repository_source(self):
        target = ROOT / "README.md"
        original = target.read_bytes()
        result = subprocess.run(
            [sys.executable, str(ROOT / "tools" / "package_content.py"), "--output", str(target)],
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("must be under dist/", result.stderr)
        self.assertEqual(target.read_bytes(), original)


def io_bytes(data: bytes):
    import io
    return io.BytesIO(data)


if __name__ == "__main__":
    unittest.main()
