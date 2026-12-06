#!/usr/bin/env python3
"""Turn an official product render (usually a JPG on a white background) into a campaign image slot file.

  prepare_product_image.py <source image> <assets/products/slot.png> [--max 1600] [--outline] [--keep-holes]

Steps, and nothing else: remove the plain background (rembg, isnet-general-use model), trim to the
product with a small margin, scale down so the long side is at most --max px, save as PNG with alpha.
The device itself is not retouched, recoloured, reshaped or regenerated.

--outline is for devices whose screen or frame is nearly white, where the background model can cut into
the device. It also keeps everything that is not plain white background reachable from the image edge (the
device outline), so a pale screen stays whole. Use it only on shadow-free renders on pure white.

--keep-holes skips the step that makes enclosed see-through areas opaque. Use it for products with real
openings, such as a watch strap loop, where the background shows through inside the product.

Needs: pip install "rembg[cpu]" pillow   (the model downloads on first use).
"""
import sys
from PIL import Image
from rembg import new_session, remove

_session = None


def fill_enclosed_holes(alpha):
    """The background model sometimes clears pale areas inside a device (e.g. a bright screen corner).
    Anything transparent that is fully enclosed by the product is part of the product, so make it opaque
    again with its original pixels. Background that touches the image edge is left alone."""
    from PIL import ImageChops, ImageDraw
    solid = alpha.point(lambda a: 255 if a > 128 else 0)
    w, h = solid.size
    padded = Image.new('L', (w + 2, h + 2), 0)
    padded.paste(solid, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)            # background reachable from the edge -> 128
    holes = padded.crop((1, 1, w + 1, h + 1)).point(lambda v: 255 if v == 0 else 0)
    return ImageChops.lighter(alpha, holes)


def outline_mask(im, white=246):
    """Everything except the near-white background connected to the image edge, with a 1 px soft edge."""
    from PIL import ImageChops, ImageDraw, ImageFilter
    r, g, b = im.filter(ImageFilter.BoxBlur(1)).split()
    darkest = ImageChops.darker(ImageChops.darker(r, g), b)
    bg = darkest.point(lambda v: 255 if v >= white else 0)
    w, h = bg.size
    padded = Image.new('L', (w + 2, h + 2), 255)
    padded.paste(bg, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)            # white reachable from the edge -> 128
    device = padded.crop((1, 1, w + 1, h + 1)).point(lambda v: 0 if v == 128 else 255)
    device = device.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))  # drop JPEG specks
    return device.filter(ImageFilter.GaussianBlur(0.8))


def prepare(src, dest, max_side=1600, outline=False, keep_holes=False):
    global _session
    _session = _session or new_session('isnet-general-use')
    im = Image.open(src).convert('RGB')
    mask = remove(im, session=_session, only_mask=True, post_process_mask=True)  # background model -> alpha only
    alpha = mask.convert('L')
    if outline:
        from PIL import ImageChops
        alpha = ImageChops.lighter(alpha, outline_mask(im))
    if not keep_holes:
        alpha = fill_enclosed_holes(alpha)
    cut = im.copy()          # the original pixels, untouched
    cut.putalpha(alpha)
    bbox = alpha.point(lambda a: 255 if a > 10 else 0).getbbox()
    if not bbox:
        raise SystemExit(f'{src}: no product found')
    l, t, r, b = bbox
    pad = int(max(r - l, b - t) * 0.02)
    cut = cut.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))
    cut.thumbnail((max_side, max_side), Image.LANCZOS)
    cut.save(dest, optimize=True)
    return cut.size


if __name__ == '__main__':
    args = sys.argv[1:]
    mx = int(args[args.index('--max') + 1]) if '--max' in args else 1600
    print(prepare(args[0], args[1], mx, outline='--outline' in args, keep_holes='--keep-holes' in args))
