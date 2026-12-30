/** Flat fruit art. One source for DOM icons, can labels and cut-fruit textures. */
const wrap = (id: string, defs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800"><defs>${defs}</defs>${body}</svg>`.replaceAll("@", id);

const spin = (n: number, fn: (i: number) => string, offset = 0) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${offset + (360 / n) * i} 100 100)">${fn(i)}</g>`).join("");

const strawberrySeeds = [
  [72, 84], [100, 78], [128, 84], [58, 104], [86, 104], [114, 104], [142, 104], [70, 126], [100, 128], [130, 126], [84, 148], [116, 148], [100, 168],
]
  .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="#FFE08A"/>`)
  .join("");

const berry = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y}) scale(${r / 40})"><circle r="40" fill="url(#@a)"/>` +
  `<path d="M0-19l5 9 10-3-3 10 9 6-10 4 1 11-9-5-8 7-3-11-11-1 6-9-6-9 11-1z" fill="#1E1452"/><circle r="5" fill="#5A4BC0"/>` +
  `<path d="M-28-14a32 32 0 0 1 16-16" stroke="#CFC4FF" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;

export const fruitSvgs = {
  strawberry: wrap(
    "sb",
    `<linearGradient id="@a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF4B6E"/><stop offset="1" stop-color="#D3123F"/></linearGradient>`,
    `<path d="M100 192C58 172 18 122 27 80c7-32 43-38 73-24 30-14 66-8 73 24 9 42-31 92-73 112z" fill="url(#@a)"/>${strawberrySeeds}` +
      `<path d="M42 84c3-13 11-19 21-20" stroke="#FFB3C4" stroke-width="8" stroke-linecap="round" fill="none"/>` +
      `<path d="M100 60C84 74 62 72 48 58c12-2 20-6 27-13-10-2-17-8-21-17 16-3 30 1 39 10-1-9 2-18 8-26 7 8 9 17 8 26 9-9 22-13 38-10-4 9-11 15-21 17 7 7 15 11 27 13-14 14-37 16-53 2z" fill="#4FB83A"/>`,
  ),
  hibiscus: wrap(
    "hb",
    `<radialGradient id="@a" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="92"><stop stop-color="#A80F5C"/><stop offset=".35" stop-color="#F0408F"/><stop offset="1" stop-color="#FF9CCB"/></radialGradient>`,
    spin(5, () => `<path d="M100 104C78 92 50 62 58 34c3-12 14-10 20-17 8-9 16-11 22-5 6-6 14-4 22 5 6 7 17 5 20 17 8 28-20 58-42 70z" fill="url(#@a)"/><path d="M100 88V36M96 80 80 44M104 80l16-36" stroke="#C81E74" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".55"/>`) +
      `<path d="M100 100 136 52" stroke="#FFE08A" stroke-width="7" stroke-linecap="round"/>` +
      [[136, 52], [128, 47], [142, 60], [124, 59], [136, 68], [146, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#FFC533"/>`).join("") +
      `<circle cx="100" cy="100" r="9" fill="#8C0B4B"/>`,
  ),
  mango: wrap(
    "mg",
    `<linearGradient id="@a" x1=".1" y1="0" x2=".9" y2="1"><stop stop-color="#FFD23F"/><stop offset=".5" stop-color="#FF9F1C"/><stop offset="1" stop-color="#F2503B"/></linearGradient>`,
    `<path d="M28 118C16 62 74 22 128 38c50 15 62 74 34 112-32 44-118 38-134-32z" fill="url(#@a)"/>` +
      `<path d="M48 104c-1-22 13-38 32-44" stroke="#FFF0B8" stroke-width="10" stroke-linecap="round" fill="none"/>` +
      `<path d="M126 40c2-10 0-17-5-24" stroke="#7A4B1E" stroke-width="7" stroke-linecap="round" fill="none"/>` +
      `<path d="M126 30c12-22 38-28 62-16-14 22-38 30-62 16z" fill="#4FB83A"/><path d="M130 28c16-8 32-12 48-12" stroke="#2F8A20" stroke-width="3" fill="none"/>`,
  ),
  passion: wrap(
    "pf",
    `<radialGradient id="@a"><stop stop-color="#FFB400"/><stop offset=".8" stop-color="#FFC533"/><stop offset="1" stop-color="#FFE48A"/></radialGradient>`,
    `<circle cx="100" cy="100" r="94" fill="#5A1E78"/><circle cx="100" cy="100" r="84" fill="#FFF3DC"/><circle cx="100" cy="100" r="70" fill="url(#@a)"/>` +
      spin(11, (i) => `<ellipse cx="100" cy="${i % 2 ? 46 : 52}" rx="12" ry="16" fill="#FF9A00" opacity=".55"/><ellipse cx="100" cy="${i % 2 ? 46 : 52}" rx="5.5" ry="9" fill="#2A1238"/><circle cx="98" cy="${i % 2 ? 42 : 48}" r="1.8" fill="#fff"/>`) +
      spin(6, () => `<ellipse cx="100" cy="78" rx="10" ry="13" fill="#FF9A00" opacity=".55"/><ellipse cx="100" cy="78" rx="5" ry="8" fill="#2A1238"/><circle cx="98" cy="75" r="1.6" fill="#fff"/>`, 16),
  ),
  blueberry: wrap(
    "bb",
    `<radialGradient id="@a" cx=".35" cy=".3" r=".8"><stop stop-color="#7F74EA"/><stop offset=".55" stop-color="#4338B0"/><stop offset="1" stop-color="#231866"/></radialGradient>`,
    `<path d="M112 52c16-30 44-38 72-28-12 28-42 40-72 28z" fill="#7ED957"/><path d="M118 48c18-10 34-15 52-17" stroke="#4FB83A" stroke-width="3" fill="none"/>` + berry(66, 80, 50) + berry(138, 98, 46) + berry(92, 146, 48),
  ),
  lime: wrap(
    "lm",
    "",
    `<circle cx="100" cy="100" r="94" fill="#4CAF2E"/><circle cx="100" cy="100" r="84" fill="#F4FFE3"/>` +
      spin(8, () => `<path d="M100 92 76 34c-2-6 1-9 6-11a60 60 0 0 1 36 0c5 2 8 5 6 11z" fill="#A6E85A"/><path d="M100 80 88 38M100 80l12-42M100 72V32" stroke="#D3F7A0" stroke-width="3" stroke-linecap="round"/>`),
  ),
} as const;

export type FruitName = keyof typeof fruitSvgs;
export const flavourFruits = {
  strawberry: ["strawberry", "hibiscus"],
  mango: ["mango", "passion"],
  blueberry: ["blueberry", "lime"],
} as const satisfies Record<string, readonly [FruitName, FruitName]>;

export const svgToDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
