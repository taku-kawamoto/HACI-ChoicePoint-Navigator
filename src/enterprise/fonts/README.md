# PDF typeface

Each sheet embeds a local TrueType font. The compact HACI Learning Sans font preserves the outlines in the published vocabulary. Additional characters select the full BIZ UDPGothic Regular font; text beyond its coverage refers the reader to the authorized on-screen record. This avoids runtime subsetting errors across PDF viewers.

Rebuild the compact file using `python scripts/prepare-learning-sheet-font.py` with fonttools 4.69.1. Its frozen vocabulary is in `learning-alphabet.txt`. Both files are licensed under SIL OFL 1.1.

Upstream is [Google Fonts, revision 214da10](https://github.com/google/fonts/tree/214da10a99e5a6d390cb7465c4bd217f4d3f41ce/ofl/bizudpgothic). The unchanged font's SHA-256 is `258d7156c165f2ff774b6efee637c22c3b950de0d8a10e501137061bc8085d01`. See [SIL Open Font License 1.1](OFL.txt). At runtime the pinned `pdf-lib` and `@pdf-lib/fontkit` packages shape the text and embed the selected font under their distributed MIT licenses.
