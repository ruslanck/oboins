"""Build one standalone Lively archive per wallpaper with Python 3.9+."""
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
PACKAGES = ROOT / "packages"
SHARED = ("common.js", "daylight.js", "studio.js", "deck.js", "meters.js")


def build(folder):
    info = json.loads((folder / "LivelyInfo.json").read_text(encoding="utf-8-sig"))
    files = {f.name: f.read_bytes() for f in sorted(folder.iterdir())
             if f.is_file() and not f.name.startswith(".") and f.name != "Thumbs.db"}
    if info["Type"] != 1 or info["FileName"] != "index.html" or info["IsAbsolutePath"]:
        raise ValueError(f"Expected a local HTML wallpaper in {folder}")
    if info["Thumbnail"] not in files:
        raise FileNotFoundError(info["Thumbnail"])
    if info.get('Preview') and info['Preview'] not in files:
        raise FileNotFoundError(info['Preview'])
    if "LivelyProperties.json" in files:
        json.loads(files["LivelyProperties.json"])
    for script in SHARED:
        source = ("../../../" + script).encode()
        if source in files["index.html"]:
            files["index.html"] = files["index.html"].replace(source, script.encode())
            files[script] = (ROOT / script).read_bytes()
    if "deck.js" in files:
        # Keep a single source copy of bundled music. User-selected tracks
        # stay in Lively's private library and are never added to releases.
        for track in ("terrace.mp3", "last-train.mp3"):
            files["tracks/" + track] = (ROOT / "soundtrack" / track).read_bytes()
    target = PACKAGES / (folder.name + ".zip")
    with ZipFile(target, "w") as archive:
        for name, data in files.items():
            if name.endswith((".html", ".js", ".json", ".txt")):
                data = data.replace(b"\r\n", b"\n")
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    with ZipFile(target) as archive:
        if archive.testzip() is not None:
            raise ValueError(f"Damaged archive: {target}")
    print(target.name)


if __name__ == "__main__":
    PACKAGES.mkdir(exist_ok=True)
    projects = sorted(p.parent for p in (ROOT / "wallpapers").glob("*/*/LivelyInfo.json"))
    if not projects or len({p.name for p in projects}) != len(projects):
        raise ValueError("Expected a non-empty collection with unique directory names")
    for project in projects:
        build(project)
