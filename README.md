# Samsung Galaxy promotional campaign — Samsung Experience Store (Malaysia)

Ten 1080 × 1350 px (4:5) retail advertising pages for Instagram, Facebook, WhatsApp and in-store screens.
All 63 promotional prices and freebies from the brief are generated from **one data file** (`campaign.json`) and
checked automatically against the brief (`brief/product-list.md`). Changes the store asked for after the original
brief are recorded at the top of that file under "Amendments from the store".

![All ten pages](output/contact-sheet.png)

## Status: what is finished and what is still needed

| Item | Status |
|---|---|
| 10 page layouts, One UI–inspired design, price hierarchy, freebies | ✅ Done. QC passes: no overflow, overlap or tiny text; promo price is the largest text on every page |
| All products, variants, promo prices and freebies from the brief | ✅ 63 prices (64 brief lines: the A18 64GB is listed on pages 1 and 2), verified line by line against the brief (`npm run qc`) |
| **Product images** | ✅ **All 44 placed.** Official Samsung Mobile Press renders, plus the A06 5G, A07 4G, A07s, A08, A17 LTE, A17 5G, A18, Buds Core, Fit 3 and Tab S10 Ultra images supplied by the store, used with Samsung's permission as confirmed by the campaign owner. Only the background was removed (plus a cropped-out logo or title on two supplied images); the devices are untouched. One colour per model on every page (S26, S26+ and S26 Ultra all in Cobalt Violet); QC fails if a model ever appears in two colours. Source of every file: [`assets/products/SOURCES.md`](assets/products/SOURCES.md). |
| **Samsung Sharp Sans** | ⬜ **Not included.** It is Samsung's proprietary typeface and can't be redistributed. Pages render in Montserrat (OFL), a geometric stand-in of similar width. Drop the font files in `assets/fonts/` and rebuild ([how](assets/fonts/README.md)) |
| RRP values | ✅ All entered. At the store's request no RRP is shown for the A06 5G, A07s, A08, A17 5G, A18 128GB, Buds Core, Watch 4, Watch 6 and Watch 8 (40mm and 44mm); the three watches are labelled MARKDOWN PRICE |
| Store location, contact number, validity dates | ✅ Dates entered. The location and contact number are left out at the store's request, so the footer shows only the validity dates (either one reappears if entered in the form or `campaign.json`) |
| Two-price items | ✅ None left. At the store's request the A07 4G RM799 option and the cheaper Buds 4, Buds 4 Pro and Watch Ultra 2 options were removed, so each now has one price (A07 4G RM899, Buds 4 RM699, Buds 4 Pro RM899, Watch Ultra 2 RM2,699) |
| Page 9 bundle price and bundle freebie | ✅ The store confirmed there are no bundle offers, so those boxes are hidden (`"bundleOffer": false`) and the pairings show individual prices only |
| Total savings | ✅ `SAVE RM…` pill on every price whose RRP is known and higher than the promo price (RRP − promo, never estimated). None is shown where the RRP is missing or equals the promo price |
| Terms and conditions | 🟨 Generic line "Terms and conditions apply." under every footer. Replace with the store's own wording if there is one |
| Store logo | Optional. Text "SAMSUNG EXPERIENCE STORE" is used until `assets/brand/store-logo.png` exists |

Placeholders are drawn with a blue tint and dashed underline so they can't be missed. Don't publish a page
while any are still visible.

## Pages

| # | File | Headline | Contents |
|---|---|---|---|
| 1 | `output/page-01-galaxy-a-series-budget.png` | BIG VALUE. BIGGER POSSIBILITIES. | A06 5G, A07 4G, A07 5G, A07s, A08, A17 LTE, A17 5G, A18 64GB |
| 2 | `output/page-02-galaxy-a-series-mid-range.png` | UPGRADE YOUR EVERYDAY. | Hero A57 (3 variants), A18 64GB and 128GB side by side, A26, A27, A37 |
| 3 | `output/page-03-galaxy-s-series.png` | PREMIUM POWER. EXCEPTIONAL VALUE. | Hero S26 Ultra (256/512/1TB), S26+, S26, S26 FE (256/512GB), S25 FE |
| 4 | `output/page-04-galaxy-z-series.png` | UNFOLD YOUR NEXT EXPERIENCE. | Z Flip 8, Z Fold 8, Z Fold 8 Ultra: each shown folded and unfolded |
| 5 | `output/page-05-galaxy-tab-ultra.png` | YOUR WORLD. ON A BIGGER SCREEN. | Hero Tab S11 Ultra (4 variants), Tab S10 Ultra WiFi |
| 6 | `output/page-06-galaxy-tab-fe-and-s.png` | PRODUCTIVITY MEETS ENTERTAINMENT. | Hero Tab S12 Ultra, Tab S12+, Tab S10 FE+ (WiFi / 5G each) |
| 7 | `output/page-07-galaxy-buds.png` | MAKE EVERY MOMENT SOUND BETTER. | Buds 4 Pro, Buds 4, Buds 3 Pro, Buds 3, Buds 3 FE, Buds 2 Pro, Buds Core |
| 8 | `output/page-08-galaxy-watch.png` | TIME TO LEVEL UP. | Watch Ultra column (rugged) + Watch 9, Watch 8, Watch 8 Classic, Watch 6, Watch 4, Fit 3 |
| 9 | `output/page-09-galaxy-ecosystem.png` | BETTER TOGETHER. | 3 pairings with individual promo prices + editable bundle price and freebie |
| 10 | `output/page-10-grand-promotion-hero.png` | YOUR NEXT GALAXY STARTS HERE. | S26 Ultra hero + Z Flip 8, A57, Tab S12 Ultra, Buds 3 Pro, Watch 9 + "VISIT US TODAY" |

### Christmas cover (extra artwork)

![Christmas cover](output/extras/christmas-cover.png)

`output/extras/christmas-cover.png` (1080 × 1350), `christmas-cover@2x.png` (2160 × 2700) and
`christmas-cover-print@4x.jpg` (4320 × 5400, for print or large screens). It carries exactly the page 10 cover offers
(`"offersFrom": 10` in `campaign.json` → `extras`), so changing page 10 changes it too, and QC fails if the two ever
differ. Santa, the tree, the lights and the snow are vector illustrations drawn for this campaign (`src/xmas-art.mjs`);
the product photos are the same untouched official images. It runs through the same layout and price checks as the
10 pages but sits outside the 01/10–10/10 series.

**Story version** for Instagram/Facebook Stories and WhatsApp Status: `output/extras/christmas-story.png`
(1080 × 1920) and `christmas-story@2x.png` (2160 × 3840). Same offers and artwork; every line of text sits in the
centre safe zone, 250 px clear of the top and bottom where the apps draw their own controls, and QC fails if any text
strays outside it. The top band carries hanging baubles, the bottom band snowy hills with pines and gifts.

Hi-res copies at 2160 × 2700 are in `output/hires/`. The contact sheet is `output/contact-sheet.png`.
The full QC results are in [`docs/QC_REPORT.md`](docs/QC_REPORT.md).

## Filling in RRPs, store details and bundles (no code needed)

1. Open **[`forms/campaign-details.xlsx`](forms/campaign-details.xlsx)** in Excel, Google Sheets or Numbers.
   - **Prices:** all 63 prices with their promo price and freebie. Type the official RRP in the yellow
     column. Leave a cell blank to keep its placeholder.
   - **Store & bundles:** location, contact number, validity dates, optional disclaimer, page-9 bundle price and
     freebie (official offers only).
   - **Images:** the 44 product-image slots with a Shutterstock search link each, plus tick columns for your
     licence checks.
   Promo prices and freebies are grey: they come from the brief and are never read back from the sheet.
2. Upload the filled file to `forms/` on this branch (GitHub → **Add file → Upload files**), or paste the rows
   into the chat.
3. Apply it and rebuild:

   ```bash
   npm run form:apply -- forms/campaign-details.xlsx   # copies the yellow cells into campaign.json
   npm run all                                          # rebuild, QC, refresh the form
   ```

   `form:apply` lists every change, refuses non-numeric prices and edited IDs, and warns when an RRP is below its
   promo price. `npm run form` regenerates the form from `campaign.json` at any time.

Footer text wraps to two lines inside the footer when it has to. If an address is still too long, QC reports it.

## Editing campaign.json directly

Everything you would normally change lives in `campaign.json`. Leave a value as `null` to keep its placeholder.

```jsonc
"store": {
  "brand": "Samsung Experience Store",      // text shown in every header and the page-10 CTA tile
  "location": null,                          // footer, every page (null = left out)
  "contact": null,                           // footer, every page (null = left out)
  "validity": "5–31 December 2026",
  "disclaimer": "Terms & conditions apply."  // optional line under the footer (null = hidden)
},
"products": {
  "a17-5g": { "name": "Galaxy A17 5G", "offers": [ { "promo": 1399, "rrp": 1499, "freebie": "25W adapter" } ] },
  "a57":    { "offers": [ { "variant": "8GB/256GB", "promo": 2099, ... }, { "variant": "12GB/256GB", "promo": 2299, ... } ] }
}
```

- **RRP:** enter the official RRP as a number (`"rrp": 1499`). QC warns if an RRP is below its promo price.
  No discount or "save RM…" text is ever generated.
- **No RRP:** `"noRrp": true` hides the RRP line and the saving and keeps the PROMO PRICE label (A06 5G, A07s,
  A08, A17 5G, A18 128GB, Buds Core).
  `"markdown": true` does the same and labels the price MARKDOWN PRICE instead (Watch 4, Watch 6, Watch 8).
- **No FREEBIE line:** `"hideFreebie": true` on a product leaves out its `FREEBIE: —` line (S and Z series,
  tablets, Buds, watches). It only works for products without a freebie; QC fails if one with a real freebie is hidden.
- **Two prices for one model:** add a second entry to `offers`. If the two differ by something other than the
  variant, give each a `condition` label (for example "With trade-in"); the label appears as a chip above the price.
- **Page 9 bundles:** change the paired items with `"items": ["s26#0", "buds3-pro#0"]`, where `#n` is the offer index.
  Fill `bundlePrice` and `bundleFreebie` only with official values.
- **Page 10:** pick `hero` and `featured` offers the same way. QC requires one product from each series.
- Promo prices and freebies are checked against `brief/product-list.md`. If the brief changes, update that file
  too, or QC will fail.

## Adding images, font and logo

- Product images: save licensed files as `assets/products/<slot>.png` (or .webp/.jpg). A render on a white
  background can be cut out first with `python tools/prepare_product_image.py <original.jpg> assets/products/<slot>.png`
  (needs `pip install "rembg[cpu]" pillow`; add `--outline` for a device with a near-white screen or frame). Add
  the source to `assets/products/SOURCES.md`. The slot names, the
  Shutterstock search for each and the licence rules are in [`docs/IMAGE_SOURCING.md`](docs/IMAGE_SOURCING.md)
  and the form's **Images** sheet. Without a command line: GitHub → `assets/products` on this branch →
  **Add file → Upload files**. Transparent PNGs at 1200 px or more on the long side work best.
- Font: [`assets/fonts/README.md`](assets/fonts/README.md).
- Logo: `assets/brand/store-logo.png` (transparent PNG).
- Optional background photos: `assets/backgrounds/page-NN.jpg`.

Then rebuild. Images are always scaled with `object-fit: contain`, so they are never stretched or cropped.

## Building

Requires Node 18+ and Playwright's Chromium.

```bash
npm install              # installs Playwright (once)
npx playwright install chromium
npm run all              # build PNGs → refresh docs/IMAGE_SOURCING.md → run QC
```

| Command | Does |
|---|---|
| `npm run build` | Renders `build/*.html` and `output/*.png` + `output/hires/*@2x.png` + contact sheet, and measures every page |
| `npm run qc` | Checks names, prices and freebies against the brief, then layout (overflow, overlaps, text on images, font sizes, promo hierarchy), and writes `docs/QC_REPORT.md`. Exits non-zero on failure |
| `npm run sourcing` | Regenerates the image-slot checklist in `docs/IMAGE_SOURCING.md` |
| `npm run form` / `npm run form:apply -- <file>` | Writes the fill-in spreadsheet / copies a filled one into `campaign.json` (needs Python 3 + `pip install openpyxl`) |

Run QC again after adding the real font or images: Samsung Sharp Sans has different widths from the
fallback, and QC flags anything that no longer fits.

## Design system

- **Canvas:** 1080 × 1350, 52 px side margins, a fixed header (store mark, series chip, page number, two-tone
  headline) and a fixed footer (validity dates, plus location and contact when entered) on every page.
- **Price hierarchy:** RRP line (with the `SAVE RM…` pill beside it, or under it in narrow columns) → `PROMO PRICE` label →
  promo amount (800 weight) → `FREEBIE:` line. Prices with no RRP at the store's request start at the label, which
  reads `MARKDOWN PRICE` on Watch 4, Watch 6 and Watch 8. The S and Z series, tablets, Buds, watches and A37 have no freebie,
  and at the store's request their `FREEBIE:` line is left out. The promo
  amount is 2.6–3× the RRP size and larger than every other text on the page, headline included (54 px vs 58 px
  or more). No customer-facing text is under 20 px.
- **Colour:** Samsung Blue `#1428A0`, One UI accent `#2F7BFF`, black, white, silver `#C9CED6`, cool grey `#8A93A3`.
  Light pages: A series, Tab FE/S, Watch, Ecosystem. Dark pages: S, Z, Tab Ultra, Buds, the hero cover.
- **Surfaces:** 34 px-radius cards, soft shadows, glass panels on dark pages, rugged textured panel for the
  Watch Ultra column, and claim-free One UI shapes (toggle, slider, calendar dots) on page 5.
- Source: `src/render.mjs` (templates), `src/styles.css` (atoms), `src/layouts.css` (page layouts),
  `src/build.mjs` (render + measure), `src/qc.mjs`, `src/sourcing.mjs`.

The Samsung logo and wordmark are not recreated anywhere. Use the official brand assets supplied to your store.
