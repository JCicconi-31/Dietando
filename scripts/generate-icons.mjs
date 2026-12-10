// Rigenera le icone dell'app (PWA, apple-touch, favicon) dal marchio "piatto a spicchi".
// Uso: node scripts/generate-icons.mjs   (serve Playwright con Chromium installato)
// Il disegno deve restare allineato a src/components/ui/Logo.tsx.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)("playwright");

const COLORS = { tile: "#1f4a37", plate: "#f2f4ee", seg: "#9fcbb0", now: "#f7931e", leaf: "#8fd1ae" };

/** Contenuto del marchio su viewBox 0 0 40 40, senza la piastrella di fondo. */
function markBody(c = COLORS) {
  const plate =
    `<path d="M25.2 12.2C25.4 6.6 29.4 3.4 35 3.9C35.2 9.4 31.2 12.8 25.2 12.2Z" fill="${c.leaf}"/>` +
    `<circle cx="20" cy="21.6" r="12.8" fill="${c.plate}"/>`;
  const wedges = [
    "M20 21.6L20 12A9.6 9.6 0 0 1 29.13 18.63Z",
    "M20 21.6L29.13 18.63A9.6 9.6 0 0 1 25.64 29.37Z",
    "M20 21.6L25.64 29.37A9.6 9.6 0 0 1 14.36 29.37Z",
    "M20 21.6L14.36 29.37A9.6 9.6 0 0 1 10.87 18.63Z",
    "M20 21.6L10.87 18.63A9.6 9.6 0 0 1 20 12Z",
  ]
    .map((d, i) => {
      const fill = i === 0 ? c.now : c.seg;
      return `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round"/>`;
    })
    .join("");
  const cuts =
    `<path d="M20 21.6L20 11M20 21.6L30.08 18.32M20 21.6L26.23 30.17M20 21.6L13.77 30.17M20 21.6L9.92 18.32" stroke="${c.plate}" stroke-width="2.3" stroke-linecap="round"/>` +
    `<circle cx="20" cy="21.6" r="2.1" fill="${c.plate}"/>`;
  return plate + wedges + cuts;
}

/** maskable: piastrella a tutta area e marchio ridotto nella zona sicura. */
function iconSvg(size, { maskable = false, rounded = true } = {}) {
  const bg =
    maskable || !rounded
      ? `<rect width="40" height="40" fill="${COLORS.tile}"/>`
      : `<rect width="40" height="40" rx="11" fill="${COLORS.tile}"/>`;
  const body = maskable
    ? `<g transform="translate(20 20) scale(0.78) translate(-20 -20)">${markBody()}</g>`
    : markBody();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">${bg}${body}</svg>`;
}

async function render(page, svg, size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  return page.locator("svg").screenshot({ omitBackground: true });
}

/** ICO con immagini PNG RGBA (il formato che Next.js accetta per favicon.ico). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

mkdirSync("public/icons", { recursive: true });
writeFileSync("public/icons/icon.svg", iconSvg(512).replace(' width="512" height="512"', "") + "\n");

const browser = await chromium.launch();
const page = await browser.newPage();
const out = [
  ["public/icons/icon-192.png", 192, {}],
  ["public/icons/icon-512.png", 512, {}],
  ["public/icons/icon-maskable-192.png", 192, { maskable: true }],
  ["public/icons/icon-maskable-512.png", 512, { maskable: true }],
  // iOS arrotonda gli angoli da sé: piastrella piena
  ["public/icons/apple-touch-icon.png", 180, { rounded: false }],
];
for (const [file, size, opts] of out) writeFileSync(file, await render(page, iconSvg(size, opts), size));
const fav = [];
for (const size of [16, 32, 48]) fav.push({ size, data: await render(page, iconSvg(size), size) });
writeFileSync("src/app/favicon.ico", ico(fav));
await browser.close();
console.log("Icone rigenerate.");
