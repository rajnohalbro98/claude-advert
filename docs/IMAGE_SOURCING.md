# Product image sourcing (Shutterstock)

**Status: 44 of 44 image slots filled.** No image in this repository has been downloaded from,
or licensed through, Shutterstock. Until a licensed file is placed in `assets/products/`, each slot renders as a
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
5. Save it as `assets/products/<slot name>`. Any of .png, .webp, .jpg, .jpeg or .avif works, and the name must match
   the slot exactly. Aim for at least 1200 px on the long side so the @2x exports stay sharp.
6. Run `npm run all`. The slot picks the file up automatically, with object-fit: contain, so it is never
   distorted. QC then checks that no text overlaps the image.

**Without a command line:** on GitHub, open `assets/products` on the campaign branch, choose **Add file → Upload
files**, drop the images in and commit to the same branch. If the file names don't match the slots, list which
product each file is and they can be renamed and checked before the rebuild.

If no licensable image of the exact model exists, you may use the closest model **only** where it looks the
same. Do not present a different model as the advertised product. Record any substitution in the notes column of
your own tracker.

**Samsung Mobile Press (samsungmobilepress.com):** the images already placed come from there, used with Samsung's
permission as confirmed by the campaign owner (its Terms of Use otherwise allow personal, non-commercial use only).
The exact source of every file is in `assets/products/SOURCES.md`. New files from the site go through
`tools/prepare_product_image.py` (background removal and trim only).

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
| `galaxy-a06-5g.png` | Galaxy A06 5G | 1 | [Samsung Galaxy A06 5G product render](https://www.shutterstock.com/search/samsung-galaxy-a06-5g-product-render) | ✅ `galaxy-a06-5g.png` |
| `galaxy-a07-4g.png` | Galaxy A07 4G | 1 | [Samsung Galaxy A07 4G product render](https://www.shutterstock.com/search/samsung-galaxy-a07-4g-product-render) | ✅ `galaxy-a07-4g.png` |
| `galaxy-a07-5g.png` | Galaxy A07 5G | 1 | [Samsung Galaxy A07 5G product render](https://www.shutterstock.com/search/samsung-galaxy-a07-5g-product-render) | ✅ `galaxy-a07-5g.png` |
| `galaxy-a07s.png` | Galaxy A07s | 1 | [Samsung Galaxy A07s product render](https://www.shutterstock.com/search/samsung-galaxy-a07s-product-render) | ✅ `galaxy-a07s.png` |
| `galaxy-a08.png` | Galaxy A08 | 1 | [Samsung Galaxy A08 product render](https://www.shutterstock.com/search/samsung-galaxy-a08-product-render) | ✅ `galaxy-a08.png` |
| `galaxy-a17-lte.png` | Galaxy A17 LTE | 1 | [Samsung Galaxy A17 LTE product render](https://www.shutterstock.com/search/samsung-galaxy-a17-lte-product-render) | ✅ `galaxy-a17-lte.png` |
| `galaxy-a17-5g.png` | Galaxy A17 5G | 1 | [Samsung Galaxy A17 5G product render](https://www.shutterstock.com/search/samsung-galaxy-a17-5g-product-render) | ✅ `galaxy-a17-5g.png` |
| `galaxy-a18.png` | Galaxy A18 | 1, 2 | [Samsung Galaxy A18 product render](https://www.shutterstock.com/search/samsung-galaxy-a18-product-render) | ✅ `galaxy-a18.png` |
| `galaxy-a26.png` | Galaxy A26 | 2 | [Samsung Galaxy A26 product render](https://www.shutterstock.com/search/samsung-galaxy-a26-product-render) | ✅ `galaxy-a26.png` |
| `galaxy-a27.png` | Galaxy A27 | 2 | [Samsung Galaxy A27 product render](https://www.shutterstock.com/search/samsung-galaxy-a27-product-render) | ✅ `galaxy-a27.png` |
| `galaxy-a37.png` | Galaxy A37 | 2 | [Samsung Galaxy A37 product render](https://www.shutterstock.com/search/samsung-galaxy-a37-product-render) | ✅ `galaxy-a37.png` |
| `galaxy-a57.png` | Galaxy A57 | 2, 10 | [Samsung Galaxy A57 product render](https://www.shutterstock.com/search/samsung-galaxy-a57-product-render) | ✅ `galaxy-a57.png` |
| `galaxy-s25-fe.png` | Galaxy S25 FE | 3 | [Samsung Galaxy S25 FE product render](https://www.shutterstock.com/search/samsung-galaxy-s25-fe-product-render) | ✅ `galaxy-s25-fe.png` |
| `galaxy-s26-fe.png` | Galaxy S26 FE | 3 | [Samsung Galaxy S26 FE product render](https://www.shutterstock.com/search/samsung-galaxy-s26-fe-product-render) | ✅ `galaxy-s26-fe.png` |
| `galaxy-s26.png` | Galaxy S26 | 3, 9 | [Samsung Galaxy S26 product render](https://www.shutterstock.com/search/samsung-galaxy-s26-product-render) | ✅ `galaxy-s26.png` |
| `galaxy-s26-plus.png` | Galaxy S26+ | 3 | [Samsung Galaxy S26+ product render](https://www.shutterstock.com/search/samsung-galaxy-s26-plus-product-render) | ✅ `galaxy-s26-plus.png` |
| `galaxy-s26-ultra.png` | Galaxy S26 Ultra | 3, 9, 10 | [Samsung Galaxy S26 Ultra product render](https://www.shutterstock.com/search/samsung-galaxy-s26-ultra-product-render) | ✅ `galaxy-s26-ultra.png` |
| `galaxy-flip8-folded.png` | Galaxy Z Flip 8 (folded) | 4, 10 | [Samsung Galaxy Z Flip 8 folded product render](https://www.shutterstock.com/search/samsung-galaxy-z-flip-8-folded-product-render) | ✅ `galaxy-flip8-folded.png` |
| `galaxy-flip8-unfolded.png` | Galaxy Z Flip 8 (unfolded) | 4 | [Samsung Galaxy Z Flip 8 unfolded product render](https://www.shutterstock.com/search/samsung-galaxy-z-flip-8-unfolded-product-render) | ✅ `galaxy-flip8-unfolded.png` |
| `galaxy-fold8-folded.png` | Galaxy Z Fold 8 (folded) | 4 | [Samsung Galaxy Z Fold 8 folded product render](https://www.shutterstock.com/search/samsung-galaxy-z-fold-8-folded-product-render) | ✅ `galaxy-fold8-folded.png` |
| `galaxy-fold8-unfolded.png` | Galaxy Z Fold 8 (unfolded) | 4 | [Samsung Galaxy Z Fold 8 unfolded product render](https://www.shutterstock.com/search/samsung-galaxy-z-fold-8-unfolded-product-render) | ✅ `galaxy-fold8-unfolded.png` |
| `galaxy-fold8-ultra-folded.png` | Galaxy Z Fold 8 Ultra (folded) | 4 | [Samsung Galaxy Z Fold 8 Ultra folded product render](https://www.shutterstock.com/search/samsung-galaxy-z-fold-8-ultra-folded-product-render) | ✅ `galaxy-fold8-ultra-folded.png` |
| `galaxy-fold8-ultra-unfolded.png` | Galaxy Z Fold 8 Ultra (unfolded) | 4 | [Samsung Galaxy Z Fold 8 Ultra unfolded product render](https://www.shutterstock.com/search/samsung-galaxy-z-fold-8-ultra-unfolded-product-render) | ✅ `galaxy-fold8-ultra-unfolded.png` |
| `galaxy-tab-s10-ultra.png` | Galaxy Tab S10 Ultra | 5 | [Samsung Galaxy Tab S10 Ultra product render](https://www.shutterstock.com/search/samsung-galaxy-tab-s10-ultra-product-render) | ✅ `galaxy-tab-s10-ultra.png` |
| `galaxy-tab-s11-ultra.png` | Galaxy Tab S11 Ultra | 5 | [Samsung Galaxy Tab S11 Ultra product render](https://www.shutterstock.com/search/samsung-galaxy-tab-s11-ultra-product-render) | ✅ `galaxy-tab-s11-ultra.png` |
| `galaxy-tab-s10-fe-plus.png` | Galaxy Tab S10 FE+ | 6 | [Samsung Galaxy Tab S10 FE+ product render](https://www.shutterstock.com/search/samsung-galaxy-tab-s10-fe-plus-product-render) | ✅ `galaxy-tab-s10-fe-plus.png` |
| `galaxy-tab-s12-plus.png` | Galaxy Tab S12+ | 6 | [Samsung Galaxy Tab S12+ product render](https://www.shutterstock.com/search/samsung-galaxy-tab-s12-plus-product-render) | ✅ `galaxy-tab-s12-plus.png` |
| `galaxy-tab-s12-ultra.png` | Galaxy Tab S12 Ultra | 6, 9, 10 | [Samsung Galaxy Tab S12 Ultra product render](https://www.shutterstock.com/search/samsung-galaxy-tab-s12-ultra-product-render) | ✅ `galaxy-tab-s12-ultra.png` |
| `galaxy-buds2-pro.png` | Galaxy Buds 2 Pro | 7 | [Samsung Galaxy Buds 2 Pro product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-2-pro-product-photography) | ✅ `galaxy-buds2-pro.png` |
| `galaxy-buds4.png` | Galaxy Buds 4 | 7 | [Samsung Galaxy Buds 4 product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-4-product-photography) | ✅ `galaxy-buds4.png` |
| `galaxy-buds4-pro.png` | Galaxy Buds 4 Pro | 7 | [Samsung Galaxy Buds 4 Pro product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-4-pro-product-photography) | ✅ `galaxy-buds4-pro.png` |
| `galaxy-buds-core.png` | Galaxy Buds Core | 7 | [Samsung Galaxy Buds Core product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-core-product-photography) | ✅ `galaxy-buds-core.png` |
| `galaxy-buds3-fe.png` | Galaxy Buds 3 FE | 7 | [Samsung Galaxy Buds 3 FE product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-3-fe-product-photography) | ✅ `galaxy-buds3-fe.png` |
| `galaxy-buds3-pro.png` | Galaxy Buds 3 Pro | 7, 9, 10 | [Samsung Galaxy Buds 3 Pro product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-3-pro-product-photography) | ✅ `galaxy-buds3-pro.png` |
| `galaxy-buds3.png` | Galaxy Buds 3 | 7, 9 | [Samsung Galaxy Buds 3 product photography](https://www.shutterstock.com/search/samsung-galaxy-buds-3-product-photography) | ✅ `galaxy-buds3.png` |
| `galaxy-fit3.png` | Galaxy Fit 3 | 8 | [Samsung Galaxy Fit 3 product photography](https://www.shutterstock.com/search/samsung-galaxy-fit-3-product-photography) | ✅ `galaxy-fit3.png` |
| `galaxy-watch-ultra-2024.png` | Galaxy Watch Ultra 2024 | 8 | [Samsung Galaxy Watch Ultra 2024 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-ultra-2024-product-photography) | ✅ `galaxy-watch-ultra-2024.png` |
| `galaxy-watch-ultra-2025-white.png` | Galaxy Watch Ultra 2025 White | 8 | [Samsung Galaxy Watch Ultra 2025 White product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-ultra-2025-white-product-photography) | ✅ `galaxy-watch-ultra-2025-white.png` |
| `galaxy-watch-ultra-2.png` | Galaxy Watch Ultra 2 | 8 | [Samsung Galaxy Watch Ultra 2 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-ultra-2-product-photography) | ✅ `galaxy-watch-ultra-2.png` |
| `galaxy-watch4.png` | Galaxy Watch 4 | 8 | [Samsung Galaxy Watch 4 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-4-product-photography) | ✅ `galaxy-watch4.png` |
| `galaxy-watch6.png` | Galaxy Watch 6 | 8 | [Samsung Galaxy Watch 6 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-6-product-photography) | ✅ `galaxy-watch6.png` |
| `galaxy-watch8-classic.png` | Galaxy Watch 8 Classic | 8 | [Samsung Galaxy Watch 8 Classic product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-8-classic-product-photography) | ✅ `galaxy-watch8-classic.png` |
| `galaxy-watch8.png` | Galaxy Watch 8 | 8 | [Samsung Galaxy Watch 8 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-8-product-photography) | ✅ `galaxy-watch8.png` |
| `galaxy-watch9.png` | Galaxy Watch 9 | 8, 9, 10 | [Samsung Galaxy Watch 9 product photography](https://www.shutterstock.com/search/samsung-galaxy-watch-9-product-photography) | ✅ `galaxy-watch9.png` |

## Optional extras

| File | Effect |
|---|---|
| `assets/brand/store-logo.png` | Replaces the text "SAMSUNG EXPERIENCE STORE" in every page header (use the official store logo supplied to you; transparent PNG, about 40 px tall at 1×). |
| `assets/backgrounds/page-NN.jpg` | Full-bleed background photo for page NN (e.g. a licensed productivity-desk scene for page 06). Optional; the gradient backgrounds are used otherwise. |
