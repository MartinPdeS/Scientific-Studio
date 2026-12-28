"""Look for copy-pasted interface code in adjacent Studio checkouts."""

from pathlib import Path
import re

root = Path(__file__).resolve().parents[2]
# Scientific Studio and the optical data files are generated distribution inputs.
generated = {"scientific-studio.js", "gallery-data.js", "gallery-runs.js", "gallery-views.js", "flagships.js"}
minimum = 170
stride = 20
width = minimum - stride + 1
copies = set()
count = 0
for extensions in ({".ts", ".tsx", ".js", ".jsx"}, {".css"}):
    anchors = {}
    for project in ("OptiFEM-Studio", "MomentRT-Studio"):
        source = root / project / "frontend/src"
        files = [p for p in source.rglob("*") if p.suffix in extensions and p.name not in generated]
        if not files:
            raise SystemExit(f"No matching sources in {source}")
        count += len(files)
        for path in files:
            text = re.sub(r"\s+", "", path.read_text(encoding="utf-8"))
            if project == "OptiFEM-Studio":
                # Every minimum-length match contains at least one aligned anchor.
                for i in range(0, len(text) - width + 1, stride):
                    anchors.setdefault(text[i : i + width], []).append((path, text, i))
                continue
            for j in range(len(text) - width + 1):
                for other, original, i in anchors.get(text[j : j + width], ()):
                    if (other, path) in copies:
                        continue
                    for shift in range(min(stride, i + 1, j + 1)):
                        block = text[j - shift : j - shift + minimum]
                        if len(block) == minimum and original.startswith(block, i - shift):
                            copies.add((other, path))
                            print(other.relative_to(root), path.relative_to(root), block[:75])
                            break
print(f"Checked {count} source files for shared blocks of {minimum}+ non-whitespace characters")
if copies:
    raise SystemExit("Review matching code for extraction into Scientific Studio")
