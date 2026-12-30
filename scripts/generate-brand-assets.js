import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// The transparent mark is the single source for the in-page component and all generated assets.
const mark = await readFile(new URL('../src/assets/shinerva-mark.svg', import.meta.url), 'utf8');
const path = mark.match(/<path[^>]*\/>/)?.[0];
if (!path) throw new Error('Missing logo path');
const background = '#0B0F0D';
const accent = '#D96B43';
const makeIcon = (geometry) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${background}"/><svg x="12" y="12" width="76" height="76" viewBox="330 256 1388 1536" preserveAspectRatio="xMidYMid meet" fill="${accent}">${geometry}</svg></svg>`;
// Open the two tiny inner channels only in the browser favicon for small raster sizes.
const faviconPath = path.replace('C945 1339 935 1341 928 1331 C920 1320 919 1302 921 1274 C930 1125', 'C945 1339 915 1341 898 1331 C890 1320 879 1302 881 1274 C890 1125').replace('1118 1125 1127 1274 C1129 1302 1128 1320 1120 1331 C1113 1341 1103 1339', '1158 1125 1167 1274 C1169 1302 1158 1320 1150 1331 C1133 1341 1103 1339');
const icon = makeIcon(path);
await writeFile(new URL('../public/favicon.svg', import.meta.url), makeIcon(faviconPath) + '\n');
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(Buffer.from(icon)).resize(size, size).png().toFile(new URL(`../public/${name}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
}
const social = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${background}"/><svg x="100" y="88" width="66" height="73" viewBox="330 256 1388 1536" preserveAspectRatio="xMidYMid meet" fill="${accent}">${path}</svg><text x="190" y="141" fill="#F4F1EA" font-family="Arial, sans-serif" font-size="29" font-weight="700" letter-spacing="4">SHINERVA</text><text x="100" y="284" fill="${accent}" font-family="Arial, sans-serif" font-size="20" letter-spacing="4">SHINERVA TECHNOLOGY GROUP</text><text x="100" y="370" fill="#F4F1EA" font-family="Georgia, serif" font-size="58">Focused software, built to endure.</text><text x="100" y="440" fill="#9CA8A1" font-family="Arial, sans-serif" font-size="22">Independent digital platforms, designed with care.</text></svg>`;
await sharp(Buffer.from(social)).png().toFile(new URL('../public/og-image.png', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));