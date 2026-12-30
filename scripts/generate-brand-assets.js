import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// The transparent mark is the single source for the in-page component and all generated assets.
const mark = await readFile(new URL('../src/assets/shinerva-mark.svg', import.meta.url), 'utf8');
const viewBox = /viewBox="([^"]+)"/.exec(mark)?.[1];
const path = /<path[^>]*\/>/.exec(mark)?.[0];
if (!viewBox || !path) throw new Error('Missing logo viewBox or path in src/assets/shinerva-mark.svg');
const [, , vbWidth, vbHeight] = viewBox.trim().split(/\s+/).map(Number);
if (!vbWidth || !vbHeight) throw new Error('Invalid logo viewBox in src/assets/shinerva-mark.svg');

// Homepage palette tokens (src/styles/editorial.css)
const background = '#0B0F0D';
const accent = '#D96B43';
const textPrimary = '#F4F1EA';
const textSecondary = '#9CA8A1';

const outPath = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const makeIcon = (pad = 12) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${background}"/><svg x="${pad}" y="${pad}" width="${100 - pad * 2}" height="${100 - pad * 2}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" fill="${accent}">${path}</svg></svg>`;

const icon = makeIcon(12);
await writeFile(outPath('../public/favicon.svg'), icon + '\n');
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(Buffer.from(icon)).resize(size, size).png().toFile(outPath(`../public/${name}`));
}

const markHeight = 59;
const markWidth = Math.round(markHeight * vbWidth / vbHeight);
const social = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${background}"/><svg x="100" y="96" width="${markWidth}" height="${markHeight}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" fill="${accent}">${path}</svg><text x="170" y="136" fill="${textPrimary}" font-family="Arial, sans-serif" font-size="28" font-weight="700" letter-spacing="4">SHINERVA</text><text x="100" y="284" fill="${accent}" font-family="Arial, sans-serif" font-size="20" letter-spacing="4">SHINERVA TECHNOLOGY GROUP</text><text x="100" y="370" fill="${textPrimary}" font-family="Georgia, serif" font-size="58">Focused software, built to endure.</text><text x="100" y="440" fill="${textSecondary}" font-family="Arial, sans-serif" font-size="22">Independent digital platforms, designed with care.</text></svg>`;
await sharp(Buffer.from(social)).png().toFile(outPath('../public/og-image.png'));
