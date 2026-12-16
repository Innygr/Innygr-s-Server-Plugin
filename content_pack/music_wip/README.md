# WIP music workspace

Keep unfinished soundtrack exports, DAW/source projects, and reference notes here while the music is being developed.

This directory is deliberately outside both package input roots:
- `content_pack/behavior/`
- `content_pack/resource/`

The `tools/package_content.py` builder packages only those two roots, so files stored here are not included in either standalone pack or the combined `.mcaddon`.

When the music is ready, move only finalized game-ready audio exports into the Resource Pack, add sound definitions, and extend the content-pack tests before packaging it.
