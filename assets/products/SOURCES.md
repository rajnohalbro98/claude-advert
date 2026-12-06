# Product image sources

Every product image in this folder except the A06 5G, A07 4G, A07s, A08, A17 LTE, A17 5G, A18, Buds Core, Fit3 and
Tab S10 Ultra is an official Samsung render from **Samsung Mobile Press** (samsungmobilepress.com); those ten were
supplied by the campaign owner (see their rows). The Mobile Press images
were downloaded on 6 December 2026 and placed in the campaign after the
campaign owner, who works for Samsung, confirmed that Samsung has given permission to use them in these adverts.
The site's own Terms of Use cover personal, non-commercial use only, so keep a copy of that permission with the
campaign files.

**One colour per model.** Each model is shown in a single colour, and every page that features it uses the same
file, so colours never mix across pages. Folded and unfolded views of a Z device are the same colour. `npm run qc`
fails if a model ever gets two colours or an image has no source record here. The S26 family is in **Cobalt Violet**,
the lead colour of Samsung's S26 launch visuals and the only colour with an official lifestyle set covering all
three models.

Processing, and nothing else: the plain white studio background was removed, the image was trimmed to the
product with a 2% margin and scaled to at most 1600 px on the long side
([`tools/prepare_product_image.py`](../../tools/prepare_product_image.py)). The devices themselves are the
original pixels: not retouched, recoloured, reshaped or regenerated. To check any file, search the title on
Mobile Press or compare it with the original file name.

| Slot file | Colour | Mobile Press title | Original file | Published | Note |
|---|---|---|---|---|---|
| `galaxy-a06-5g.png` | Light Green | Galaxy A06 5G, supplied by the campaign owner (not from Mobile Press) | `1796539564868.jpeg` |  | Uploaded in chat on 6 December 2026. Back and front of the phone; the SAMSUNG logo in the corner of the source was cropped out, then the background removed (--outline keeps the light frame and side buttons). Source is 550×550 px (phones about 298×390 px): enough for its slot on page 1. |
| `galaxy-a07-4g.png` | Green | Galaxy A07 4G, supplied by the campaign owner (not from Mobile Press) | `1796541998380.jpeg` |  | Uploaded in chat on 6 December 2026 (first of two images sent for "A07 4G and A07s"). Back and front on black; background removed. Source is 624×468 px (phones about 318×389 px). |
| `galaxy-a07s.png` | Black | Galaxy A07s, supplied by the campaign owner (not from Mobile Press) | `1796542000544.jpeg` |  | Uploaded in chat on 6 December 2026 (second of two images sent for "A07 4G and A07s"). Back and front on white; background removed. Source is 1000×1000 px. |
| `galaxy-a07-5g.png` | Light Violet | Galaxy A07 5G | `025-galaxy-a07-5g-lightviolet-back-r30.jpg` | 2026-02-12 |  |
| `galaxy-a08.png` | Green | Galaxy A08, supplied by the campaign owner (not from Mobile Press) | `1796542411536.jpeg` |  | Uploaded in chat on 6 December 2026 (first of three images sent for "A08, A17 LTE and A17 5G"). Back view at an angle on white; background removed. Source is 785×460 px. |
| `galaxy-a17-lte.png` | Light Blue | Galaxy A17 LTE, supplied by the campaign owner (not from Mobile Press) | `1796542615723.jpeg` |  | Uploaded in chat on 6 December 2026 (second of three images sent for "A08, A17 LTE and A17 5G"). Back view at an angle on black; background removed. Source is 624×468 px. |
| `galaxy-a17-5g.png` | Blue | Galaxy A17 5G, supplied by the campaign owner (not from Mobile Press) | `1796542769075.jpeg` |  | Uploaded in chat on 6 December 2026 (third of three images sent for "A08, A17 LTE and A17 5G"). Back view at an angle on white; background removed. Source is 785×460 px. |
| `galaxy-a18.png` | Light Blue | Galaxy A18, supplied by the campaign owner (not from Mobile Press) | `1796537122251.jpeg` |  | Uploaded in chat on 6 December 2026 as the A18 image. Back view at an angle. Source is 1536×901 px (phone about 314×722 px): enough for its slots on pages 1 and 2, lower resolution than the Mobile Press renders. |
| `galaxy-a26.png` | Mint | 025-galaxy-a26-5g-mint-back-r30 | `025-galaxy-a26-5g-mint-back-r30.jpg` | 2025-03-02 |  |
| `galaxy-a27.png` | Blue | Galaxy A27 5G Blue Back Right Side 30 Degrees | `016-product-galaxy-a27-5g-blue-back-right-30.jpg` | 2026-06-25 |  |
| `galaxy-a37.png` | Awesome Lavender | Galaxy A37 Back Right Awesome Lavender | `007-galaxy-a37-awesomelavender-back-right-30.jpg` | 2026-03-25 |  |
| `galaxy-a57.png` | Awesome Icyblue | Galaxy A57 Back Right Awesome Icyblue | `025-galaxy-a57-awesomeicyblue-back-right-30.jpg` | 2026-03-25 |  |
| `galaxy-buds-core.png` | White | Galaxy Buds Core, supplied by the campaign owner (not from Mobile Press) | `1796537866366.jpeg` |  | Uploaded in chat on 6 December 2026 as the Buds Core image. Case open from the top, buds inside. Source is 1000×1000 px greyscale (product about 391×462 px): enough for its slot on page 7. |
| `galaxy-buds2-pro.png` | Graphite | 013_product_galaxy_buds2pro_graphite_case_top_combination | `013_product_galaxy_buds2pro_graphite_case_top_combination.jpg` | 2022-08-10 |  |
| `galaxy-buds3.png` | Silver | 007-galaxy-buds3-silver-case-top-open-combination | `007-galaxy-buds3-silver-case-top-open-combination.jpg` | 2024-07-10 |  |
| `galaxy-buds3-fe.png` | Black | Galaxy Buds3 FE Black Case Top Open Combination | `007-galaxy-buds3-FE-black-case-top-open-combination.jpg` | 2025-08-18 |  |
| `galaxy-buds3-pro.png` | Silver | 009-galaxy-buds3pro-silver-case-top-open-combination | `009-galaxy-buds3pro-silver-case-top-open-combination.jpg` | 2024-07-10 |  |
| `galaxy-buds4.png` | White | Galaxy Buds4 White Front | `001-galaxy-buds4-white-front.jpg` | 2026-02-26 |  |
| `galaxy-buds4-pro.png` | White | Galaxy Buds4 Pro White Front | `001-galaxy-buds4pro-white-front.jpg` | 2026-02-26 |  |
| `galaxy-fit3.png` | Gray | Galaxy Fit3, supplied by the campaign owner (not from Mobile Press) | `1796537961325.jpeg` |  | Uploaded in chat on 6 December 2026 as the Fit3 image. Front three-quarter view on black; background removed with --keep-holes so the strap loop stays see-through. Source is 624×468 px (product about 276×340 px): enough for its small slot on page 8. |
| `galaxy-flip8-folded.png` | Mint | Galaxy Z Flip8 Mint Closed Front | `033-galaxy-zflip8-mint-closed-front.jpg` | 2026-07-22 |  |
| `galaxy-flip8-unfolded.png` | Mint | Galaxy Z Flip8 Mint Open Front | `038-galaxy-zflip8-mint-open-front.jpg` | 2026-07-22 |  |
| `galaxy-fold8-folded.png` | Lavender | Galaxy Z Fold8 Lavender Closed Front Left 30 Degrees | `006-galaxy-zfold8-lavender-front-Ieft-30.jpg` | 2026-07-22 | Background removed with --outline (pale frame). |
| `galaxy-fold8-ultra-folded.png` | Cream | Galaxy Z Fold8 Ultra Cream Front Left 30 Degrees | `017-product-galaxy-zfold8-ultra-cream-front-Ieft-30.jpg` | 2026-07-22 | Background removed with --outline (pale frame). |
| `galaxy-fold8-ultra-unfolded.png` | Cream | Galaxy Z Fold8 Ultra Cream Open Front | `015-product-galaxy-zfold8-ultra-cream-open-front.jpg` | 2026-07-22 | Background removed with --outline (pale screen). |
| `galaxy-fold8-unfolded.png` | Lavender | Galaxy Z Fold8 Lavender Open Front | `004-galaxy-zfold8-lavender-open-front.jpg` | 2026-07-22 | Background removed with --outline (pale screen). |
| `galaxy-s25-fe.png` | Icy Blue | Galaxy S25 FE Icyblue Back Right30 | `016-galaxy-s25-fe-icyblue-back-r30.jpg` | 2025-09-04 |  |
| `galaxy-s26.png` | Cobalt Violet | Galaxy S26 Cobalt Violet Back Right Side 30 Degrees | `007-galaxy-s26-cobaltviolet-back-right-30.jpg` |  |  |
| `galaxy-s26-fe.png` | Blueberry | Galaxy S26 FE Blueberry Back Right 30 Degrees | `025-product-galaxy-s26-fe-blueberry-back-right-30.jpg` |  |  |
| `galaxy-s26-plus.png` | Cobalt Violet | Galaxy S26 Plus Cobalt Violet Back Right Side 30 Degrees | `007-galaxy-s26plus-cobaltviolet-back-right-30.jpg` |  |  |
| `galaxy-s26-ultra.png` | Cobalt Violet | Galaxy S26 Ultra Cobalt Violet Front & Back with S Pen | `001-galaxy-s26ultra-cobaltviolet-front-back-spen.jpg` |  |  |
| `galaxy-tab-s10-fe-plus.png` | Blue | 028-galaxy-tabs10-fe-plus-blue-front-r30 | `028-galaxy-tabs10-fe-plus-blue-front-r30.jpg` | 2025-04-02 |  |
| `galaxy-tab-s10-ultra.png` | Gray | Galaxy Tab S10 Ultra, supplied by the campaign owner (not from Mobile Press) | `324820.jpg` |  | Uploaded in chat on 6 December 2026. The source is a 7441×5261 Samsung key visual; only the tablet with its S Pen was cropped out (the SAMSUNG logo, title and "Galaxy AI is here" line are not used), then the background removed. |
| `galaxy-tab-s11-ultra.png` | Gray | Galaxy Tab S11 Ultra Gray Front Right 30 | `005-galaxy-tabs11-ultra-gray-front-r30.jpg` | 2025-09-04 |  |
| `galaxy-tab-s12-plus.png` | Silver | Galaxy Tab S12+ Silver Front Right 30 | `013-product-galaxy-tab-s12-plus-silver-front-right-30.jpg` | 2026-09-30 |  |
| `galaxy-tab-s12-ultra.png` | Gray | Galaxy Tab S12 Ultra Gray Front Right 30 | `005-product-galaxy-tab-s12-ultra-gray-front-right-30.jpg` | 2026-09-30 |  |
| `galaxy-watch-ultra-2.png` | Titanium Gray | Galaxy Watch Ultra2 Titanium Gray Front | `007-galaxy-watch-ultra2-titanium-gray-front.jpg` | 2026-07-22 |  |
| `galaxy-watch-ultra-2024.png` | Titanium Gray | Galaxy Watch Ultra Titanium Gray Front | `001-galaxy-watch-ultra-titaniumgray-front.jpg` | 2024-07-10 | Mobile Press title "Galaxy Watch Ultra Titanium Gray" (the 2024 model). |
| `galaxy-watch-ultra-2025-white.png` | Titanium White | Galaxy Watch Ultra Titanium White Front | `007-galaxy-watch-ultra-titaniumwhite-front.jpg` | 2024-07-10 | Mobile Press lists this colour as "Galaxy Watch Ultra Titanium White"; no separate 2025-edition render. Same design. |
| `galaxy-watch4.png` | Silver | 001_galaxywatch4_silver_lte_front | `001_galaxywatch4_silver_lte_front.jpg` | 2021-08-11 | Render is the LTE model front; same design as the 40mm Bluetooth offer. |
| `galaxy-watch6.png` | Graphite | 001-galaxy-watch6-graphite-40mm-front | `001-galaxy-watch6-graphite-40mm-front.jpg` | 2023-07-26 | Watch6 40mm Graphite front; the campaign offer is the 44mm. Same design, no separate 44mm front render on the site |
| `galaxy-watch8.png` | Graphite | Galaxy Watch8 Graphite 44mm Front | `019-galaxy-watch8-graphite-44mm-front.jpg` | 2025-07-09 | Render is the 44mm; offers cover 40mm and 44mm (same design). |
| `galaxy-watch8-classic.png` | Black | Galaxy Watch8 Classic Black Front | `001-galaxy-watch8-classic-black-front.jpg` | 2025-07-09 |  |
| `galaxy-watch9.png` | Silver | Galaxy Watch9 44mm Silver Front | `013-galaxy-watch9-silver-44mm-front.jpg` | 2026-07-22 | Render is the 44mm; offers cover 40mm and 44mm (same design). |

## Lifestyle photos

Mobile Press also has official Cobalt Violet lifestyle photos (for example "Galaxy S26 Series Cobalt Violet
Lifestyle", "Galaxy S26 Ultra Cobalt Violet Lifestyle"). They are not placed on these pages: under their daylight
set lighting the Cobalt Violet reads as a pale lilac, while the studio renders show it as a deep violet. Next to each
other they would look like two different colours. If they are used, use them on their own post, not beside the renders.

## Slots still empty

None: all 44 slots have an image. A07 5G, A26 and the other A-series renders were not reused for other models;
every A-series model has its own image. Add any new or replacement file to `sources.json` (with its colour) as well,
or QC will fail.
