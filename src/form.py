#!/usr/bin/env python3
"""Fill-in spreadsheet for the details the brief did not supply.

  python3 src/form.py make  [--out forms/campaign-details.xlsx]
      Writes an Excel workbook (also opens in Google Sheets / Numbers) listing every price entry
      with a yellow RRP column, the price labels still to be named, store details, the page-9
      bundle fields and the product-image checklist. Values already in campaign.json are prefilled.

  python3 src/form.py apply <filled.xlsx> [--dry-run]
      Copies the yellow cells back into campaign.json. Promo prices and freebies are never read
      from the sheet: they come from the brief. Then run `npm run all`.

Needs openpyxl (pip install openpyxl).
"""
import json
import re
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill, Protection
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
CAMPAIGN = ROOT / 'campaign.json'

BLUE, INK, GREY = '1428A0', '0B0D12', '8A93A3'
HEAD = PatternFill('solid', fgColor=BLUE)
FILL = PatternFill('solid', fgColor='FFF4C2')   # cells to fill in
RO = PatternFill('solid', fgColor='F3F5F8')     # read-only
WRAP = Alignment(wrap_text=True, vertical='top')
STORE_FIELDS = [
    ('location', 'Store location', 'Footer of every page, next to the pin icon. Keep it short, e.g. "Lot G-23, Sunway Pyramid, Petaling Jaya".'),
    ('contact', 'Contact number', 'Footer of every page, e.g. "+60 3-1234 5678". Leave blank to leave it out.'),
    ('validity', 'Campaign validity dates', 'Footer of every page, shown as "Valid: …", e.g. "1–31 December 2026".'),
    ('disclaimer', 'Disclaimer (optional)', 'Small line under the footer, e.g. "Terms and conditions apply." Leave blank to hide it.'),
]
NO_BUNDLE = re.compile(r'^(no bundle( offer)?|none|no|n/a|-|—)$', re.I)
LABEL_HINT = {
    'variantLabel': 'The brief gives two prices. What separates them (e.g. the RAM/storage of each)?',
    'condition': 'The brief gives two prices. What condition applies to this price?',
}


def load():
    return json.loads(CAMPAIGN.read_text(encoding='utf-8'))


def catalogue(data):
    """Every offer on pages 1-8, in page order: (page, product id, offer index, product, offer)."""
    out, seen = [], set()
    for pg in data['pages']:
        if pg['n'] > 8:
            continue
        refs = [pg.get('hero')] + pg.get('ultra', []) + pg.get('products', [])
        for ref in filter(None, refs):
            pid = ref.split('#')[0]
            if pid in seen:
                continue
            seen.add(pid)
            p = data['products'][pid]
            for i, o in enumerate(p['offers']):
                out.append((pg['n'], pid, i, p, o))
    return out


def label_key(o):
    return next((k for k in ('variantLabel', 'condition') if k in o), None)


def offer_name(data, ref):
    pid, i = ref.split('#')
    p = data['products'][pid]
    o = p['offers'][int(i)]
    return f"{p['name']}{' ' + o['variant'] if o.get('variant') else ''} (promo RM{o['promo']:,})"


# ----------------------------------------------------------------------------------- make
def style_header(ws, row, widths):
    for col, w in enumerate(widths, 1):
        c = ws.cell(row=row, column=col)
        c.fill, c.font, c.alignment = HEAD, Font(bold=True, color='FFFFFF'), Alignment(wrap_text=True, vertical='center')
        ws.column_dimensions[c.column_letter].width = w
    ws.row_dimensions[row].height = 32


def title(ws, text, note):
    ws['A1'] = text
    ws['A1'].font = Font(bold=True, size=16, color=BLUE)
    ws['A2'] = note
    ws['A2'].font = Font(italic=True, color=GREY)


def make(out):
    data = load()
    wb = Workbook()

    # --- Start here
    ws = wb.active
    ws.title = 'Start here'
    title(ws, 'Samsung Galaxy campaign: details to fill in', 'Only the yellow cells are read back. Everything else is for reference.')
    steps = [
        ('Prices', 'Type the official RRP in the yellow "RRP (RM)" column, as a number (e.g. 1299). Leave a cell blank if you do not have the official RRP: the page keeps showing "RM [RRP]". Never estimate an RRP.'),
        ('Prices', 'Four products have two promo prices in the brief but nothing that says which is which (A07 4G, Buds 4, Buds 4 Pro, Watch Ultra 2). Their "Label" cells are yellow. A07 4G is labelled; Buds 4, Buds 4 Pro and Watch Ultra 2 show no label unless you enter one here, and then it appears as a chip next to the price.'),
        ('Store & bundles', 'Store location and campaign validity dates appear in the footer of every page, and the contact number too if you enter one (it is left out while blank). Bundle price and bundle freebie (page 9) only if they are official offers: leave them blank otherwise.'),
        ('Images', 'Checklist of the 44 product photos the pages need, with a Shutterstock search link for each. The two tick columns are for your own licence tracking; they are not read back.'),
        ('Grey cells', 'Promo prices and freebies come from your brief. They are not read back, so editing them here changes nothing. To change one, say so in the chat (the brief file and the QC check are updated together).'),
        ('Send it back', 'Upload the filled file to the forms/ folder of the GitHub branch (Add file > Upload files), or copy the filled rows and paste them into the Claude chat. The pages are then rebuilt and re-checked.'),
    ]
    ws.append([])
    ws.append(['Sheet', 'What to do'])
    style_header(ws, 4, [18, 110])
    for s in steps:
        ws.append(list(s))
        ws.cell(row=ws.max_row, column=2).alignment = WRAP
        ws.row_dimensions[ws.max_row].height = 48

    # --- Prices
    ws = wb.create_sheet('Prices')
    title(ws, 'Prices: RRP and price labels', 'ID links each row to the campaign. Do not change or sort the ID column.')
    cols = ['ID', 'Page', 'Product', 'Variant', 'Promo price (RM)', 'Freebie', 'RRP (RM)', 'Label for this price', 'Your notes (not read)']
    ws.append([])
    ws.append(cols)
    hr = ws.max_row
    style_header(ws, hr, [13, 6, 26, 14, 12, 34, 12, 30, 34])
    dv = DataValidation(type='whole', operator='between', formula1='1', formula2='200000', allow_blank=True,
                        showErrorMessage=True, errorTitle='RRP', error='Enter the RRP as a whole number of ringgit, e.g. 1299.')
    ws.add_data_validation(dv)
    for page, pid, i, p, o in catalogue(data):
        lk = label_key(o)
        ws.append([f'{pid}#{i}', page, p['name'], o.get('variant') or '', o['promo'],
                   o['freebie'] if o['freebie'] is not None else '(none; FREEBIE line not shown)' if p.get('hideFreebie') else '(none specified)',
                   'Markdown price: no RRP shown' if o.get('markdown') else 'No RRP shown (store request)' if o.get('noRrp') else o.get('rrp'), (o.get(lk) or '') if lk else 'n/a', ''])
        r = ws.max_row
        for c in range(1, 7):
            ws.cell(row=r, column=c).fill = RO
        ws.cell(row=r, column=1).font = Font(color=GREY, size=9)
        ws.cell(row=r, column=5).number_format = '#,##0'
        g = ws.cell(row=r, column=7)
        if o.get('markdown') or o.get('noRrp'):
            g.fill = RO  # the store asked for no RRP on this price, so there is nothing to fill in
        else:
            g.fill, g.protection, g.number_format = FILL, Protection(locked=False), '#,##0'
        dv.add(g.coordinate)
        h = ws.cell(row=r, column=8)
        if lk:
            h.fill, h.protection = FILL, Protection(locked=False)
            h.comment = None
            ws.cell(row=r, column=9).value = LABEL_HINT[lk]
            ws.cell(row=r, column=9).font = Font(italic=True, color=GREY)
        else:
            h.font = Font(color=GREY)
        ws.cell(row=r, column=9).protection = Protection(locked=False)
        ws.cell(row=r, column=9).alignment = WRAP
    ws.freeze_panes = ws.cell(row=hr + 1, column=4)

    # --- Store & bundles
    ws = wb.create_sheet('Store & bundles')
    title(ws, 'Store details and page-9 bundles', 'Fill the yellow cells. Blank cells keep their [placeholder] on the pages.')
    ws.append([])
    ws.append(['Key', 'Field', 'Value', 'Where it appears'])
    style_header(ws, ws.max_row, [12, 26, 46, 80])
    for key, label, where in STORE_FIELDS:
        ws.append([f'store.{key}', label, data['store'].get(key), where])
        r = ws.max_row
        v = ws.cell(row=r, column=3)
        v.fill, v.protection, v.number_format = FILL, Protection(locked=False), '@'
        ws.cell(row=r, column=1).font = Font(color=GREY, size=9)
        ws.cell(row=r, column=4).alignment = WRAP
    p9 = next(pg for pg in data['pages'] if pg['layout'] == 'ecosystem')
    ws.append([])
    ws.append(['Key', 'Bundle (page 9)', 'Bundle price (RM)', 'Bundle freebie', 'Items shown (individual promo prices)'])
    style_header(ws, ws.max_row, [12, 26, 46, 80, 70])
    ws.column_dimensions['C'].width = 22
    ws.column_dimensions['D'].width = 40
    for bi, b in enumerate(p9['bundles']):
        ws.append([f'bundle.{bi}', b['title'], b.get('bundlePrice'), b.get('bundleFreebie') if b.get('bundleOffer', True) else 'no bundle',
                   ' + '.join(offer_name(data, ref) for ref in b['items'])])
        r = ws.max_row
        for c in (3, 4):
            ws.cell(row=r, column=c).fill, ws.cell(row=r, column=c).protection = FILL, Protection(locked=False)
        ws.cell(row=r, column=3).number_format = '#,##0'
        ws.cell(row=r, column=1).font = Font(color=GREY, size=9)
        ws.cell(row=r, column=5).alignment = WRAP
    bdv = DataValidation(type='whole', operator='between', formula1='1', formula2='500000', allow_blank=True,
                         showErrorMessage=True, errorTitle='Bundle price', error='Enter the bundle price as a whole number of ringgit.')
    ws.add_data_validation(bdv)
    bdv.add(f'C{ws.max_row - len(p9["bundles"]) + 1}:C{ws.max_row}')
    ws.append([])
    ws.append(['', 'Only enter a bundle price or freebie that is an official offer. Type "no bundle" to hide both boxes for that pairing.'])
    ws.cell(row=ws.max_row, column=2).font = Font(italic=True, color=GREY)

    # --- Images
    ws = wb.create_sheet('Images')
    title(ws, 'Product images (44 slots)', 'Licensed, unwatermarked, not "Editorial use only". Transparent PNG preferred, 1200 px+ on the long side.')
    ws.append([])
    ws.append(['File name expected', 'Product', 'Used on page(s)', 'Shutterstock search', 'In the repo?', 'Licence checked: commercial use, not editorial-only (tick)', 'Licence / image ID (your notes)'])
    style_header(ws, ws.max_row, [30, 34, 12, 60, 14, 22, 30])
    dom_file = ROOT / 'build/qc-dom.json'
    dom = json.loads(dom_file.read_text()) if dom_file.exists() else {'pages': []}
    kind = {'buds': 'product photography', 'watch': 'product photography', 'watch-ultra': 'product photography', 'band': 'product photography'}
    seen = {}
    for p in data['products'].values():
        poses = [('-folded', 'folded'), ('-unfolded', 'unfolded')] if p['device'] in ('flip', 'fold') else [('', '')]
        for suffix, pose in poses:
            stem = p['image'] + suffix
            seen.setdefault(stem, {'names': [], 'pose': pose, 'device': p['device']})['names'].append(p['name'])
    for stem, s in seen.items():
        pages = [pg['n'] for pg in dom['pages'] if stem in pg['missingSlots'] + pg['filledSlots']]
        name = re.sub(r' (64GB|128GB)$', '', s['names'][0])
        query = f"Samsung {name}{' ' + s['pose'] if s['pose'] else ''} {kind.get(s['device'], 'product render')}"
        slug = re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', query.lower().replace('+', ' plus')))
        url = f'https://www.shutterstock.com/search/{slug}'
        have = next((f.name for f in (ROOT / 'assets/products').glob(stem + '.*') if f.suffix.lower() in ('.png', '.webp', '.jpg', '.jpeg', '.avif')), None)
        ws.append([stem + '.png', ', '.join(dict.fromkeys(s['names'])) + (f" ({s['pose']})" if s['pose'] else ''),
                   ', '.join(map(str, pages)), url, f'yes ({have})' if have else 'not yet', '', ''])
        r = ws.max_row
        link = ws.cell(row=r, column=4)
        link.hyperlink, link.font = url, Font(color=BLUE, underline='single')
        for c in (6, 7):
            ws.cell(row=r, column=c).fill = FILL
    ws.freeze_panes = 'B5'

    out.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out)
    n = len(catalogue(data))
    print(f'{out.relative_to(ROOT)}: {n} price rows, {len(STORE_FIELDS)} store fields, {len(p9["bundles"])} bundles, {len(seen)} image slots')


# ---------------------------------------------------------------------------------- apply
class FormError(Exception):
    pass


def money(v, where):
    if v is None or (isinstance(v, str) and v.strip() in ('', '-', '—', 'n/a')):
        return None
    if isinstance(v, (int, float)):
        if float(v) != int(v):
            raise FormError(f'{where}: {v} is not a whole number of ringgit')
        return int(v)
    s = re.sub(r'(?i)^\s*rm\s*', '', str(v)).replace(',', '').strip()
    if not re.fullmatch(r'\d+(\.0+)?', s):
        raise FormError(f'{where}: "{v}" is not a price (use a number like 1299)')
    return int(float(s))


def text(v):
    if v is None:
        return None
    s = re.sub(r'\s+', ' ', str(v)).strip()
    return None if s in ('', 'n/a', '—') else s


def find_header(ws, first):
    for row in ws.iter_rows(min_row=1, max_row=20):
        if row[0].value == first:
            return row[0].row
    raise FormError(f'Sheet "{ws.title}" has no header row starting with "{first}"')


def read_form(path, data):
    wb = load_workbook(path, data_only=True)
    for name in ('Prices', 'Store & bundles'):
        if name not in wb.sheetnames:
            raise FormError(f'"{path.name}" has no "{name}" sheet. Is it the campaign-details form?')
    new = json.loads(json.dumps(data))
    changes, warnings = [], []
    known = {f'{pid}#{i}': (p, o) for _, pid, i, p, o in catalogue(data)}
    seen = set()

    ws = wb['Prices']
    hr = find_header(ws, 'ID')
    for row in ws.iter_rows(min_row=hr + 1, values_only=True):
        if not row or not row[0]:
            continue
        ref = str(row[0]).strip()
        if ref not in known:
            raise FormError(f'Prices: unknown ID "{ref}". Do not edit the ID column.')
        seen.add(ref)
        pid, i = ref.split('#')
        p, o = known[ref]
        no = new['products'][pid]['offers'][int(i)]
        label = f"{p['name']}{' ' + o['variant'] if o.get('variant') else ''} (RM{o['promo']:,})"
        if row[4] is not None and money(row[4], f'Prices {ref} promo') != o['promo']:
            warnings.append(f'{label}: promo price in the sheet ({row[4]}) differs from the brief. Ignored: promo prices only come from the brief.')
        if o.get('markdown') or o.get('noRrp'):
            if row[6] is not None and not str(row[6]).startswith(('Markdown price', 'No RRP shown')):
                warnings.append(f'{label}: has no RRP at the store\'s request, so the RRP entered was NOT applied.')
            continue
        rrp = money(row[6], f'Prices {label}, RRP')
        if rrp is not None and rrp < o['promo']:
            warnings.append(f'{label}: RRP RM{rrp:,} is below the promo price, so it was NOT applied. Check the figure.')
            rrp = o.get('rrp')
        if rrp != o.get('rrp'):
            no['rrp'] = rrp
            changes.append(f"{label}: RRP {('RM%s' % format(o['rrp'], ',')) if o.get('rrp') else '[RRP]'} -> {('RM%s' % format(rrp, ',')) if rrp else '[RRP]'}")
        if rrp is not None and rrp == o['promo']:
            warnings.append(f'{label}: RRP equals the promo price (RM{rrp:,}), so the page shows no saving.')
        lk = label_key(o)
        lab = text(row[7]) if len(row) > 7 else None
        if lk:
            if lab != o.get(lk):
                no[lk] = lab
                changes.append(f'{label}: label {o.get(lk) or "[placeholder]"} -> {lab or "[placeholder]"}')
        elif lab:
            warnings.append(f'{label}: a label was entered but this price has no label field. Ignored.')
    missing = set(known) - seen
    if missing:
        raise FormError(f'Prices: {len(missing)} rows are missing from the sheet ({", ".join(sorted(missing)[:5])}...). Use a fresh form.')

    ws = wb['Store & bundles']
    hr = find_header(ws, 'Key')
    p9i = next(k for k, pg in enumerate(new['pages']) if pg['layout'] == 'ecosystem')
    for row in ws.iter_rows(min_row=hr + 1, values_only=True):
        key = str(row[0]).strip() if row and row[0] else ''
        if key.startswith('store.'):
            f = key.split('.', 1)[1]
            v = text(row[2])
            if f not in dict((k, 1) for k, _, _ in STORE_FIELDS):
                raise FormError(f'Store & bundles: unknown key {key}')
            where = dict((k, w) for k, _, w in STORE_FIELDS)[f]
            if text(row[3]) != text(where):
                warnings.append(f'Store {f}: the "Where it appears" column was edited ({text(row[3]) or "cleared"}). Only the Value column is read.')
            if v != data['store'].get(f):
                new['store'][f] = v
                changes.append(f'Store {f}: {data["store"].get(f) or "[placeholder]"} -> {v or "[placeholder]"}')
        elif key.startswith('bundle.'):
            bi = int(key.split('.', 1)[1])
            b = new['pages'][p9i]['bundles'][bi]
            cells = [text(row[2]) if isinstance(row[2], str) else row[2], text(row[3])]
            none = any(isinstance(c, str) and NO_BUNDLE.match(c) for c in cells)
            offer = not none
            if offer != b.get('bundleOffer', True):
                changes.append(f'Bundle "{b["title"]}": {"no bundle offer (price and freebie boxes hidden)" if none else "bundle offer shown"}')
                b['bundleOffer'] = offer
            price = None if none else money(row[2], f'Bundle "{b["title"]}" price')
            gift = None if none else text(row[3])
            if price != b.get('bundlePrice'):
                changes.append(f'Bundle "{b["title"]}": price {b.get("bundlePrice") or "[Price]"} -> {price or "[Price]"}')
                b['bundlePrice'] = price
            if gift != b.get('bundleFreebie'):
                changes.append(f'Bundle "{b["title"]}": freebie {b.get("bundleFreebie") or "[Freebie]"} -> {gift or "[Freebie]"}')
                b['bundleFreebie'] = gift
            if price is not None or gift is not None:
                warnings.append(f'Bundle "{b["title"]}": confirm the bundle price/freebie is an official offer.')
    return new, changes, warnings


# Edits campaign.json in place so its hand-made layout survives; falls back to a plain rewrite
# if a targeted edit cannot be verified.
VALUE = r'(null|true|false|-?\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*")'


def _set(seg, key, value):
    pat = re.compile(r'("%s":\s*)%s' % (re.escape(key), VALUE))
    if len(pat.findall(seg)) != 1:
        raise ValueError(key)
    return pat.sub(lambda m: m.group(1) + json.dumps(value, ensure_ascii=False), seg, count=1)


def _span(text, start_pat, end_pat, frm=0):
    m = re.compile(start_pat, re.M).search(text, frm)
    if not m:
        raise ValueError(start_pat)
    e = re.compile(end_pat, re.M).search(text, m.end())
    return m.start(), (e.start() if e else len(text))


def write_campaign(old, new):
    src = CAMPAIGN.read_text(encoding='utf-8')
    try:
        t = src
        for pid, p in new['products'].items():
            for i, o in enumerate(p['offers']):
                oo = old['products'][pid]['offers'][i]
                for k in ('rrp', 'variantLabel', 'condition'):
                    if k in o and o[k] != oo.get(k):
                        a, b = _span(t, r'^\s*"%s":\s*\{' % re.escape(pid), r'^\s*"[^"]+":\s*\{\s*"name"|^  \}')
                        block = t[a:b]
                        offers = list(re.finditer(r'\{[^{}]*"promo":[^{}]*\}', block))
                        seg = offers[i]
                        block = block[:seg.start()] + _set(seg.group(0), k, o[k]) + block[seg.end():]
                        t = t[:a] + block + t[b:]
        for k, v in new['store'].items():
            if v != old['store'].get(k):
                a, b = _span(t, r'^  "store":\s*\{', r'^  \}')
                t = t[:a] + _set(t[a:b], k, v) + t[b:]
        for pg_new, pg_old in zip(new['pages'], old['pages']):
            for b_new, b_old in zip(pg_new.get('bundles', []), pg_old.get('bundles', [])):
                for k in ('bundlePrice', 'bundleFreebie', 'bundleOffer'):
                    if b_new.get(k) != b_old.get(k):
                        a, b = _span(t, r'\{\s*"title":\s*%s' % re.escape(json.dumps(b_new['title'], ensure_ascii=False)), r'\}')
                        t = t[:a] + _set(t[a:b + 1], k, b_new[k]) + t[b + 1:]
        if json.loads(t) != new:
            raise ValueError('verify')
    except (ValueError, IndexError):
        t = json.dumps(new, indent=2, ensure_ascii=False) + '\n'
        print('note: campaign.json was rewritten in plain formatting (content verified).')
    CAMPAIGN.write_text(t, encoding='utf-8')


def apply(path, dry):
    data = load()
    try:
        new, changes, warnings = read_form(path, data)
    except FormError as e:
        print(f'error: {e}')
        sys.exit(1)
    for c in changes:
        print('  ' + c)
    for w in warnings:
        print('  warning: ' + w)
    rows = catalogue(new)
    rows = [r for r in rows if not (r[-1].get('markdown') or r[-1].get('noRrp'))]  # no RRP at the store's request
    filled = sum(1 for *_, o in rows if o.get('rrp') is not None)
    print(f'{len(changes)} change(s). RRP filled for {filled} of {len(rows)} price entries.')
    if dry or not changes:
        print('dry run: campaign.json not changed.' if dry else 'campaign.json already up to date.')
        return
    write_campaign(data, new)
    print('campaign.json updated. Next: npm run all')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['make']:
        out = Path(args[args.index('--out') + 1]) if '--out' in args else ROOT / 'forms/campaign-details.xlsx'
        make(out.resolve())
    elif args[:1] == ['apply'] and len(args) >= 2:
        apply(Path(args[1]).resolve(), '--dry-run' in args)
    else:
        print(__doc__)
        sys.exit(2)
