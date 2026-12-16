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

    def test_builder_creates_reproducible_mcaddon_and_paired_mcpacks(self):
        with TemporaryDirectory() as temporary:
            output_a = Path(temporary) / "build-a.mcaddon"
            output_b = Path(temporary) / "build-b.mcaddon"
            self.run_builder(output_a)
            self.run_builder(output_b)

            addon_a = output_a.read_bytes()
            addon_b = output_b.read_bytes()
            self.assertEqual(hashlib.sha256(addon_a).digest(), hashlib.sha256(addon_b).digest())

            checksum, filename = Path(str(output_a) + ".sha256").read_text(encoding="utf-8").split()
            self.assertEqual(filename, output_a.name)
            self.assertEqual(checksum, hashlib.sha256(addon_a).hexdigest())

            with zipfile.ZipFile(output_a) as addon:
                names = set(addon.namelist())
                self.assertEqual(len(names), 2)
                behavior_name = next(name for name in names if "Behavior" in name)
                resource_name = next(name for name in names if "Resources" in name)
                with zipfile.ZipFile(io_bytes(addon.read(behavior_name))) as behavior:
                    self.assertIn("entities/field_scout.json", behavior.namelist())
                    self.assertIn("blocks/signal_block.json", behavior.namelist())
                with zipfile.ZipFile(io_bytes(addon.read(resource_name))) as resource:
                    self.assertIn("entity/field_scout.entity.json", resource.namelist())
                    self.assertIn("textures/terrain_texture.json", resource.namelist())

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
