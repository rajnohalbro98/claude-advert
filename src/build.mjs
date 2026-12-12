// Build: campaign.json -> build/*.html -> output/*.png (1080×1350) + output/hires/*@2x.png
// Also measures every rendered page in the browser (text overflow, overlaps, font sizes,
// price hierarchy) and writes build/qc-dom.json for `npm run qc`.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRenderer } from './render.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(root, 'build');
const outDir = path.join(root, 'output');
const hiresDir = path.join(outDir, 'hires');
const args = new Set(process.argv.slice(2));
const W = 1080, H = 1350;

let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Playwright is required: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const data = JSON.parse(fs.readFileSync(path.join(root, 'campaign.json'), 'utf8'));
for (const d of [buildDir, outDir, hiresDir]) fs.mkdirSync(d, { recursive: true });

// ---------- fonts ----------
function fontCss() {
  const rel = (f) => path.relative(buildDir, f).split(path.sep).join('/');
  const fontsDir = path.join(root, 'assets/fonts');
  const fmt = { woff2: 'woff2', woff: 'woff', otf: 'opentype', ttf: 'truetype' };
  const sharp = fs.readdirSync(fontsDir).filter((f) => /sharp/i.test(f) && /\.(woff2?|otf|ttf)$/i.test(f));
  let css = '';
  for (const f of sharp) {
    const weight = /extra\s*bold|heavy|black/i.test(f) ? 800 : /bold/i.test(f) ? 700 : /medium/i.test(f) ? 500 : /light/i.test(f) ? 300 : 400;
    const ext = f.split('.').pop().toLowerCase();
    css += `@font-face{font-family:"Samsung Sharp Sans";src:url("${rel(path.join(fontsDir, f))}") format("${fmt[ext]}");font-weight:${weight};font-style:normal;font-display:block}\n`;
  }
  for (const w of [400, 500, 600, 700, 800]) {
    css += `@font-face{font-family:"Campaign Fallback Sans";src:url("${rel(path.join(fontsDir, 'fallback', `montserrat-latin-${w}-normal.woff2`))}") format("woff2");font-weight:${w};font-style:normal;font-display:block}\n`;
  }
  return { css, sharpFiles: sharp };
}

// ---------- in-page measurement (runs inside Chromium) ----------
function measurePage() {
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  const page = document.querySelector('.page');
  const pr = page.getBoundingClientRect();
  const issues = [];
  const isIgnored = (el) => !!el.closest('[data-qc-ignore]');

  // text leaf elements = elements owning a non-empty direct text node
  const leaves = [...page.querySelectorAll('*')].filter((el) =>
    [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !isIgnored(el) && getComputedStyle(el).visibility !== 'hidden');
  const textRects = leaves.map((el) => {
    const r = document.createRange(); r.selectNodeContents(el);
    // Range rects cover the font's full content area (ascent+descent), which is taller than a
    // tight line-height. Trim 15% top and bottom so we compare the glyph band, not empty leading.
    const rects = [...r.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5)
      .map((x) => ({ left: x.left, right: x.right, top: x.top + x.height * 0.15, bottom: x.bottom - x.height * 0.15 }));
    return { el, rects, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) };
  });
  const label = (el) => (el.className && typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName.toLowerCase());

  // 1. text outside its card / outside the canvas
  const containersOf = (el) => { const out = []; let n = el.parentElement; while (n && n !== page) { if (n.matches('.mx-cell, .card, .content, .footer')) out.push(n); n = n.parentElement; } return out; };
  for (const t of textRects) {
    const boxes = containersOf(t.el).map((c) => c.getBoundingClientRect());
    for (const r of t.rects) {
      if (boxes.some((box) => r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1))
        issues.push({ type: 'overflow', text: t.text, where: label(t.el) });
      if (r.left < pr.left || r.right > pr.right || r.top < pr.top || r.bottom > pr.bottom)
        issues.push({ type: 'off-canvas', text: t.text });
    }
  }
  // product images must stay inside their card
  for (const sl of page.querySelectorAll('[data-slot]')) {
    const vis = sl.querySelector('.ghost, img'); const r = vis.getBoundingClientRect();
    const c = sl.closest('.card'); if (!c) continue; const b = c.getBoundingClientRect();
    if (!sl.closest('.p10-hero') && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1))
      issues.push({ type: 'image-outside-card', text: sl.dataset.slot });
  }
  // clipped single-line text (nowrap content wider than its box)
  for (const el of leaves) {
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')
      issues.push({ type: 'clipped', text: el.textContent.trim().slice(0, 60), where: label(el) });
  }
  // 2. overlapping text from different elements
  for (let i = 0; i < textRects.length; i++) for (let j = i + 1; j < textRects.length; j++) {
    const a = textRects[i], b = textRects[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    for (const ra of a.rects) for (const rb of b.rects) {
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 2 && h > 2) issues.push({ type: 'overlap', text: `${a.text} ⟷ ${b.text}` });
    }
  }
  // 3. text must not sit on top of a product image (ghost box, or the painted area of a real image)
  const imageBoxes = [...page.querySelectorAll('[data-slot]')].map((sl) => {
    const g = sl.querySelector('.ghost');
    if (g) return { slot: sl.dataset.slot, r: g.getBoundingClientRect() };
    const img = sl.querySelector('img'); const b = img.getBoundingClientRect();
    const s = Math.min(b.width / (img.naturalWidth || 1), b.height / (img.naturalHeight || 1));
    const w = (img.naturalWidth || 0) * s, h = (img.naturalHeight || 0) * s;
    return { slot: sl.dataset.slot, r: { left: b.left + (b.width - w) / 2, right: b.left + (b.width + w) / 2, top: b.top + (b.height - h) / 2, bottom: b.top + (b.height + h) / 2 } };
  });
  for (const t of textRects) for (const r of t.rects) for (const ib of imageBoxes) {
    const w = Math.min(r.right, ib.r.right) - Math.max(r.left, ib.r.left);
    const h = Math.min(r.bottom, ib.r.bottom) - Math.max(r.top, ib.r.top);
    if (w > 2 && h > 2) issues.push({ type: 'text-on-image', text: `${t.text} ⟷ ${ib.slot}` });
  }
  // offer blocks (variant rows/columns) must not run into a product image
  for (const blk of page.querySelectorAll('.cm-offer, .hr-row, .vb, .grp-offer, .z-offer, .mx-cell')) {
    const r = blk.getBoundingClientRect(); if (!r.width || !r.height) continue;
    for (const ib of imageBoxes) {
      const w = Math.min(r.right, ib.r.right) - Math.max(r.left, ib.r.left);
      const h = Math.min(r.bottom, ib.r.bottom) - Math.max(r.top, ib.r.top);
      if (w > 2 && h > 2) issues.push({ type: 'offer-on-image', text: `${blk.dataset.offer || 'cell'} ⟷ ${ib.slot}` });
    }
  }
  // images must never be distorted: object-fit: contain is enforced for every product image
  for (const img of page.querySelectorAll('img.prod')) if (getComputedStyle(img).objectFit !== 'contain') issues.push({ type: 'image-fit', text: img.getAttribute('src') });
  // 4. price hierarchy
  const amts = [...page.querySelectorAll('.pb-amt')];
  const minPromo = Math.min(...amts.map(px));
  const promoWeight = Math.min(...amts.map((e) => +getComputedStyle(e).fontWeight));
  let maxOther = 0, maxOtherText = '', maxOtherWeightAtSize = 0;
  for (const t of textRects) {
    if (t.el.closest('.pb-promo')) continue;
    const s = px(t.el);
    if (s > maxOther) { maxOther = s; maxOtherText = t.text; }
  }
  const ratios = [...page.querySelectorAll('.pb')].filter((pbEl) => pbEl.querySelector('.pb-rrp')).map((pbEl) => {
    const amt = pbEl.querySelector('.pb-amt'), rrp = pbEl.querySelector('.pb-rrp');
    return +(px(amt) / px(rrp)).toFixed(2);
  });
  const minFont = Math.min(...textRects.map((t) => px(t.el)));
  const smallText = [...new Set(textRects.filter((t) => px(t.el) < 20).map((t) => `${px(t.el)}px: ${t.text}`))];

  // 5. every offer shows RRP + promo + freebie
  const offers = [...page.querySelectorAll('[data-offer]')].map((o) => {
    const scope = o.closest('[data-product]') || o;
    return {
      ref: o.dataset.offer,
      promo: +o.querySelector('[data-qc=promo]')?.dataset.promo || null,
      rrp: o.querySelector('[data-qc=rrp] .rrp-t')?.textContent.trim() || null,
      label: o.querySelector('[data-qc=label]')?.textContent.trim() || null,
      save: o.querySelector('[data-qc=save]') ? +o.querySelector('[data-qc=save]').dataset.save : null,
      freebie: (o.querySelector('[data-qc=freebie]') || scope.querySelector('[data-qc=freebie]'))?.textContent.trim() || null,
    };
  });
  const missingSlots = [...page.querySelectorAll('[data-slot][data-missing]')].map((s) => s.dataset.slot);
  const filledSlots = [...page.querySelectorAll('[data-slot]:not([data-missing])')].map((s) => s.dataset.slot);
  const brokenImages = [...page.querySelectorAll('img')].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src'));

  // 6. which typeface actually rendered
  const probe = (fam) => { const s = document.createElement('span'); s.style.cssText = `position:absolute;visibility:hidden;font:700 60px ${fam};white-space:nowrap`; s.textContent = 'Galaxy RM 9,899 Wmg'; document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
  const sharpAvailable = probe('"Samsung Sharp Sans", monospace') !== probe('monospace');

  // vertical extent of all customer-facing text, for the story safe-zone check
  const allRects = textRects.flatMap((t) => t.rects);
  const textTop = Math.round(Math.min(...allRects.map((r) => r.top)) - pr.top), textBottom = Math.round(Math.max(...allRects.map((r) => r.bottom)) - pr.top);
  return { issues, minPromo, promoWeight, maxOther, maxOtherText, ratios, minFont, smallText, offers, missingSlots, filledSlots, brokenImages, sharpAvailable, textTop, textBottom };
}

// ---------- run ----------
const { css, sharpFiles } = fontCss();
const renderer = createRenderer({ root, data, outDir: buildDir });
const browser = await chromium.launch();
const ctx1 = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const ctx2 = args.has('--no-hires') ? null : await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
const results = [];

for (const pg of data.pages) {
  const name = `page-${String(pg.n).padStart(2, '0')}-${pg.slug}`;
  const htmlFile = path.join(buildDir, `${name}.html`);
  fs.writeFileSync(htmlFile, renderer.page(pg, { fontCss: css }));
  const url = pathToFileURL(htmlFile).href;

  const p1 = await ctx1.newPage();
  await p1.goto(url, { waitUntil: 'load' });
  await p1.evaluate(() => document.fonts.ready);
  await p1.screenshot({ path: path.join(outDir, `${name}.png`), clip: { x: 0, y: 0, width: W, height: H } });
  const m = await p1.evaluate(measurePage);
  await p1.close();
  results.push({ n: pg.n, name, slug: pg.slug, ...m });

  if (ctx2) {
    const p2 = await ctx2.newPage();
    await p2.goto(url, { waitUntil: 'load' });
    await p2.evaluate(() => document.fonts.ready);
    await p2.screenshot({ path: path.join(hiresDir, `${name}@2x.png`), clip: { x: 0, y: 0, width: W, height: H } });
    await p2.close();
  }
  const flag = m.issues.length ? `  ⚠ ${m.issues.length} layout issue(s)` : '';
  console.log(`✓ ${name}.png  (${m.offers.length} price entries, ${m.missingSlots.length} image slot(s) awaiting licensed images)${flag}`);
}

// extra artwork (e.g. the Christmas cover): same render and checks, kept out of the 10-page series.
// Each gets the 1080×1350 feed image, a 2× copy and a 4× print-size JPEG.
const extrasDir = path.join(outDir, 'extras');
const extras = [];
if ((data.extras ?? []).length) {
  fs.mkdirSync(extrasDir, { recursive: true });
  const ctx4 = args.has('--no-hires') ? null : await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 4 });
  for (const pg of data.extras) {
    const htmlFile = path.join(buildDir, `extra-${pg.slug}.html`);
    fs.writeFileSync(htmlFile, renderer.page(pg, { fontCss: css }));
    const url = pathToFileURL(htmlFile).href;
    // story format: 1080×1920, no print-size copy
    const h = pg.format === 'story' ? 1920 : H;
    const shots = [[ctx1, `${pg.slug}.png`, {}], [ctx2, `${pg.slug}@2x.png`, {}], [pg.format === 'story' ? null : ctx4, `${pg.slug}-print@4x.jpg`, { type: 'jpeg', quality: 92 }]];
    let m;
    for (const [ctx, file, opt] of shots) {
      if (!ctx) continue;
      const p = await ctx.newPage();
      await p.setViewportSize({ width: W, height: h });
      await p.goto(url, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(extrasDir, file), clip: { x: 0, y: 0, width: W, height: h }, ...opt });
      if (!m) m = await p.evaluate(measurePage);
      await p.close();
    }
    extras.push({ n: pg.n, name: `extras/${pg.slug}`, slug: pg.slug, format: pg.format ?? 'feed', height: h, offersFrom: pg.offersFrom, ...m });
    console.log(`✓ extras/${pg.slug}.png  (${m.offers.length} price entries)${m.issues.length ? `  ⚠ ${m.issues.length} layout issue(s)` : ''}`);
  }
  if (ctx4) await ctx4.close();
}

// contact sheet
const sheet = await ctx1.newPage();
const imgs = results.map((r) => `<figure><img src="${pathToFileURL(path.join(outDir, r.name + '.png')).href}"><figcaption>${String(r.n).padStart(2, '0')} · ${r.slug}</figcaption></figure>`).join('');
await sheet.setViewportSize({ width: 2200, height: 1400 });
// Loaded from a file:// page (not setContent on about:blank), so Chromium lets it read the local PNGs.
const sheetFile = path.join(buildDir, 'contact-sheet.html');
fs.writeFileSync(sheetFile, `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#E9ECF1;font:600 18px sans-serif;color:#333}main{display:grid;grid-template-columns:repeat(5,400px);gap:30px;padding:40px}figure{margin:0}img{width:400px;height:500px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.15);display:block}figcaption{margin-top:10px}</style><main>${imgs}</main>`);
await sheet.goto(pathToFileURL(sheetFile).href, { waitUntil: 'load' });
const broken = await sheet.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).length);
if (broken) throw new Error(`contact sheet: ${broken} page image(s) failed to load`);
await sheet.screenshot({ path: path.join(outDir, 'contact-sheet.png'), fullPage: true });
await browser.close();

fs.writeFileSync(path.join(buildDir, 'qc-dom.json'), JSON.stringify({
  generatedAt: new Date().toISOString(), sharpFiles, pages: results, extras,
  assetsUsed: [...renderer.assetsUsed].sort(), assetsMissing: [...renderer.assetsMissing].sort(),
}, null, 2));

const totalIssues = [...results, ...extras].reduce((a, r) => a + r.issues.length, 0);
console.log(`\nTypeface: ${results[0]?.sharpAvailable ? 'Samsung Sharp Sans' : 'Montserrat fallback (Samsung Sharp Sans files not found in assets/fonts/)'}`);
console.log(`Licensed images placed: ${renderer.assetsUsed.size}; slots still empty: ${renderer.assetsMissing.size}`);
console.log(`Layout issues: ${totalIssues}`);
console.log('Run `npm run qc` for the full quality-control report.');
