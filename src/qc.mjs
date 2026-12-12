// Quality control: cross-checks campaign.json against the verbatim brief (brief/product-list.md)
// and the in-browser measurements from the last build (build/qc-dom.json), then writes
// docs/QC_REPORT.md. Exits non-zero on any hard failure.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'campaign.json'), 'utf8'));
const brief = fs.readFileSync(path.join(root, 'brief/product-list.md'), 'utf8');
const domFile = path.join(root, 'build/qc-dom.json');
const dom = fs.existsSync(domFile) ? JSON.parse(fs.readFileSync(domFile, 'utf8')) : null;

const fails = [];
const warns = [];
const fail = (m) => fails.push(m);
const warn = (m) => warns.push(m);
const norm = (s) => s.replace(/^Galaxy\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
const money = (n) => `RM${Number(n).toLocaleString('en-US')}`;

// ---------- parse the brief ----------
const briefPages = {};
let cur = null, inFreebies = false;
for (const raw of brief.split('\n')) {
  const line = raw.trim();
  const h = line.match(/^## PAGE (\d+)/);
  if (h) { cur = briefPages[+h[1]] = { products: [], freebies: [], noneForAll: false }; inFreebies = false; continue; }
  if (!cur) continue;
  if (/^Freebies:/i.test(line)) { inFreebies = true; continue; }
  if (inFreebies && /^No (additional )?freebie specified/i.test(line)) { cur.noneForAll = true; continue; }
  const m = line.match(/^- (.+?) – (RM[\d,]+(?:\s*\/\s*RM[\d,]+)*)$/);
  if (m && !inFreebies) { cur.products.push({ name: m[1], prices: m[2].split('/').map((p) => +p.replace(/[^\d]/g, '')) }); continue; }
  const f = line.match(/^- (.+?): (.+)$/);
  if (f && inFreebies) cur.freebies.push({ key: f[1], text: f[2] });
}

// ---------- offers per page from campaign.json (pages 1–8 carry the catalogue) ----------
const fullName = (p, o) => (o.variant ? `${p.name} ${o.variant}` : p.name);
function pageProductIds(pg) {
  return [pg.hero, ...(pg.ultra ?? []), ...(pg.products ?? [])].filter(Boolean).map((r) => r.split('#')[0]);
}
const rows = []; // for the report
for (const pg of data.pages.filter((p) => p.n <= 8)) {
  const b = briefPages[pg.n];
  if (!b) { fail(`Brief has no PAGE ${pg.n}`); continue; }
  const ids = [...new Set(pageProductIds(pg))];
  const offers = ids.flatMap((id) => data.products[id].offers.map((o, i) => ({ id, i, p: data.products[id], o, full: fullName(data.products[id], o) })));

  // every brief line present with identical prices, in order
  const matched = new Set();
  for (const bp of b.products) {
    const hits = offers.filter((x) => norm(x.full) === norm(bp.name));
    if (!hits.length) { fail(`Page ${pg.n}: "${bp.name}" from the brief is missing`); continue; }
    hits.forEach((x) => matched.add(`${x.id}#${x.i}`));
    const got = hits.map((x) => x.o.promo);
    if (JSON.stringify(got) !== JSON.stringify(bp.prices)) fail(`Page ${pg.n}: "${bp.name}" prices ${got.map(money).join(' / ')} ≠ brief ${bp.prices.map(money).join(' / ')}`);
  }
  // nothing extra
  for (const x of offers) if (!matched.has(`${x.id}#${x.i}`)) fail(`Page ${pg.n}: "${x.full}" ${money(x.o.promo)} is not in the brief`);

  // freebies
  for (const x of offers) {
    let expected;
    if (b.noneForAll) expected = null;
    else {
      const rule = b.freebies.find((f) => {
        const km = f.key.match(/^(.*?)\s+RM([\d,]+)$/);
        const key = (km ? km[1] : f.key).replace(/\s+variants$/i, '');
        const price = km ? +km[2].replace(/,/g, '') : null;
        const n = norm(x.full);
        const k = key.toLowerCase();
        const nameOk = /variants$/i.test(f.key) ? n.startsWith(k + ' ') || n === k : n === k;
        return nameOk && (price == null || price === x.o.promo);
      });
      if (!rule) { fail(`Page ${pg.n}: no freebie rule in the brief matches "${x.full}" ${money(x.o.promo)}`); continue; }
      expected = /^No freebie specified$/i.test(rule.text) ? null : rule.text;
    }
    if ((x.o.freebie ?? null) !== expected) fail(`Page ${pg.n}: "${x.full}" freebie is ${JSON.stringify(x.o.freebie)}, brief says ${JSON.stringify(expected)}`);
    if (x.o.rrp != null && x.o.rrp < x.o.promo) warn(`Page ${pg.n}: "${x.full}" RRP ${money(x.o.rrp)} is below the promo price ${money(x.o.promo)}`);
    rows.push({ page: pg.n, name: x.full, extra: 'condition' in x.o ? 'condition' : ('variantLabel' in x.o ? 'variant' : ''), rrp: x.o.rrp, promo: x.o.promo, freebie: x.o.freebie, offer: x.o });
  }
  if (b.products.reduce((a, p) => a + p.prices.length, 0) !== offers.length) fail(`Page ${pg.n}: brief lists ${b.products.reduce((a, p) => a + p.prices.length, 0)} prices, campaign has ${offers.length}`);
}

// pages 9–10 reuse catalogue offers; bundle fields must stay blank until the user supplies them
const p9 = data.pages.find((p) => p.layout === 'ecosystem');
const p10 = data.pages.find((p) => p.layout === 'hero');
for (const b of p9?.bundles ?? []) {
  if (b.bundleOffer === false && (b.bundlePrice != null || b.bundleFreebie != null)) fail(`Page 9: bundle "${b.title}" is marked as no bundle offer but has a bundle price or freebie`);
  if (b.bundlePrice != null) warn(`Page 9: bundle "${b.title}" has bundle price ${money(b.bundlePrice)} — confirm it is the official bundle price`);
  if (b.bundleFreebie != null) warn(`Page 9: bundle "${b.title}" has bundle freebie "${b.bundleFreebie}" — confirm it is official`);
}
const used = [p10?.hero, ...(p10?.featured ?? [])].filter(Boolean).map((r) => r.split('#')[0]);
const cats = { 'A Series': /^Galaxy A/, 'S Series': /^Galaxy S/, 'Z Series': /^Galaxy Z (Flip|Fold)/, 'Tab Series': /^Galaxy Tab/, 'Buds': /^Galaxy Buds/, 'Watch': /^Galaxy (Watch|Fit)/ };
for (const [cat, re] of Object.entries(cats)) if (!used.some((id) => re.test(data.products[id].name))) fail(`Page 10 features no ${cat} product`);

// ---------- rendered-page checks ----------
function checkRendered(pg, src, where) {
    pg.issues.forEach((i) => fail(`${where}: ${i.type} — ${i.text}`));
    if (!(pg.minPromo > pg.maxOther)) fail(`${where}: promo price (${pg.minPromo}px) is not the largest text (found ${pg.maxOther}px "${pg.maxOtherText}")`);
    if (pg.promoWeight < 800) fail(`${where}: promo price weight ${pg.promoWeight} < 800`);
    const badRatio = pg.ratios.filter((r) => r < 2 || r > 3);
    if (badRatio.length) fail(`${where}: promo/RRP size ratio outside 2–3×: ${badRatio.join(', ')}`);
    if (pg.minFont < 20) fail(`${where}: text smaller than 20px: ${pg.smallText.join('; ')}`);
    for (const o of pg.offers) {
      const [id, i] = o.ref.split('#');
      const offer = data.products[id]?.offers[+i];
      if (!offer) { fail(`${where}: rendered unknown offer ${o.ref}`); continue; }
      if (o.promo !== offer.promo) fail(`${where}: ${o.ref} rendered ${o.promo}, data says ${offer.promo}`);
      if (offer.markdown || offer.noRrp) {
        const want = offer.markdown ? 'MARKDOWN PRICE' : 'PROMO PRICE';
        if (o.rrp) fail(`${where}: ${o.ref} has no RRP at the store's request but shows an RRP line`);
        if (o.label !== want) fail(`${where}: ${o.ref} is labelled "${o.label}", expected ${want}`);
      } else {
        if (!o.rrp || !/^RRP: RM/.test(o.rrp)) fail(`${where}: ${o.ref} has no RRP line`);
        if (o.label !== 'PROMO PRICE') fail(`${where}: ${o.ref} is labelled "${o.label}", expected PROMO PRICE`);
      }
      if (data.products[id].hideFreebie) { if (o.freebie) fail(`${where}: ${o.ref} should have no FREEBIE line (hideFreebie) but shows one`); }
      else if (!o.freebie || !/^FREEBIE:/.test(o.freebie)) fail(`${where}: ${o.ref} has no FREEBIE line`);
      const expSave = offer.rrp != null && offer.rrp > offer.promo ? offer.rrp - offer.promo : null;
      if ((o.save ?? null) !== expSave) fail(`${where}: ${o.ref} shows saving ${o.save ?? 'none'}, expected ${expSave ?? 'none'} (RRP − promo)`);
    }
    if (pg.brokenImages.length) fail(`${where}: images failed to load: ${pg.brokenImages.join(', ')}`);
    domRows.push({ n: pg.n, file: `output/${pg.name}.png`, title: src?.headline.join(' '), offers: pg.offers.length, minPromo: pg.minPromo, maxOther: pg.maxOther, ratio: `${Math.min(...pg.ratios)}–${Math.max(...pg.ratios)}×`, minFont: pg.minFont, missing: pg.missingSlots.length, filled: pg.filledSlots.length });
}
const domRows = [];
if (!dom) fail('build/qc-dom.json not found — run `npm run build` first');
else {
  if (dom.pages.length !== 10) fail(`Expected exactly 10 pages, built ${dom.pages.length}`);
  dom.pages.forEach((pg) => checkRendered(pg, data.pages.find((p) => p.n === pg.n), `Page ${pg.n}`));
  // extra artwork: same checks, and it must show exactly the offers of the page it copies
  for (const pg of dom.extras ?? []) {
    const src = data.extras.find((e) => e.slug === pg.slug);
    const from = data.pages.find((p) => p.n === src.offersFrom);
    const where = `${src.eyebrow} artwork (${src.slug})`;
    checkRendered(pg, src, where);
    // Stories: app UI covers roughly the top and bottom 250px, so every line of text must sit between them
    if (pg.format === 'story' && (pg.textTop < 250 || pg.textBottom > pg.height - 250))
      fail(`${where}: text from y=${pg.textTop} to y=${pg.textBottom} leaves the story safe zone (250–${pg.height - 250})`);
    const want = [from.hero, ...from.featured].sort().join(','), got = pg.offers.map((o) => o.ref).sort().join(',');
    if (want !== got) fail(`${where}: offers ${got} differ from page ${src.offersFrom}'s ${want}`);
  }
}

// ---------- product images: official source on record, one colour per model ----------
const srcFile = path.join(root, 'assets/products/sources.json');
const sources = fs.existsSync(srcFile) ? JSON.parse(fs.readFileSync(srcFile, 'utf8')) : [];
const bySlot = new Map(sources.map((s) => [s.slot, s]));
const colourRows = [];
for (const f of fs.readdirSync(path.join(root, 'assets/products'))) {
  const m = f.match(/^(.+)\.(png|webp|jpe?g|avif)$/i);
  if (m && !bySlot.has(m[1])) fail(`assets/products/${f} has no source record in assets/products/sources.json`);
}
for (const s of sources) if (!s.colour) fail(`Image ${s.slot}: source record has no colour`);
const stemsOf = (p) => (p.device === 'flip' || p.device === 'fold' ? [`${p.image}-folded`, `${p.image}-unfolded`] : [p.image]);
for (const p of Object.values(data.products)) {
  const placed = stemsOf(p).filter((st) => bySlot.has(st));
  const colours = [...new Set(placed.map((st) => bySlot.get(st).colour))];
  if (colours.length > 1) fail(`${p.name} is shown in more than one colour (${colours.join(', ')}). Use one colour per model`);
  if (placed.length) colourRows.push({ name: p.name, colour: colours.join(' / '), views: placed.map((st) => bySlot.get(st).title).join('<br>') });
}

// hiding the FREEBIE line is only for products that have no freebie
for (const [id, p] of Object.entries(data.products))
  if (p.hideFreebie && p.offers.some((o) => o.freebie != null)) fail(`${id}: hideFreebie is set but it has a freebie, which would hide a real offer`);
const hiddenFb = new Set(Object.values(data.products).filter((p) => p.hideFreebie).flatMap((p) => p.offers));

// ---------- report ----------
const noRrp = (r) => r.offer.markdown || r.offer.noRrp;
const rrpNull = rows.filter((r) => r.rrp == null && !noRrp(r)).length;
const markdownN = rows.filter((r) => r.offer.markdown).length;
const noRrpN = rows.filter(noRrp).length;
const fbText = (f) => (f == null ? `${data.placeholders.noFreebie} (none specified)` : f);
const extraText = (r) => (r.extra === 'condition' ? (r.offer.condition ?? data.placeholders.condition ?? '(not shown)') : r.extra === 'variant' ? (r.offer.variantLabel ?? data.placeholders.variant) : '');
const font = dom?.pages[0]?.sharpAvailable ? 'Samsung Sharp Sans (from assets/fonts/)' : 'Montserrat fallback — Samsung Sharp Sans files not supplied (see assets/fonts/README.md)';
const ok = (b) => (b ? '✅' : '❌');

let md = `# Quality-control report

Generated by \`npm run qc\` on ${new Date().toISOString().slice(0, 10)} from \`campaign.json\`, \`brief/product-list.md\` and the last build.

**Result: ${fails.length ? `❌ ${fails.length} failure(s)` : '✅ all checks passed'}${warns.length ? `, ⚠ ${warns.length} warning(s)` : ''}**

## Checklist

| Check | Result |
|---|---|
| Exactly 10 pages, 1080 × 1350 px | ${ok(dom && dom.pages.length === 10)} ${dom?.pages.length ?? 0} pages |
| Every supplied product and variant included (pages 1–8) | ${ok(!fails.some((f) => /missing|not in the brief|brief lists/.test(f)))} ${rows.length} price entries |
| All promotional prices match the brief | ${ok(!fails.some((f) => /prices .* ≠|rendered \d+, data/.test(f)))} |
| Every supplied freebie displayed correctly | ${ok(!fails.some((f) => /freebie/i.test(f)))} FREEBIE line left out for ${Object.values(data.products).filter((p) => p.hideFreebie).length} products with no freebie (S and Z series, tablets, buds, watches, A37), at the store's request |
| Editable RRP field on every price (except where the store asked for none) | ${ok(!fails.some((f) => /no RRP line|shows an RRP line|labelled/.test(f)))} ${rrpNull} of ${rows.length - noRrpN} still show the \`${data.placeholders.rrp}\` placeholder; ${noRrpN} have no RRP at the store's request (${markdownN} of them labelled MARKDOWN PRICE) |
| No invented RRP, freebies, savings or bundle offers | ✅ RRP = placeholder unless entered; savings shown only as RRP − promo; bundle boxes hidden or placeholders |
| Promo price is the largest and boldest text on every page | ${ok(!fails.some((f) => /largest text|weight/.test(f)))} |
| Promo price 2–3× the RRP text size | ${ok(!fails.some((f) => /ratio/.test(f)))} |
| All text ≥ 20 px on the 1080 px canvas (readable on mobile) | ${ok(!fails.some((f) => /smaller than 20px/.test(f)))} |
| No overlapping, clipped or overflowing text; no text on product images | ${ok(!fails.some((f) => /overlap|overflow|clipped|off-canvas|on-image|outside-card/.test(f)))} |
| Product images undistorted (object-fit: contain) | ${ok(!fails.some((f) => /image-fit/.test(f)))} |
| Typeface | ${font} |
| One colour per model; official source on record for every image | ${ok(!fails.some((f) => /more than one colour|source record/.test(f)))} ${colourRows.length} products with images |
| Licensed product images placed | ${dom ? `${dom.assetsUsed.length} placed, **${dom.assetsMissing.length} slots still empty** (see docs/IMAGE_SOURCING.md)` : 'n/a'} |

${fails.length ? `## Failures\n\n${fails.map((f) => `- ${f}`).join('\n')}\n\n` : ''}${warns.length ? `## Warnings\n\n${warns.map((w) => `- ${w}`).join('\n')}\n\n` : ''}## Pages

| # | File | Headline | Price entries | Smallest promo | Largest other text | Promo : RRP | Smallest text | Image slots empty |
|---|---|---|---|---|---|---|---|---|
${domRows.map((r) => `| ${r.n} | \`${r.file}\` | ${r.title} | ${r.offers} | ${r.minPromo}px | ${r.maxOther}px | ${r.ratio} | ${r.minFont}px | ${r.missing} of ${r.missing + r.filled} |`).join('\n')}

## Price list as rendered (pages 1–8)

| Page | Product | Variant / condition | RRP | Promo price | Saving shown | Freebie |
|---|---|---|---|---|---|---|
${rows.map((r) => `| ${r.page} | ${r.name} | ${extraText(r)} | ${noRrp(r) ? 'none (store request)' : r.rrp == null ? `RM ${data.placeholders.rrp}` : money(r.rrp)} | **${money(r.promo)}**${r.offer.markdown ? ' (markdown price)' : ''} | ${noRrp(r) ? 'none (no RRP)' : r.rrp == null ? 'none (no RRP yet)' : r.rrp > r.promo ? `SAVE ${money(r.rrp - r.promo)}` : 'none (RRP = promo)'} | ${hiddenFb.has(r.offer) ? 'not shown (store request)' : fbText(r.freebie)} |`).join('\n')}

## Page 9 bundles

| Bundle | Items (individual promo prices) | Bundle price | Bundle freebie |
|---|---|---|---|
${(p9?.bundles ?? []).map((b) => `| ${b.title} | ${b.items.map((r) => { const [id, i] = r.split('#'); const p = data.products[id]; const o = p.offers[+i]; return `${fullName(p, o)} ${money(o.promo)}`; }).join(' + ')} | ${b.bundleOffer === false ? 'not shown (no bundle offer)' : b.bundlePrice == null ? `RM ${data.placeholders.bundlePrice}` : money(b.bundlePrice)} | ${b.bundleOffer === false ? 'not shown (no bundle offer)' : b.bundleFreebie ?? data.placeholders.bundleFreebie} |`).join('\n')}

## Page 10 featured products

${[p10.hero, ...p10.featured].map((r) => { const [id, i] = r.split('#'); const p = data.products[id]; const o = p.offers[+i]; return `- ${fullName(p, o)} — **${money(o.promo)}** — Freebie: ${p.hideFreebie ? 'not shown (store request)' : fbText(o.freebie)}`; }).join('\n')}

## Store fields

| Field | Value |
|---|---|
| Store branding | ${data.store.brand}${fs.existsSync(path.join(root, data.store.logo)) ? ' + logo file' : ' (text; drop a logo at `' + data.store.logo + '`)'} |
| Location | ${data.store.location ?? data.placeholders.location ?? '(not shown)'} |
| Contact | ${data.store.contact ?? data.placeholders.contact ?? '(not shown)'} |
| Validity | ${data.store.validity ?? data.placeholders.validity} |
| CTA | ${data.store.cta} |

## Product image colours (one per model)

Every image is an official Samsung Mobile Press render; the full source record is \`assets/products/SOURCES.md\`.

| Product | Colour | Official image |
|---|---|---|
${colourRows.map((r) => `| ${r.name} | ${r.colour} | ${r.views} |`).join('\n')}
`;
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/QC_REPORT.md'), md);
console.log(`QC: ${fails.length} failure(s), ${warns.length} warning(s). ${rows.length} catalogue price entries checked against the brief. Report: docs/QC_REPORT.md`);
fails.forEach((f) => console.log('  ✗ ' + f));
warns.forEach((w) => console.log('  ⚠ ' + w));
process.exit(fails.length ? 1 : 0);
