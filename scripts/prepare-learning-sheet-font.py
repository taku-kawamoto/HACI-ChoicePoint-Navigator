"""Rebuild the optional small sheet font with fonttools==4.69.1 from the pinned TrueType source."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
folder = root / "src/enterprise/fonts"
font = TTFont(folder / "BIZUDPGothic-Regular.ttf", recalcTimestamp=False)
# A compact, frozen alphabet for the published vocabulary. Other supported text uses the full font.
alphabet_file = folder / "learning-alphabet.txt"
alphabet = set(alphabet_file.read_text(encoding="utf-8").strip("\n"))
# Include every character used by the published PDF vocabulary. Free text and
# uncommon approved names outside this repertoire still select the full font.
for source in ("learningPdf.ts", "learningSheet.ts", "sheetPreview.ts", "assets.ts", "cycles.ts", "scenarios.ts", "choices.ts"):
    alphabet.update(char for char in (folder.parent / source).read_text(encoding="utf-8") if char.isprintable())
# Do not advertise code points for which the licensed source has no glyph.
source_coverage = set(font.getBestCmap())
alphabet = "".join(sorted(char for char in alphabet if ord(char) in source_coverage))
alphabet_file.write_text(alphabet + "\n", encoding="utf-8")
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
