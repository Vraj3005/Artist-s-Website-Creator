// Original synthetic print series. All drawing coordinates in a 900 × 1080 studio.
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
for (let k = process.argv.includes("--rooms") ? 11 : 0; k < 12; k++)
  for (let v = 0; v < 5; v++) {
    let seed = 100 + k * 50 + v,
      rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const r = (x, y, w, h, c) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      c +
      '"/>';
    const e = (x, y, w, h, c) =>
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      w +
      '" ry="' +
      h +
      '" fill="' +
      c +
      '"/>';
    const p = (d, c) => '<path d="' + d + '" fill="' + c + '"/>';
    const ink = "#141513",
      cream = "#f4dfb0",
      a = ["#ec4920", "#1450ba", "#f9af1c", "#336650", "#eb8396"][v],
      b = ["#192d50", "#d0bdf8", "#ba2630", "#dcab75", "#4c2036"][v];
    let sky = "url(#sky)",
      metal = "url(#metal)",
      shade = "url(#shade)";
    let fig = [
      () =>
        r(0, 0, 900, 1080, "#dfceb0") +
        many(5, (i) =>
          p(
            "M0 " +
              (280 + i * 145) +
              " Q410 " +
              (700 * rand() + i * 95) +
              " 900 " +
              (180 + i * 160) +
              " V1080 H0Z",
            [cream, a, "#924631", b, ink][i],
          ),
        ) +
        e(300 + v * 80, 250, 115, 115, a) +
        many(340, (i) =>
          r(
            rand() * 900,
            rand() * 1080,
            rand() * 110,
            rand() * 2,
            rand() > 0.5 ? "#ffffff50" : "#20150960",
          ),
        ),
      () =>
        r(0, 0, 900, 1080, b) +
        many(
          7,
          (i) =>
            '<g transform="rotate(' +
            i * 51 +
            ' 460 500)">' +
            e(460, 260, 110, 240, a) +
            "</g>",
        ) +
        e(455, 500, 185, 185, cream) +
        e(415, 450, 13, 36, ink) +
        e(510, 450, 13, 36, ink) +
        p("M360 530 Q445 665 565 520 Q450 590 360 530", ink) +
        p("M0 980 Q550 610 900 900 V1080 H0", a) +
        e(160, 876, 128, 52, "#97ba61"),
      () =>
        r(0, 0, 900, 1080, sky) +
        e(660 - v * 94, 456, 92, 92, "#fff1c0") +
        many(8, (i) =>
          p(
            "M-15 " +
              (450 + i * 77) +
              many(
                85,
                (j) =>
                  " L" +
                  j * 12 +
                  " " +
                  (460 + i * 77 + 90 * Math.sin(j / 17 + i + v) + rand() * 14),
              ) +
              " V1080 H0Z",
            "hsl(206,32%," + (54 - i * 7) + "%)",
          ),
        ) +
        many(90, () =>
          r(rand() * 900, 710 + rand() * 370, rand() * 55, 2, "#fff2"),
        ),
      () =>
        r(0, 0, 900, 1080, "#dfd6ca") +
        e(496, 1041, 410, 22, "#8e796a") +
        p("M450 260 L410 100 H500 L506 245 L640 327 L300 359Z", "#7a4534") +
        e(446, 140, 73, 101, "#a36346") +
        p(
          "M355 175 Q313 0 477 24 Q580 48 510 199 L478 101 Q455 173 355 175",
          ink,
        ) +
        many(115, (i) =>
          p(
            "M" +
              (193 + i * 4.6) +
              " 278 Q450 530 " +
              (65 + i * 7) +
              " 1005 L" +
              (73 + i * 7) +
              " 1012 Q450 524 " +
              (202 + i * 4.6) +
              " 278",
            "hsl(" +
              (v * 60 + 355) +
              ",81%," +
              (32 + 15 * Math.sin(i * 0.44)) +
              "%)",
          ),
        ),
      () =>
        r(0, 0, 900, 1080, sky) +
        many(6, (i) => e(440, 650, 520 - i * 79, 640 - i * 84, i % 2 ? b : a)) +
        r(0, 685, 900, 395, shade) +
        p("M438 655 L" + (70 + v * 150) + " 1080 H555 L464 655Z", cream) +
        e(452, 561, 18, 19, ink) +
        r(434, 581, 36, 110, ink),
      () =>
        r(0, 0, 900, 1080, cream) +
        many(
          20,
          (i) =>
            '<g transform="translate(' +
            rand() * 8 +
            " " +
            rand() * 10 +
            ')"><path d="M10 908 Q205 20 572 ' +
            (391 + v * 45) +
            ' Q599 5 853 188 L610 467 Q830 770 60 977Z M199 830 L33 140 350 470 M500 610L837 993" fill="none" stroke="#36363233" stroke-width="2"/></g>',
        ) +
        e(573, 364 + v * 45, 18, 18, ink) +
        e(308, 819, 181, 52, a),
      () =>
        r(0, 0, 900, 1080, a) +
        many(
          5,
          (i) =>
            '<g transform="translate(' +
            (i % 2 ? 120 : 0) +
            " " +
            i * 217 +
            ')">' +
            p(
              "M0 211L170 0H300L120 211 M160 211L330 0H460L280 211 M320 211L490 0H620L440 211",
              ink,
            ) +
            e(695, 106, 106, 106, cream) +
            "</g>",
        ),
      () =>
        r(0, 0, 900, 1080, "#c7d5d4") +
        r(0, 725, 900, 400, "#bba993") +
        many(
          3,
          (i) =>
            '<g transform="translate(' +
            (i * 85 + v * 8) +
            " " +
            i * 182 +
            ')">' +
            p("M10 345L398 123 723 258V487H10Z", shade) +
            p("M10 345L398 123V396L10 517Z", "#faf0d9") +
            many(12, (j) => r(410 + j * 26, 181 + j * 10, 15, 180, ink)) +
            "</g>",
        ),
      () =>
        r(0, 0, 900, 1080, "#dbd4c7") +
        e(486, 938, 369, 35, "#aa9d89") +
        r(150, 788, 601, 161, shade) +
        many(89, (i) =>
          e(
            433 + 128 * Math.sin(i * 0.067 + v),
            795 - 7 * i,
            175 + 58 * Math.sin(i * 0.12),
            73,
            metal,
          ),
        ),
      () =>
        r(0, 0, 900, 1080, ink) +
        many(
          120,
          (i) =>
            '<g transform="rotate(' +
            (i * 3 + v * 31) +
            ' 450 540)">' +
            e(
              450,
              266 + 78 * Math.sin(i * 0.15),
              10 + rand() * 20,
              120 + rand() * 90,
              "hsl(" + (180 + i * 1.4 + v * 44) + ",93%,65%)",
            ) +
            "</g>",
        ),
      () =>
        r(0, 0, 900, 1080, b) +
        many(48, (i) =>
          e(
            450 + 257 * Math.sin(i * 0.11 + v),
            180 + i * 16,
            155,
            110,
            i % 3 ? metal : a,
          ),
        ),
      () =>
        r(0, 0, 900, 1080, "#c6a278") +
        p("M0 810H900V1080H0", shade) +
        e(540, 387, 281, 290, sky) +
        r(260, 386, 559, 424, sky) +
        many(19, (i) => r(i * 13, 0, 7, 810, "#603621")) +
        p("M300 811L850 811L528 1080H0", "#fff0c1") +
        r(380, 655, 358, 239, b) +
        e(546, 655, 226, 59, a) +
        e(630, 645, 64, 100, shade) +
        r(589, 513, 79, 97, shade),
    ][k]();
    if (k === 11 && v > 0) {
      const wall = r(0, 0, 900, 1080, "#e3c7a8") + r(0, 844, 900, 236, shade);
      fig = [
        null,
        wall +
          r(450, 0, 5, 355, ink) +
          e(450, 354, 215, 71, metal) +
          r(340, 700, 218, 277, "#522618") +
          e(450, 691, 396, 83, shade) +
          e(445, 662, 99, 46, "#f3e1bd"),
        wall +
          r(160, 55, 568, 675, sky) +
          r(220, 54, 16, 673, cream) +
          p("M0 1080L280 725H728L580 1080", cream) +
          r(83, 722, 744, 174, "#694027") +
          r(73, 672, 766, 82, "#eee3bd") +
          e(320, 600, 90, 97, "#b86745"),
        wall +
          r(0, 180, 900, 783, shade) +
          many(37, (i) => r(25 * i, 190, 15, 748, "#693920")) +
          r(0, 556, 900, 10, ink) +
          e(674, 393, 51, 51, metal) +
          e(674, 699, 51, 51, metal),
        r(0, 0, 900, 1080, "#d19a6d") +
          e(432, 613, 384, 413, "#943c27") +
          r(70, 71, 480, 437, shade) +
          r(332, 116, 536, 524, "#f7e7cd") +
          many(133, (i) => r(332, 116 + 4 * i, 535, 1, "#bba793")) +
          e(633, 750, 113, 116, metal),
      ][v];
    }
    let svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1080"><defs>' +
      [
        ["sky", "#234462", v % 2 ? "#b4d5df" : "#ffb283", "#ffe5c7"],
        ["metal", "#291c0a", "#ebdfae", "#635336"],
        ["shade", "#392e28", "#936e54", "#c09376"],
      ]
        .map(
          ([id, x, y, z]) =>
            '<linearGradient id="' +
            id +
            '" x2="' +
            (id === "sky" ? 0 : 1) +
            '" y2="' +
            (id === "sky" ? 1 : 0) +
            '"><stop stop-color="' +
            x +
            '"/><stop offset=".55" stop-color="' +
            y +
            '"/><stop offset="1" stop-color="' +
            z +
            '"/></linearGradient>',
        )
        .join("") +
      "</defs>" +
      fig +
      "</svg>";
    let data = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
    for (let i = 0; i < data.length; i += 3) {
      let grain = (rand() - 0.5) * (k === 0 ? 43 : 17);
      for (let j = i; j < i + 3; j++)
        data[j] = Math.min(255, Math.max(0, data[j] + grain));
    }
    await sharp(data, { raw: { width: 900, height: 1080, channels: 3 } })
      .webp({ quality: 83 })
      .toFile("apps/product/plates/" + k + "-" + v + ".webp");
  }
