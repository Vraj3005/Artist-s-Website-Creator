// Original synthetic prints. Rebuild from the root after npm ci.
const sharp = require("../../node_modules/sharp");
const ink = "#161923",
  ivory = "#fff1cd",
  red = "#ff4824",
  blue = "#233fdc",
  gold = "#ffcb22",
  pink = "#ffaece";
const p = (c, d) => `<path fill="${c}" d="${d}"/>`,
  e = (c, x, y, w, h = w) =>
    `<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${w}" ry="${h}"/>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const eye = (x, y) =>
  e(gold, x, y, 75) + e(ink, x, y, 42) + e(ivory, x + 12, y - 18, 10);
const work = {
  tulip: [
    pink,
    p(ink, "M207 630 Q310 410 188 235L212 233Q346 407 230 630") +
      p(
        blue,
        "M242 580Q-24 544 24 312Q187 332 242 580M218 612Q228 346 477 301Q487 532 218 612",
      ) +
      p(
        red,
        "M44 116 Q119 117 158 144L152 45L238 126L320 25L325 135L418 62Q446 301 254 331Q87 344 44 116",
      ) +
      many(7, (i) =>
        p(
          ink,
          `M${106 + i * 39} ${170 - 30 * Math.sin(i)} q-9 15 -5 32 q17 -16 5 -32`,
        ),
      ) +
      e(ivory, 416, 214, 28),
  ],
  fish: [
    blue,
    e("#13279c", 244, 345, 224, 179) +
      p(
        ivory,
        "M35 286Q170 62 379 252L476 137L455 301L484 417L368 338Q175 504 35 286",
      ) +
      p(ink, "M171 154L312 78L315 207M202 390L318 444L306 377") +
      many(6, (i) =>
        p(
          ink,
          `M${145 + i * 36} ${178 + Math.pow(i - 2, 2) * 6} q-60 105 3 ${211 - Math.pow(i - 2, 2) * 8} q-29 -99 19 -198`,
        ),
      ) +
      e(red, 98, 270, 28) +
      e(ink, 98, 270, 15) +
      many(12, (i) => e(pink, 30 + i * 39, 501 + Math.sin(i) * 18, 8)),
  ],
  lemon: [
    "#a1cba4",
    p(
      ink,
      "M313 -25 Q233 86 173 229L185 245L270 100Q295 170 319 337L332 345Q340 190 286 78L334 -21",
    ) +
      p(
        "#004839",
        "M269 97Q131 -46 11 57Q115 168 269 97M304 176Q470 7 496 52Q473 211 304 176M301 278Q154 344 194 566Q329 464 301 278",
      ) +
      '<g transform="rotate(31 130 276)">' +
      e(gold, 130, 276, 103, 146) +
      e(gold, 130, 139, 20) +
      e(gold, 130, 414, 21) +
      "</g>" +
      '<g transform="rotate(-24 365 425)">' +
      e(gold, 365, 425, 108, 133) +
      e(gold, 365, 299, 21) +
      e(gold, 365, 554, 20) +
      "</g>" +
      many(
        30,
        (i) =>
          e(ink, 55 + ((i * 19) % 40), 245 + ((i * 31) % 83), 2) +
          e(ink, 410 + ((i * 19) % 40), 420 + ((i * 31) % 73), 2),
      ),
  ],
  owl: [
    gold,
    p(ink, "M30 35L152 94Q247 69 347 91L467 30L456 610H46Z") +
      e(blue, 250, 471, 176, 163) +
      many(4, (j) =>
        many(4, (i) =>
          p(ink, `M${100 + i * 78} ${393 + j * 55}q32 29 66 0q-27 84 -66 0`),
        ),
      ) +
      e(ivory, 155, 214, 112) +
      e(ivory, 345, 214, 112) +
      eye(155, 214) +
      eye(345, 214) +
      p(red, "M209 279L290 279L250 360Z"),
  ],
  bird: [
    red,
    e(gold, 373, 91, 70) +
      p(
        ink,
        "M16 595 L137 351Q124 159 199 112Q272 65 343 154L423 128L358 203L431 239L345 228Q466 467 269 491L291 608H270L238 494L208 610H184L204 489Z",
      ) +
      e(ivory, 292, 153, 15) +
      e(ink, 296, 150, 6) +
      p(pink, "M87 520Q139 223 269 290Q329 410 87 520") +
      many(5, (i) =>
        p(ink, `M${107 + i * 12} ${489 - i * 26}l130 -111q-48 71 -130 111`),
      ),
  ],
};
(async () => {
  for (const [name, [bg, shapes]] of Object.entries(work)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1080" viewBox="0 0 500 600"><rect width="500" height="600" fill="${bg}"/>${shapes}</svg>`;
    const raw = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
    let seed = 42;
    for (let i = 0; i < raw.length; i += 3) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = (seed / 4294967296 - 0.5) * 24;
      for (let j = i; j < i + 3; j++)
        raw[j] = Math.max(0, Math.min(255, raw[j] + grain));
    }
    for (const width of [400, 900])
      await sharp(raw, { raw: { width: 900, height: 1080, channels: 3 } })
        .resize(width)
        .webp({ quality: 76 })
        .toFile(
          `production/public/studies/${name}${width === 400 ? "-400" : ""}.webp`,
        );
  }
})();
