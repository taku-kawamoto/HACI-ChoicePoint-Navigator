"""Rebuild the optional small sheet font with fonttools==4.69.1 from the pinned TrueType source."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
folder = root / "src/enterprise/fonts"
font = TTFont(folder / "BIZUDPGothic-Regular.ttf", recalcTimestamp=False)
# A compact, frozen alphabet for the published vocabulary. Other supported text uses the full font.
alphabet = (folder / "learning-alphabet.txt").read_text(encoding="utf-8")
options = subset.Options()
options.name_IDs = ["*"]
compiler = subset.Subsetter(options=options)
compiler.populate(text=alphabet)
compiler.subset(font)
for name in font["name"].names:
    replacements = {1: "HACI Learning Sans", 4: "HACI Learning Sans Regular",
                    6: "HACILearningSans-Regular", 16: "HACI Learning Sans"}
    if name.nameID in replacements:
        name.string = replacements[name.nameID].encode(name.getEncoding())
font.save(folder / "HACILearningSans-Regular.ttf")
