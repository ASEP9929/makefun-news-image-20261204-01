// The World Today — one image summing up Friday 4 December 2026.
// Pure Node, zero dependencies, no network, no clock, no randomness:
// the same run always writes the same bytes to /output/entry.png.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
const PAPER: RGB = [246, 241, 229];
const INK: RGB = [26, 26, 26];
const NAVY: RGB = [20, 33, 61];
const RED: RGB = [179, 32, 44];
const BLUE: RGB = [31, 78, 121];
const GOLD: RGB = [201, 162, 39];
const ORANGE: RGB = [224, 123, 57];
const TEAL: RGB = [15, 118, 110];
const SKY: RGB = [223, 232, 238];
const SMOKE: RGB = [154, 160, 166];
const WHITE: RGB = [250, 248, 242];

// ------------------------------------------------------------------- font
// Hand-written 5x7 bitmap glyphs, 7 rows of 5 cells each ("#" = on).
type Glyph = string[];
const FONT: Record<string, Glyph> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", "..##.", "..##.", "...#."],
  "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "...#."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "%": ["##..#", "##..#", "...#.", "..#..", ".#...", "#..##", "#..##"],
  "&": [".###.", "#...#", "#...#", ".#.#.", "#.#..", "#..#.", ".##.#"],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "\u2022": [".....", ".....", ".###.", ".###.", ".###.", ".....", "....."],
  "\u2014": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
};
type RGB = [number, number, number];

function glyphOf(ch: string): Glyph {
  const g = FONT[ch];
  if (g) return g;
  if (ch === "\u2019") return FONT["'"];
  if (ch === "\u2013") return FONT["-"];
  return FONT[" "];
}

// ----------------------------------------------------------------- canvas
class Canvas {
  w: number;
  h: number;
  buf: Buffer;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.buf = Buffer.alloc(w * h * 3);
  }
  px(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }
  fill(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
    }
  }
  frame(x: number, y: number, w: number, h: number, c: RGB, t: number): void {
    this.fill(x, y, w, t, c);
    this.fill(x, y + h - t, w, t, c);
    this.fill(x, y, t, h, c);
    this.fill(x + w - t, y, t, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.px(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }
  disc(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.px(x, y, c);
      }
    }
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      this.px(Math.round(cx + rx * Math.cos(rad)), Math.round(cy + ry * Math.sin(rad)), c);
    }
  }
  textWidth(s: string, scale: number): number {
    if (s.length === 0) return 0;
    return s.length * 6 * scale - scale;
  }
  text(s: string, x: number, y: number, scale: number, c: RGB): void {
    let cx = x;
    for (const ch of s) {
      const g = glyphOf(ch);
      for (let r = 0; r < 7; r++) {
        for (let col = 0; col < 5; col++) {
          if (g[r][col] === "#") {
            this.fill(cx + col * scale, y + r * scale, scale, scale, c);
          }
        }
      }
      cx += 6 * scale;
    }
  }
  textCentered(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.text(s, cx - Math.floor(this.textWidth(s, scale) / 2), y, scale, c);
  }
  wrap(s: string, maxW: number, scale: number): string[] {
    const words = s.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const word of words) {
      const next = cur === "" ? word : cur + " " + word;
      if (this.textWidth(next, scale) <= maxW) {
        cur = next;
      } else {
        if (cur !== "") lines.push(cur);
        cur = word;
      }
    }
    if (cur !== "") lines.push(cur);
    return lines;
  }
}

// -------------------------------------------------------------- png encode
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w: number, h: number, rgb: Buffer): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolour
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0;
    rgb.copy(raw, y * (1 + w * 3) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------------ panels
function panel(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fill(x, y, w, h, WHITE);
  cv.frame(x, y, w, h, INK, 3);
}
function story(
  cv: Canvas,
  x: number,
  y: number,
  w: number,
  kicker: string,
  headline: string,
  deck: string,
  headScale: number,
): number {
  const pad = 18;
  let yy = y + 14;
  cv.text(kicker, x + pad, yy, 2, RED);
  yy += 22;
  const headLines = cv.wrap(headline, w - pad * 2, headScale);
  for (const ln of headLines) {
    cv.text(ln, x + pad, yy, headScale, INK);
    yy += 7 * headScale + 6;
  }
  yy += 4;
  const deckLines = cv.wrap(deck, w - pad * 2, 2);
  for (const ln of deckLines) {
    cv.text(ln, x + pad, yy, 2, INK);
    yy += 7 * 2 + 5;
  }
  return yy;
}

// --------------------------------------------------------------- artwork
function kyivSkyline(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fill(x, y, w, h, SKY);
  // low sun glow behind the skyline, peeking above the rooftops
  cv.disc(x + Math.floor(w * 0.68), y + h - 140, 46, ORANGE);
  cv.disc(x + Math.floor(w * 0.68), y + h - 140, 30, GOLD);
  // smoke columns rising from two rooftops
  const smoke: [number, number, number][] = [
    [0.22, 0.28, 16],
    [0.24, 0.16, 12],
    [0.26, 0.06, 9],
    [0.52, 0.34, 13],
    [0.54, 0.22, 10],
  ];
  for (const [fx, fy, r] of smoke) {
    cv.disc(x + Math.floor(w * fx), y + Math.floor(h * fy), r, SMOKE);
  }
  // buildings, deterministic heights
  const heights = [150, 96, 178, 120, 205, 88, 164, 132, 190, 104, 146, 118];
  const bw = Math.floor(w / heights.length);
  for (let i = 0; i < heights.length; i++) {
    const bh = heights[i];
    const bx = x + i * bw + 2;
    cv.fill(bx, y + h - bh, bw - 4, bh, NAVY);
    // lit windows: fixed pattern, no randomness
    for (let wy = y + h - bh + 12; wy < y + h - 12; wy += 18) {
      for (let wx = bx + 6; wx < bx + bw - 10; wx += 14) {
        if ((wx * 7 + wy * 13) % 5 < 2) cv.fill(wx, wy, 5, 6, GOLD);
      }
    }
  }
  cv.fill(x, y + h - 4, w, 4, INK);
}
function natoStar(cv: Canvas, cx: number, cy: number, r: number): void {
  cv.disc(cx, cy, r, NAVY);
  cv.disc(cx, cy, Math.floor(r * 0.82), WHITE);
  // four-point compass star
  cv.line(cx, cy - r + 4, cx, cy + r - 4, NAVY);
  cv.line(cx - r + 4, cy, cx + r - 4, cy, NAVY);
  cv.line(cx - Math.floor(r * 0.45), cy - Math.floor(r * 0.45), cx + Math.floor(r * 0.45), cy + Math.floor(r * 0.45), NAVY);
  cv.line(cx + Math.floor(r * 0.45), cy - Math.floor(r * 0.45), cx - Math.floor(r * 0.45), cy + Math.floor(r * 0.45), NAVY);
  cv.disc(cx, cy, Math.floor(r * 0.16), RED);
}
function satellite(cv: Canvas, cx: number, cy: number): void {
  // small satellite on a tight orbit ring, tucked in the panel corner
  cv.ellipse(cx, cy, 55, 16, GOLD);
  cv.fill(cx - 10, cy - 7, 20, 14, NAVY);
  cv.fill(cx - 38, cy - 4, 26, 8, BLUE);
  cv.fill(cx + 12, cy - 4, 26, 8, BLUE);
  cv.line(cx - 38, cy, cx - 10, cy, WHITE);
  cv.line(cx + 10, cy, cx + 38, cy, WHITE);
  cv.disc(cx + 44, cy - 12, 4, RED);
}
function sunWaves(cv: Canvas, x: number, y: number, w: number, h: number): void {
  const cx = x + Math.floor(w / 2);
  const cy = y + 34;
  for (let a = 0; a < 12; a++) {
    const rad = (a * 30 * Math.PI) / 180;
    cv.line(
      Math.round(cx + 30 * Math.cos(rad)),
      Math.round(cy + 30 * Math.sin(rad)),
      Math.round(cx + 42 * Math.cos(rad)),
      Math.round(cy + 42 * Math.sin(rad)),
      GOLD,
    );
  }
  cv.disc(cx, cy, 26, ORANGE);
  for (let row = 0; row < 3; row++) {
    const wy = y + 78 + row * 14;
    for (let xx = x + 8; xx < x + w - 8; xx += 4) {
      const off = Math.round(5 * Math.sin((xx - x) / 16 + row * 2));
      cv.px(xx, wy + off, BLUE);
      cv.px(xx, wy + off + 1, BLUE);
    }
  }
  void h;
}
function nobelMedal(cv: Canvas, cx: number, cy: number): void {
  cv.line(cx - 16, cy - 52, cx - 4, cy - 22, RED);
  cv.line(cx + 16, cy - 52, cx + 4, cy - 22, RED);
  cv.line(cx - 16, cy - 52, cx - 4, cy - 22, RED);
  cv.disc(cx, cy, 26, GOLD);
  cv.disc(cx, cy, 20, [232, 196, 90]);
  cv.text("N", cx - 15, cy - 17, 5, NAVY);
}
function uaeFlag(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.fill(x, y, 26, h, RED);
  const stripe = Math.floor((h + 2) / 3);
  cv.fill(x + 26, y, w - 26, stripe, [0, 122, 61]);
  cv.fill(x + 26, y + stripe, w - 26, stripe, WHITE);
  cv.fill(x + 26, y + stripe * 2, w - 26, h - stripe * 2, INK);
  cv.frame(x, y, w, h, INK, 2);
}

// -------------------------------------------------------------------- page
function build(): Canvas {
  const cv = new Canvas(W, H);
  cv.fill(0, 0, W, H, PAPER);

  // Masthead
  cv.fill(24, 24, 976, 122, NAVY);
  cv.textCentered("THE WORLD TODAY", 512, 42, 6, WHITE);
  cv.textCentered("FRIDAY 4 DECEMBER 2026", 512, 100, 3, GOLD);
  cv.fill(24, 152, 976, 5, GOLD);

  // Lead: Kyiv
  panel(cv, 24, 168, 572, 388);
  kyivSkyline(cv, 27, 171, 566, 196);
  story(
    cv,
    24,
    368,
    572,
    "LEAD STORY \u2022 UKRAINE",
    "KYIV HIT AGAIN",
    "RUSSIAN MISSILE STRIKE ON A SHOPPING CENTRE KILLS FOUR \u2014 THIRD DAY OF DAYTIME ATTACKS ON THE CAPITAL",
    5,
  );

  // Right column: NATO
  panel(cv, 620, 168, 380, 184);
  natoStar(cv, 970, 184, 10);
  story(
    cv,
    620,
    168,
    380,
    "DIPLOMACY \u2022 BRUSSELS",
    "NATO WARNS THE WAR COULD SPREAD",
    "RUBIO TELLS ALLIES: MOSCOW'S WAR MAY NOT STOP AT UKRAINE",
    3,
  );

  // Right column: space weapon
  panel(cv, 620, 372, 380, 184);
  satellite(cv, 935, 398);
  story(
    cv,
    620,
    372,
    380,
    "SPACE \u2022 PENTAGON",
    "CHINA TESTED A SPACE WEAPON",
    "TEST IN LOW-EARTH ORBIT IN LATE OCTOBER, US SAYS",
    3,
  );

  // Bottom row: climate
  panel(cv, 24, 576, 312, 308);
  story(
    cv,
    24,
    576,
    312,
    "CLIMATE \u2022 UNITED NATIONS",
    "STRONGEST EL NINO ON RECORD",
    "UN: RECORD EVENT SET TO PEAK IN DECEMBER-JANUARY",
    3,
  );
  sunWaves(cv, 44, 792, 272, 72);

  // Bottom row: Nobel
  panel(cv, 356, 576, 312, 308);
  story(
    cv,
    356,
    576,
    312,
    "NORWAY \u2022 OSLO",
    "NOBEL CHAIR TO CHANGE HANDS",
    "LABOUR NAMES STURLA STALSETT TO SUCCEED JORGEN WATNE FRYDNES",
    3,
  );
  nobelMedal(cv, 512, 828);

  // Bottom row: Sudan Quad
  panel(cv, 688, 576, 312, 308);
  story(
    cv,
    688,
    576,
    312,
    "SUDAN \u2022 DIPLOMACY",
    "UAE QUITS SUDAN QUAD",
    "ABU DHABI LEAVES THE GROUP SEEKING PEACE IN SUDAN",
    3,
  );
  uaeFlag(cv, 716, 800, 256, 60);

  // Footer ticker
  cv.fill(24, 904, 976, 96, NAVY);
  const tick = [
    "ALSO: UN SEEKS $2.8BN FOR THE HORN OF AFRICA \u2014 INDIA PASSES WOMEN'S BILLS",
    "M5.5 QUAKE IN TURKEY'S CORUM \u2014 GUKESH DRAWS GAME 7 \u2014 HUANG GRILLED IN SENATE",
    "SAUDI AIR DEFENCE STOPS HOUTHI MISSILE AIMED AT RIYADH",
  ];
  let ty = 918;
  for (const ln of tick) {
    cv.text(ln, 44, ty, 2, WHITE);
    ty += 26;
  }
  return cv;
}

function main(): void {
  const out = process.env.OUTPUT_PATH ?? "/output/entry.png";
  const cv = build();
  const png = encodePNG(W, H, cv.buf);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, png);
  const sha = createHash("sha256").update(png).digest("hex");
  console.log(`wrote ${out} ${png.length} bytes sha256 ${sha}`);
}

main();
