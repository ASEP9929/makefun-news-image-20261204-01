# SPEC — news-image-20261204: The World Today, Friday 4 December 2026

## Goal
One 1024x1024 PNG that sums up the world news of Friday 4 December 2026 as a
newspaper front page. An AI judge compares images pairwise; the image itself
must carry the news, so every story is headline + deck text drawn into the
picture, not hidden in metadata.

## Stories (all real, reported on 4 December 2026)
1. **LEAD — Kyiv hit again.** A Russian missile strike on a shopping centre
   in Kyiv's Obolon district killed four people, on a third consecutive day
   of daytime attacks; the city's opera house was also damaged.
2. **NATO warning.** US Secretary of State Marco Rubio told NATO foreign
   ministers in Brussels that Russia's war in Ukraine could spread to other
   countries; allies disagreed over intercepting Russian missiles and drones
   over Ukraine.
3. **Space weapon.** US officials said China tested a space-based weapon in
   low-Earth orbit in late October, the Pentagon confirmed with few details.
4. **Record El Nino.** The UN said the strongest El Nino ever recorded is
   set to peak in December-January.
5. **Nobel chair.** Norway's Labour Party nominated theologian Sturla
   Stalsett to replace Nobel Peace Prize committee chair Jorgen Watne
   Frydnes, whose term ends 31 December.
6. **UAE quits Sudan Quad.** The United Arab Emirates withdrew from the
   international grouping working on the Sudan conflict.
7. **Ticker (also 4 Dec):** UN seeks $2.8bn for hunger in the Horn of
   Africa; India passes women's reservation bills; M5.5 quake in Turkey's
   Corum province; Gukesh draws game 7 of the World Chess Championship in
   Geneva; Nvidia chief Jensen Huang grilled by the US Senate; Saudi air
   defences intercepted a Houthi missile headed for Riyadh on 3 December.

## Layout (1024 x 1024, newsprint)
- Masthead: navy band, "THE WORLD TODAY" + "FRIDAY 4 DECEMBER 2026".
- Lead panel (left, tall): Kyiv skyline silhouette with smoke columns and
  an orange glow; headline "KYIV HIT AGAIN" + deck.
- Right column, two panels: NATO compass-star panel; space panel with a
  satellite on an orbit ring.
- Bottom row, three panels: El Nino (sun over waves), Nobel (medal),
  Sudan Quad (UAE flag stripes).
- Footer ticker band: the "also" stories in one or two lines.

## Program
- `main.ts`, Node 22+, zero dependencies, no network, no randomness, no
  clock reads. All drawing is computed from constants in the file.
- A hand-written 5x7 bitmap font (A-Z, 0-9, punctuation) renders the text.
- PNG is encoded by hand: RGB, no interlace, filter 0, zlib level 9,
  no time chunks — so two runs produce byte-identical output.
- Output: `/output/entry.png` (or `$OUTPUT_PATH` when set, for local runs).

## Checks (local)
- `node main.ts` twice with different `$OUTPUT_PATH`; the two files must
  have equal sha256.
- PNG must be 1024x1024 and under 1 MiB.
- Read the picture: headlines legible, no text running off a panel edge.

## Run it
```sh
node main.ts
```
