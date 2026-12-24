# Skin Parade

[Mix two title searches](https://coolcode.ca/skinparade/) · [Open the title dataset](web/data/skins.json)

<!-- coolcode:guide -->
Try Team Fortress and Half Life in the Winamp collection. Five titles match the first search and 44 match the second. Pick the 2019 bars to see which ones entered the archive that year. Save a few records to a playlist, then export the links before you close the tab.
<!-- /coolcode:guide -->

## What is counted

The [Internet Archive Winamp Skins collection](https://archive.org/details/winampskins) returned 106,369 unique identifiers on 24 December 2026. Each identifier counts once. A single record can be a pack and two uploads can refer to the same design. The UTC publication day describes the archive entry. It cannot tell us how popular a design was or when its creator made it. Charts skip empty years. The two columns for a year have one common linear scale, with a two-pixel minimum for positive values. The numbers above them give the exact counts.

The JSON rows give the identifier, title with the common “Winamp Skin: ” prefix removed, and UTC publicdate day. Matching folds case and accents, collapses punctuation and underscores, and searches for a substring. Each channel counts all its matches. The combined list removes repeated identifiers. Community titles may include mature material. An archive link opens the source record. The site hosts no skin files, screenshots or software.

For the colour sampler, scripts/swatches.json contains only counts from 13 public archive JPEG thumbnails. Each pair has an RGB hex value and a pixel count. To repeat the measurement with Pillow, open the thumbnail at https://archive.org/services/img/ followed by the identifier. Convert to RGB, call quantize(6), read getpalette() and map each entry in sorted(getcolors(), reverse=True) to its RGB triplet and pixel count. A later thumbnail or quantizer can differ. Compression and the six-colour limit affect the result. The sampler is independent of text search.

## Reproduction

Use an empty cache for a new capture, or a complete stored set of page files to reproduce the same edition. The scraper uses the Internet Archive search API with collection:winampskins, requesting identifier, title, publicdate and item_size in pages of 10,000. Item sizes include other files, so they are discarded. The collector checks the first total, repeated IDs and cursors, sampled identifiers, dates and complete pagination. It refuses to overwrite existing files. Keep the previous edition in Git, review changes to the coverage and examples, update tests and labels, then replace the public index.

    python scripts/collect.py ../capture YYYY-MM-DD ../candidate.json
    python -m unittest discover -s tests
    node --test tests/*.test.mjs
    python scripts/build.py
    python tests/browser_smoke.py

The static build uses Python's standard library. Browser checks require Playwright and Chromium. Searches, exports and playlists run in memory. The URL fragment contains the two title searches, optional channel filter and publication year. It excludes the playlist.

## Configuration and publishing

Edit [settings.json](web/data/settings.json) to add a pair of title searches, choose a sample identifier from the palette data, or set a positive page size and playlist limit. The first pair opens by default. The tests exercise both starter presets and a custom pair. After checking the static build, push the changes to main. The Pages workflow tests the app and publishes dist. Check the shared search and the project report link on the published page.
