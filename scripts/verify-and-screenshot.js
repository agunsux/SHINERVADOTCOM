import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, '..', 'dist');
const screenshotsDir = path.join(__dirname, '..', '.astro', 'verification-screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// Minimal static file server for dist
function startServer() {
  const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.xml': 'application/xml',
    '.webmanifest': 'application/manifest+json',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
    let filePath = path.resolve(distDir, `.${reqPath}`);
    if (!filePath.startsWith(distDir + path.sep)) {
      res.writeHead(404).end();
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function run() {
  const server = await startServer();
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;

  const targets = [
    { name: 'shinerva-375.png', width: 375, height: 667 },
    { name: 'shinerva-390.png', width: 390, height: 844 },
    { name: 'shinerva-561.png', width: 561, height: 800 },
    { name: 'shinerva-740.png', width: 740, height: 900 },
    { name: 'shinerva-741.png', width: 741, height: 900 },
    { name: 'shinerva-768.png', width: 768, height: 1024 },
    { name: 'shinerva-1440.png', width: 1440, height: 900 },
  ];
  const domains = ['shinerva.id', 'tikum.app', 'salmo.dev', 'selidiki.id'];
  try {
    browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' });
    for (const { name, width, height } of targets) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      assert.equal((await page.goto(origin)).status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const cards = page.locator('.platform-card');
      assert.deepEqual(await cards.evaluateAll((links) => links.map((link) => [link.getAttribute('href'), link.target, link.rel])), domains.map((domain) => [`https://${domain}`, '_blank', 'noopener noreferrer']));
      assert.deepEqual(await page.locator('.footer-meta nav a').evaluateAll((links) => links.map((link) => link.getAttribute('href'))), [...domains.map((domain) => `https://${domain}`), 'mailto:info@shinerva.com']);

      const language = (lang) => page.locator(`[data-language='${lang}']`);
      const headings = { en: /Focused software,\s*built to endure\./, id: /Perangkat lunak terfokus,\s*dibangun untuk bertahan\./ };
      const checkLanguage = async (lang) => {
        assert.equal(await page.locator('html').getAttribute('lang'), lang);
        assert.equal(await language(lang).getAttribute('aria-pressed'), 'true');
        assert.equal(await language(lang === 'id' ? 'en' : 'id').getAttribute('aria-pressed'), 'false');
        assert.equal(await page.getByRole('heading', { level: 1, name: headings[lang] }).count(), 1);
        assert.equal(await page.locator(`.localized > [lang='${lang}']`).first().isVisible(), true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}px (${lang})`);
        const columns = await page.locator('.bento-grid').evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
        assert.equal(columns, width <= 560 ? 1 : 2);
      };
      const geometry = () => page.locator('.nav-pill, .nav-actions, .hero h1, .hero-actions, .quick-jumps, .platform-card, .section, .contact-card, .footer-meta').evaluateAll((elements) => elements.map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x, y + scrollY, width, height];
      }));

      await checkLanguage('en');
      const originalGeometry = await geometry();
      if (width === 375 || width === 1440) await page.screenshot({ path: path.join(screenshotsDir, name), fullPage: true });
      await language('id').click();
      await checkLanguage('id');
      assert.deepEqual(await geometry(), originalGeometry, `Language switching moved the layout at ${width}px`);
      await page.reload();
      await checkLanguage('id');
      if (width === 375 || width === 1440) await page.screenshot({ path: path.join(screenshotsDir, name.replace('.png', '-id.png')), fullPage: true });

      await page.locator('.quick-jumps a').last().click();
      assert.equal(new URL(page.url()).hash, '#selidiki-id');
      const faq = page.locator('#faq details');
      await faq.nth(1).locator('summary').click();
      for (const domain of domains) assert.ok((await faq.nth(1).locator("p [lang='id']").textContent()).includes(domain));
      await language('en').click();
      await checkLanguage('en');
      assert.equal(await faq.nth(1).evaluate((item) => item.open), true);
      for (const domain of domains) assert.ok((await faq.nth(1).locator("p [lang='en']").textContent()).includes(domain));
      await faq.first().locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await faq.first().evaluate((item) => item.open), true);
      assert.equal(await faq.nth(1).evaluate((item) => item.open), false);

      await language('id').click();
      await page.locator('[data-copy-email]').click();
      await page.getByText('Alamat surel disalin.', { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'info@shinerva.com');
      assert.equal(await page.locator('.contact-card a').getAttribute('href'), 'mailto:info@shinerva.com');
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`PASS ${width}×${height}: both languages, layout, FAQ, links, and clipboard`);
    }
    // High-density element captures preserve the real responsive layout while making the mark easy to inspect.
    for (const { width, height, lang } of [
      { width: 1440, height: 900, lang: 'en' },
      { width: 1440, height: 900, lang: 'id' },
      { width: 375, height: 667, lang: 'en' },
    ]) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
      await page.goto(origin);
      await page.evaluate(() => document.fonts.ready);
      if (lang === 'id') await page.locator("[data-language='id']").click();
      const suffix = width === 1440 ? `${width}-${lang}` : `${width}`;
      await page.locator('.nav-pill').screenshot({ path: path.join(screenshotsDir, `crop-nav-${suffix}.png`) });
      await page.locator(width === 1440 ? '.contact-emblem' : '.contact-card').screenshot({ path: path.join(screenshotsDir, `crop-seal-${suffix}.png`) });
      await page.close();
    }
  } finally {
    await browser?.close();
    server.close();
  }

  await browser.close();
  server.close();

  console.log(`Verification screenshots: ${screenshotsDir}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
