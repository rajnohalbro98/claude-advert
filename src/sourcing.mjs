// Writes docs/IMAGE_SOURCING.md: every product-image slot, the file name it expects, the
// Shutterstock search to run for it, and whether a file is already in place.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'campaign.json'), 'utf8'));
const domFile = path.join(root, 'build/qc-dom.json');
const dom = fs.existsSync(domFile) ? JSON.parse(fs.readFileSync(domFile, 'utf8')) : { pages: [] };
const EXT = ['png', 'webp', 'jpg', 'jpeg', 'avif'];
const present = (stem) => EXT.map((e) => `assets/products/${stem}.${e}`).find((f) => fs.existsSync(path.join(root, f)));
const slug = (s) => s.toLowerCase().replace(/\+/g, ' plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kind = { phone: 'product render', flip: 'product render', fold: 'product render', tablet: 'product render', buds: 'product photography', watch: 'product photography', 'watch-ultra': 'product photography', band: 'product photography' };

const slots = new Map();
for (const p of Object.values(data.products)) {
  const list = p.device === 'flip' || p.device === 'fold' ? [[`${p.image}-folded`, 'folded'], [`${p.image}-unfolded`, 'unfolded']] : [[p.image, '']];
  for (const [stem, pose] of list) {
    if (!slots.has(stem)) slots.set(stem, { stem, names: new Set(), pose, device: p.device });
    slots.get(stem).names.add(p.name);
  }
}
const pagesFor = (stem) => dom.pages.filter((pg) => [...pg.missingSlots, ...pg.filledSlots].includes(stem)).map((pg) => pg.n);

const rows = [...slots.values()].filter((s) => pagesFor(s.stem).length).map((s) => {
  const name = [...s.names][0].replace(/ (64GB|128GB)$/, '');
  const query = `Samsung ${name}${s.pose ? ` ${s.pose}` : ''} ${kind[s.device]}`;
  const file = present(s.stem);
  return `| \`${s.stem}.png\` | ${[...s.names].join(', ')}${s.pose ? ` (${s.pose})` : ''} | ${pagesFor(s.stem).join(', ')} | [${query}](https://www.shutterstock.com/search/${slug(query)}) | ${file ? `✅ \`${path.basename(file)}\`` : '⬜ empty'} |`;
});
const filled = rows.filter((r) => r.includes('✅')).length;

const md = `# Product image sourcing (Shutterstock)

**Status: ${filled} of ${rows.length} image slots filled.** No image in this repository has been downloaded from,
or licensed through, Shutterstock. Until a licensed file is placed in \`assets/products/\`, each slot renders as a
dashed outline labelled with the file name it expects. Nothing is redrawn or generated in its place.

> Automated access to shutterstock.com was blocked (HTTP 403, bot protection), and buying a licence needs your own
> Shutterstock account, so the images have to be selected, licensed and downloaded by a person.

## How to fill a slot

1. Open the search link for the slot below (or search the exact model name, storage and colour).
2. On the image page, check the licence before downloading:
   - **Reject any image marked "Editorial use only".** Photos of branded consumer products (logos and
     trademarked designs) are very often editorial-only on stock sites. The brief forbids those for commercial
     advertising.
   - Reject images that show a different model, or a concept or "leaked" render, as the advertised device.
     Check the camera layout, screen shape, buttons and colour against the real product.
   - Prefer isolated renders on a transparent or plain background, shot front-on or at a 3/4 hero angle.
3. License and download the full-resolution, unwatermarked file. Never use the watermarked preview.
4. Remove the background if needed (transparent PNG or WebP is best), crop tight to the product and keep the
   original proportions. Do not stretch it, and do not edit the camera, buttons or colour.
5. Save it as \`assets/products/<slot name>\`. Any of .png, .webp, .jpg, .jpeg or .avif works, and the name must match
   the slot exactly. Aim for at least 1200 px on the long side so the @2x exports stay sharp.
6. Run \`npm run all\`. The slot picks the file up automatically, with object-fit: contain, so it is never
   distorted. QC then checks that no text overlaps the image.

**Without a command line:** on GitHub, open \`assets/products\` on the campaign branch, choose **Add file → Upload
files**, drop the images in and commit to the same branch. If the file names don't match the slots, list which
product each file is and they can be renamed and checked before the rebuild.

If no licensable image of the exact model exists, you may use the closest model **only** where it looks the
same. Do not present a different model as the advertised product. Record any substitution in the notes column of
your own tracker.

**Samsung Mobile Press (samsungmobilepress.com):** the images already placed come from there, used with Samsung's
permission as confirmed by the campaign owner (its Terms of Use otherwise allow personal, non-commercial use only).
The exact source of every file is in \`assets/products/SOURCES.md\`. New files from the site go through
\`tools/prepare_product_image.py\` (background removal and trim only).

**Worth checking first:** as a Samsung Experience Store you may be able to get official product renders, cleared for
retail advertising, through your Samsung Malaysia partner or marketing channel. Those are usually more exact than
stock photography. The brief names Shutterstock as the primary source, so confirm with whoever approves the
campaign before switching.

## Brief search terms

Samsung Galaxy A series smartphone product render · Samsung Galaxy S26 Ultra product render ·
Samsung Galaxy Z Fold 8 product render · Samsung Galaxy Z Flip 8 product render ·
Samsung Galaxy Tab Ultra product render · Samsung Galaxy Buds product photography ·
Samsung Galaxy Watch Ultra product photography · Samsung Galaxy ecosystem product composition

## Slots

| File name | Product | Used on page(s) | Shutterstock search | Status |
|---|---|---|---|---|
${rows.join('\n')}

## Optional extras

| File | Effect |
|---|---|
| \`assets/brand/store-logo.png\` | Replaces the text "SAMSUNG EXPERIENCE STORE" in every page header (use the official store logo supplied to you; transparent PNG, about 40 px tall at 1×). |
| \`assets/backgrounds/page-NN.jpg\` | Full-bleed background photo for page NN (e.g. a licensed productivity-desk scene for page 06). Optional; the gradient backgrounds are used otherwise. |
`;
fs.writeFileSync(path.join(root, 'docs/IMAGE_SOURCING.md'), md);
console.log(`docs/IMAGE_SOURCING.md — ${rows.length} slots, ${filled} filled`);
