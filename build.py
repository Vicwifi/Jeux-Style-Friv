"""Construit la version autonome du jeu à partir de ses sources."""
from base64 import b64encode
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT
SCRIPTS = (
    "game.js", "art.js", "characters.js", "biome-art.js",
    "polar-art.js", "worlds.js", "feedback.js", "input.js",
)

def build():
    scripts = "\n".join((SRC / name).read_text(encoding="utf-8") for name in SCRIPTS)
    art = b64encode((SRC / "atlas.jpg").read_bytes()).decode("ascii")
    css = (SRC / "atlas.css").read_text(encoding="utf-8")
    css += "\n:root{--atlas-img:url(data:image/jpeg;base64," + art + ")}"
    template = (SRC / "shell.html").read_text(encoding="utf-8")
    html = template.replace("/*ATLAS_CSS*/", css).replace("/*GAME*/", scripts)
    (ROOT / "index.html").write_text(html, encoding="utf-8")

if __name__ == "__main__":
    build()
