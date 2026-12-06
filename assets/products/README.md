# Product images

Put **licensed** product images here, one file per slot, named exactly as listed in
[`docs/IMAGE_SOURCING.md`](../../docs/IMAGE_SOURCING.md) (e.g. `galaxy-s26-ultra.png`).

- Use transparent PNG or WebP cut-outs, at least 1200 px on the long side.
- Never use watermarked previews or "Editorial use only" images.
- Images are scaled with `object-fit: contain` and are never stretched. Crop tight to the product.

Run `npm run all` after adding files.

The files here now are official Samsung Mobile Press renders; where each came from is in [`SOURCES.md`](SOURCES.md).
To prepare another white-background render: `python tools/prepare_product_image.py <original> <slot>.png`.
