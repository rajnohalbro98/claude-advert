// HTML generation for the 10 campaign pages. Pure functions of campaign.json + the files
// present in assets/. No product data lives here: every name, price and freebie comes from JSON.
import fs from 'node:fs';
import * as xmasArt from './xmas-art.mjs';
import path from 'node:path';

const IMG_EXT = ['png', 'webp', 'jpg', 'jpeg', 'avif'];

// Placeholder silhouette proportions (width / height) per device type. These are only used
// while no licensed image exists for a slot; they are deliberately plain dashed outlines,
// not drawings of any device.
const GHOST_ASPECT = {
  phone: 0.47, 'flip-folded': 0.9, 'flip-unfolded': 0.44, 'fold-folded': 0.42, 'fold-unfolded': 0.88,
  tablet: 1.55, buds: 1.2, watch: 0.62, 'watch-ultra': 0.62, band: 0.34,
};

const ICON = {
  gift: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
  pin: '<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  cal: '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  arrow: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
};

// Runs in the page before capture: equalises name/chip/freebie heights of cards that sit side
// by side, so promo prices line up across a row. Purely cosmetic.
const ALIGN_SCRIPT = `<script>
(function(){
  function align(){
    document.querySelectorAll('[data-align]').forEach(function(grid){
      var sels = grid.getAttribute('data-align').split(',');
      var rows = {};
      Array.prototype.forEach.call(grid.children, function(c){ var k = Math.round(c.getBoundingClientRect().top); (rows[k] = rows[k] || []).push(c); });
      Object.keys(rows).forEach(function(k){
        sels.forEach(function(sel){
          var els = rows[k].map(function(c){ return c.querySelector(sel); }).filter(Boolean);
          var h = Math.max.apply(null, els.map(function(e){ return e.getBoundingClientRect().height; }));
          els.forEach(function(e){ e.style.minHeight = h + 'px'; });
        });
      });
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(align); else window.addEventListener('load', align);
})();
</script>`;

export function createRenderer({ root, data, outDir }) {
  const P = data.placeholders;
  const total = data.pages.length;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => Number(n).toLocaleString('en-US');
  const rel = (abs) => path.relative(outDir, abs).split(path.sep).join('/');
  const ph = (text) => `<span class="ph">${esc(text)}</span>`;
  const val = (v, placeholder) => (v == null || v === '' ? ph(placeholder) : esc(v));

  const assetsUsed = new Set();
  const assetsMissing = new Set();

  function findFile(dir, stem) {
    for (const ext of IMG_EXT) {
      const f = path.join(root, dir, `${stem}.${ext}`);
      if (fs.existsSync(f)) return f;
    }
    return null;
  }

  function product(id) {
    const p = data.products[id];
    if (!p) throw new Error(`Unknown product id "${id}" in campaign.json`);
    return { id, ...p };
  }
  function ref(r) {
    const [id, i = '0'] = r.split('#');
    const p = product(id);
    const idx = Number(i);
    if (!p.offers[idx]) throw new Error(`Offer ${r} does not exist`);
    return { p, o: p.offers[idx], idx };
  }

  // ---------- atoms ----------
  function slot(stem, shape, { cls = '' } = {}) {
    const file = findFile('assets/products', stem);
    if (file) {
      assetsUsed.add(stem);
      return `<div class="slot ${cls}" data-slot="${stem}"><img class="prod" src="${rel(file)}" alt=""></div>`;
    }
    assetsMissing.add(stem);
    const a = GHOST_ASPECT[shape] ?? 0.5;
    const vertical = a < 0.75 ? 'vertical' : '';
    return `<div class="slot ${cls}" data-slot="${stem}" data-missing="1">
      <div class="ghost ghost--${shape} ${vertical}" style="--a:${a}"><span class="ghost-label" data-qc-ignore="1"><em>IMAGE SLOT</em> <span>${esc(stem)}</span></span></div></div>`;
  }
  function productSlot(p, opts = {}) {
    if (p.device === 'flip') return slot(`${p.image}-folded`, 'flip-folded', opts);
    if (p.device === 'fold') return slot(`${p.image}-unfolded`, 'fold-unfolded', opts);
    return slot(p.image, p.device, opts);
  }

  function pname(p, cls = '') {
    const model = p.name.replace(/^Galaxy\s+/, '');
    return `<div class="pname ${cls}"><span class="pn-brand">Galaxy</span> <span class="pn-model">${esc(model)}</span></div>`;
  }

  function chips(o, cls = '') {
    let out = '';
    if ('variant' in o) out += `<span class="chip">${val(o.variant, P.variant)}</span>`;
    if ('variantLabel' in o) out += `<span class="chip">${val(o.variantLabel, P.variant)}</span>`; // store-supplied label, not part of the brief name
    if ('condition' in o && (o.condition != null || P.condition != null)) out += `<span class="chip">${val(o.condition, P.condition)}</span>`; // null placeholder = hidden when empty
    return out ? `<div class="chips ${cls}">${out}</div>` : '';
  }

  // Total saving = RRP - promo, shown only when both are known and the RRP is higher. Never estimated.
  function savePill(o) {
    if (o.markdown || o.noRrp || o.rrp == null || !(o.rrp > o.promo)) return '';
    return `<span class="pb-save" data-qc="save" data-save="${o.rrp - o.promo}">SAVE RM${money(o.rrp - o.promo)}</span>`;
  }

  // At the store's request some prices have no RRP line and no saving: "noRrp": true keeps the
  // PROMO PRICE label; "markdown": true also changes the label to MARKDOWN PRICE.
  function pb(o, size = 'sm') {
    const rrpLine = o.markdown || o.noRrp ? '' : `<div class="pb-rrp" data-qc="rrp"><span class="rrp-t">RRP: RM${o.rrp == null ? ' ' + ph(P.rrp) : esc(money(o.rrp))}</span>${savePill(o)}</div>`;
    return `<div class="pb pb-${size}${o.markdown ? ' pb-markdown' : ''}">
      ${rrpLine}
      <div class="pb-label" data-qc="label">${o.markdown ? 'MARKDOWN PRICE' : 'PROMO PRICE'}</div>
      <div class="pb-promo" data-qc="promo" data-promo="${o.promo}"><span class="pb-cur">RM</span><span class="pb-amt">${money(o.promo)}</span></div>
    </div>`;
  }

  // At the store's request, products with "hideFreebie": true show no FREEBIE line. Only products with no
  // freebie can be hidden (QC fails otherwise), so a real free gift is never dropped from a page.
  function fbOf(p, freebie, cls = '') {
    return p.hideFreebie && freebie == null ? '' : fb(freebie, cls);
  }

  function fb(freebie, cls = '') {
    const none = freebie == null;
    const keep = (t) => t.split(' + ').map((part) => `<span class="nw">${esc(part)}</span>`).join(' + ');
    return `<div class="fb ${none ? 'none' : ''} ${cls}" data-qc="freebie">${ICON.gift}<span><b>FREEBIE:</b> <span class="fb-val">${none ? esc(P.noFreebie) : keep(freebie)}</span></span></div>`;
  }
  const sharedFreebie = (offers) => offers.every((o) => o.freebie === offers[0].freebie);
  const offerAttr = (p, i) => `data-offer="${p.id}#${i}"`;

  // ---------- molecules ----------
  // Single-offer card. Layout is chosen by modifier class:
  //   (none)  name + RRP beside a right-hand image, price + freebie full width below
  //   cs-h    image on the left, all text to the right
  //   cs-flat same as default without card chrome (rows inside a column card)
  function cardSingle(r, { cls = '', size = 'sm', flat = false } = {}) {
    const { p, o, idx } = typeof r === 'string' ? ref(r) : r;
    return `<div class="${flat ? 'cs-flat' : 'card'} cs ${cls}" data-product="${p.id}">
      <div class="cs-head">${pname(p)}</div>
      ${chips(o, 'cs-chips')}
      ${productSlot(p, { cls: 'cs-img' })}
      <div class="offer" ${offerAttr(p, idx)}>${pb(o, size)}</div>
      ${fbOf(p, o.freebie)}
    </div>`;
  }

  // Multi-offer card: name + image on top, offers side by side, shared freebie at the bottom.
  function cardMulti(id, { cls = '', size = 'sm' } = {}) {
    const p = product(id);
    const shared = sharedFreebie(p.offers);
    const offers = p.offers.map((o, i) => `<div class="offer cm-offer" ${offerAttr(p, i)}>${chips(o)}${pb(o, size)}${shared ? '' : fbOf(p, o.freebie)}</div>`).join('');
    return `<div class="card cm ${cls}" data-product="${p.id}">
      <div class="cm-head">${pname(p)}</div>
      ${productSlot(p, { cls: 'cm-img' })}
      <div class="cm-offers" style="grid-template-columns:repeat(${p.offers.length},minmax(0,1fr))">${offers}</div>
      ${shared ? fbOf(p, p.offers[0].freebie) : ''}
    </div>`;
  }

  // Flat product group used inside column cards: name + image on top, offers stacked below.
  function cardGroup(id, { cls = '', size = 'sm' } = {}) {
    const p = product(id);
    const shared = sharedFreebie(p.offers);
    const offers = p.offers.map((o, i) => `<div class="offer grp-offer" ${offerAttr(p, i)}>${chips(o)}${pb(o, size)}${shared ? '' : fbOf(p, o.freebie)}</div>`).join('');
    return `<div class="cs-flat grp ${cls}" data-product="${p.id}">
      <div class="grp-head">${pname(p)}</div>
      ${productSlot(p, { cls: 'grp-img' })}
      <div class="grp-offers">${offers}</div>
      ${shared ? fbOf(p, p.offers[0].freebie) : ''}
    </div>`;
  }

  // Card whose offers are stacked rows: [chip / RRP] on the left, [PROMO PRICE / amount] on the right.
  //   hr      image left, text right (hero)        hr-top  image on top
  function cardRows(id, { cls = '', size = 'lg', nameCls = 'pname-xl', fbCls = 'fb-lg' } = {}) {
    const p = product(id);
    const shared = sharedFreebie(p.offers);
    const rows = p.offers.map((o, i) => `<div class="offer hr-row" ${offerAttr(p, i)}>${chips(o)}${pb(o, size)}${shared ? '' : fbOf(p, o.freebie)}</div>`).join('');
    return `<div class="card hr ${cls}" data-product="${p.id}">
      ${productSlot(p, { cls: 'hr-img' })}
      <div class="hr-body">
        ${pname(p, nameCls)}
        <div class="hr-rows">${rows}</div>
        ${shared ? fbOf(p, p.offers[0].freebie, fbCls) : ''}
      </div>
    </div>`;
  }

  // Tall hero column: image, name, offers as stacked blocks (chip + RRP line, then promo).
  function heroColumn(id, { cls = '', size = 'lg' } = {}) {
    const p = product(id);
    const shared = sharedFreebie(p.offers);
    const blocks = p.offers.map((o, i) => `<div class="offer vb" ${offerAttr(p, i)}>${chips(o)}${pb(o, size)}${shared ? '' : fbOf(p, o.freebie)}</div>`).join('');
    return `<div class="card hc ${cls}" data-product="${p.id}">
      ${productSlot(p, { cls: 'hc-img' })}
      ${pname(p, 'pname-xl')}
      <div class="hc-blocks">${blocks}</div>
      ${shared ? fbOf(p, p.offers[0].freebie, 'fb-lg') : ''}
    </div>`;
  }

  // Price matrix: rows = products, columns = variants (matched by variant prefix; any suffix,
  // e.g. "5G" in "512GB 5G", becomes a chip beside the product name).
  function matchCol(variant, cols) {
    for (const c of cols) {
      if (variant === c) return { col: c, note: null };
      if (variant && variant.startsWith(c + ' ')) return { col: c, note: variant.slice(c.length + 1) };
    }
    return null;
  }
  function matrixRow(p, cols) {
    p.offers.forEach((o) => { if (!matchCol(o.variant, cols)) throw new Error(`${p.id}: variant "${o.variant}" has no matrix column`); });
    if (!sharedFreebie(p.offers)) throw new Error(`${p.id}: matrix rows need one shared freebie`);
    const notes = new Set();
    const cells = cols.map((c) => {
      const i = p.offers.findIndex((o) => matchCol(o.variant, cols).col === c);
      if (i < 0) return `<div class="mx-cell empty"></div>`;
      const m = matchCol(p.offers[i].variant, cols);
      if (m.note) notes.add(m.note);
      return `<div class="mx-cell offer" ${offerAttr(p, i)}>${pb(p.offers[i], 'sm')}</div>`;
    });
    const note = [...notes].map((n) => `<span class="chip">${esc(n)}</span>`).join('');
    return `<div class="mx-row" data-product="${p.id}">
      <div class="mx-label">${productSlot(p, { cls: 'mx-thumb' })}<div class="mx-name">${pname(p)}${note ? `<div class="chips">${note}</div>` : ''}${fbOf(p, p.offers[0].freebie)}</div></div>
      ${cells.join('')}
    </div>`;
  }

  // One product's offers laid out storage (rows) × connectivity (columns); each cell carries
  // its storage chip so no separate row-label column is needed.
  function matrix2d(id, rows, cols, { cls = '', size = 'md' } = {}) {
    const p = product(id);
    const used = new Set();
    let cells = cols.map((c) => `<div class="mx-head">${esc(c)}</div>`).join('');
    for (const r of rows) for (const c of cols) {
      const i = p.offers.findIndex((o) => o.variant === `${r} ${c}`);
      if (i < 0) { cells += `<div class="mx-cell empty"></div>`; continue; }
      used.add(i);
      cells += `<div class="mx-cell offer" ${offerAttr(p, i)}><div class="chips"><span class="chip">${esc(r)}</span></div>${pb(p.offers[i], size)}</div>`;
    }
    if (used.size !== p.offers.length) throw new Error(`${id}: not every offer placed in matrix`);
    if (!sharedFreebie(p.offers)) throw new Error(`${id}: matrix needs one shared freebie`);
    return `<div class="card m2 ${cls}" data-product="${p.id}">
      ${pname(p, 'pname-inline')}
      <div class="m2-grid" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">${cells}</div>
      ${fbOf(p, p.offers[0].freebie)}
    </div>`;
  }

  // ---------- frame ----------
  function header(pg) {
    const logo = findFile('', data.store.logo.replace(/\.[a-z0-9]+$/i, ''));
    const mark = logo ? `<img src="${rel(logo)}" alt="">` : `<span class="store-word">${esc(data.store.brand)}</span>`;
    const [l1, l2 = ''] = pg.headline;
    return `<div class="topbar">
        <div class="store-mark">${mark}</div>
        <div class="top-right"><span class="series-chip"><i></i>${esc(pg.eyebrow)}</span>${typeof pg.n === 'number' ? `<span class="page-no">${String(pg.n).padStart(2, '0')}/${total}</span>` : ''}</div>
      </div>
      <h1 class="headline ${pg.headlineOneLine ? 'one-line' : ''}"><span>${esc(l1)}</span> <span class="hl-2">${esc(l2)}</span></h1>`;
  }
  function footer() {
    const s = data.store;
    return `<div class="footer">
        ${s.location == null && P.location == null ? '' : `<span class="fi fi-loc">${ICON.pin}<span class="ft">${val(s.location, P.location)}</span></span>`}
        ${s.contact == null && P.contact == null ? '' : `<span class="fi fi-tel">${ICON.phone}<span class="ft">${val(s.contact, P.contact)}</span></span>`}
        <span class="fi fi-date">${ICON.cal}<span class="ft">Valid: ${val(s.validity, P.validity)}</span></span>
      </div>${s.disclaimer ? `<div class="disclaimer">${esc(s.disclaimer)}</div>` : ''}`;
  }
  function bg(pg, decor) {
    const photo = findFile('assets/backgrounds', `page-${String(pg.n).padStart(2, '0')}`);
    return `<div class="bg">${photo ? `<img class="bg-photo" src="${rel(photo)}" alt="">` : ''}${decor}</div>`;
  }

  // ---------- decorative, claim-free One UI elements ----------
  const uiDeco = () => `<div class="ui-deco" aria-hidden="true">
      <div class="ui-w ui-toggle"><i></i><i></i></div>
      <div class="ui-w ui-slider"><i></i></div>
      <div class="ui-w ui-cal">${'<i></i>'.repeat(14)}</div>
      <div class="ui-w ui-lines"><i></i><i></i><i></i></div>
    </div>`;

  // ---------- page layouts ----------
  const L = {};

  L.aBudget = (pg) => {
    const [a06, a074g, ...rest] = pg.products;
    if (product(a074g).offers.length === 1) {
      return `<div class="grid g-abudget g-abudget-8" data-align=".cs-head,.fb">
      ${pg.products.map((id) => cardSingle(`${id}#0`)).join('')}
    </div>`;
    }
    return `<div class="grid g-abudget" data-align=".cs-head,.fb">
      ${cardSingle(`${a06}#0`)}
      ${cardMulti(a074g, { cls: 'span-2 cm-wide' })}
      ${rest.map((id) => cardSingle(`${id}#0`)).join('')}
    </div>`;
  };

  // One card for several products of the same model (e.g. A18 64GB and 128GB): image + name on top, prices side by side.
  function cardDuo(ids, { cls = '' } = {}) {
    const p0 = product(ids[0]);
    const offers = ids.map((id) => { const p = product(id); return `<div class="offer cd-offer" ${offerAttr(p, 0)}>${chips(p.offers[0])}${pb(p.offers[0], 'sm')}${fbOf(p, p.offers[0].freebie)}</div>`; }).join('');
    return `<div class="card cd ${cls}" data-product="${ids.join(' ')}">
      <div class="cd-head">${pname(p0)}</div>
      ${productSlot(p0, { cls: 'cd-img' })}
      <div class="cd-offers" style="grid-template-columns:repeat(${ids.length},auto)">${offers}</div>
    </div>`;
  }
  function groupByName(ids) {
    const out = [];
    for (const id of ids) {
      const last = out[out.length - 1];
      if (last && product(last[0]).name === product(id).name) last.push(id); else out.push([id]);
    }
    return out;
  }

  L.aMid = (pg) => `<div class="split split-amid">
      ${heroColumn(pg.hero, { cls: 'hero-blue on-dark' })}
      <div class="stack">${groupByName(pg.products).map((g) => (g.length > 1 ? cardDuo(g) : cardSingle(`${g[0]}#0`, { cls: 'cs-h' }))).join('')}</div>
    </div>`;

  L.sSeries = (pg) => {
    const cols = ['256GB', '512GB'];
    return `
    ${cardRows(pg.hero, { cls: 's-hero on-dark', size: 'sm', nameCls: 'pname-hero-inline', fbCls: '' })}
    <div class="card s-matrix">
      <div class="mx-row mx-headrow"><div></div>${cols.map((c) => `<div class="mx-head">${c}</div>`).join('')}</div>
      ${pg.products.map((id) => matrixRow(product(id), cols)).join('')}
    </div>`;
  };

  L.zSeries = (pg) => `<div class="grid g-3 g-z">${pg.products.map((id) => {
    const p = product(id);
    const imgs = p.device === 'flip'
      ? slot(`${p.image}-unfolded`, 'flip-unfolded', { cls: 'z-img' }) + slot(`${p.image}-folded`, 'flip-folded', { cls: 'z-img' })
      : slot(`${p.image}-folded`, 'fold-folded', { cls: 'z-img' }) + slot(`${p.image}-unfolded`, 'fold-unfolded', { cls: 'z-img z-img-wide' });
    const offers = p.offers.map((o, i) => `<div class="offer z-offer" ${offerAttr(p, i)}>${chips(o)}${pb(o, 'z')}</div>`).join('');
    return `<div class="card zc" data-product="${p.id}">
      <div class="z-imgs">${imgs}</div>
      ${pname(p, 'pname-lg')}
      <div class="z-offers">${offers}</div>
      ${fbOf(p, p.offers[0].freebie)}
    </div>`;
  }).join('')}</div>`;

  L.tabUltra = (pg) => {
    const h = product(pg.hero);
    return `
    <div class="card tab-hero on-dark" data-product-visual="${h.id}">
      <div class="th-text">${pname(h, 'pname-xl')}${uiDeco()}</div>
      ${productSlot(h, { cls: 'th-img' })}
    </div>
    <div class="row-tab">
      ${matrix2d(h.id, ['256GB', '512GB'], ['WiFi', '5G'], { cls: 'm2-s11', size: 'md' })}
      ${cardSingle(`${pg.products[0]}#0`, { cls: 'cs-v cs-tablet' })}
    </div>`;
  };

  L.tabFeS = (pg) => `
    ${cardRows(pg.hero, { cls: 'hero-tab', size: 'lg' })}
    <div class="grid g-2">${pg.products.map((id) => cardRows(id, { cls: 'hr-top', size: 'sm', nameCls: '', fbCls: '' })).join('')}</div>`;

  L.buds = (pg) => {
    const [b4p, b4, b3p, b3, b3fe, b2p, core] = pg.products;
    return `<div class="grid g-6 g-buds" data-align=".cs-head,.fb">
      ${[b4p, b4].map((id) => (product(id).offers.length > 1 ? cardMulti(id, { cls: 'span-3' }) : cardSingle(`${id}#0`, { cls: 'span-3 cs-wide' }))).join('')}
      ${[b3p, b3, b3fe].map((id) => cardSingle(`${id}#0`, { cls: 'span-2' })).join('')}
      ${[b2p, core].map((id) => cardSingle(`${id}#0`, { cls: 'span-3 cs-wide' })).join('')}
    </div>`;
  };

  L.watch = (pg) => {
    // Each column card holds products; multi-offer products become a group, others a flat row.
    const item = (id) => (product(id).offers.length > 1 ? cardGroup(id) : cardSingle(`${id}#0`, { flat: true, cls: 'cs-row' }));
    const col = (ids, cls) => `<div class="card col-card ${cls}">${ids.map(item).join('')}</div>`;
    const [w9, w8, ...singles] = pg.products;
    return `<div class="grid g-3 g-watch">
      ${col(pg.ultra, 'rugged on-dark')}
      ${col([w9, w8], 'elegant')}
      ${col(singles, 'elegant')}
    </div>`;
  };

  L.ecosystem = (pg) => `
    <div class="eco">
      ${pg.bundles.map((b, bi) => `<div class="card bundle${b.bundleOffer === false ? ' no-offer' : ''}">
        ${b.items.map((r, k) => {
          const { p, o, idx } = ref(r);
          return `${k ? `<div class="bd-plus">${ICON.plus}</div>` : ''}<div class="bd-item" data-product="${p.id}">
            ${productSlot(p, { cls: 'bd-img' })}
            <div class="bd-text">${pname(p)}${chips(o)}<div class="offer" ${offerAttr(p, idx)}>${pb(o, 'sm')}</div>${fbOf(p, o.freebie)}</div>
          </div>`;
        }).join('')}
        <div class="bd-side">
          <div class="bd-title"><span class="bd-no">${bi + 1}</span><span>${esc(b.title)}</span></div>
          ${b.bundleOffer === false ? '' : `<div class="bd-field"><span class="bd-lbl">BUNDLE PRICE</span><span class="bd-val" data-qc="bundle-price">RM ${b.bundlePrice == null ? ph(P.bundlePrice) : esc(money(b.bundlePrice))}</span></div>
          <div class="bd-field"><span class="bd-lbl">BUNDLE FREEBIE</span><span class="bd-val bd-val-sm" data-qc="bundle-freebie">${val(b.bundleFreebie, P.bundleFreebie)}</span></div>`}
        </div>
      </div>`).join('')}
      <div class="eco-tagline">${esc(pg.tagline)}</div>
    </div>`;

  L.hero = (pg) => {
    const { p, o, idx } = ref(pg.hero);
    return `
    <div class="card p10-hero on-dark" data-product="${p.id}">
      <div class="p10-name">${pname(p, 'pname-xxl')}${chips(o)}${fbOf(p, o.freebie, 'fb-lg')}</div>
      <div class="offer p10-price" ${offerAttr(p, idx)}>${pb(o, 'xl')}</div>
      ${productSlot(p, { cls: 'p10-img' })}
    </div>
    <div class="grid g-3 g-p10" data-align=".cs-head,.fb">
      ${pg.featured.map((r) => cardSingle(r)).join('')}
      <div class="card cta on-dark">
        <div class="cta-store">${esc(data.store.brand)}</div>
        <div class="cta-main">${esc(data.store.cta)}</div>
        <div class="cta-arrow">${ICON.arrow}</div>
      </div>
    </div>`;
  };

  // Christmas cover: the same offers as another page (normally the page 10 cover), dressed for Christmas.
  // Santa and the tree are drawn decorations; the product photos are the same untouched official images.
  L.xmas = (pg) => {
    const src = data.pages.find((p) => p.n === pg.offersFrom);
    if (!src?.hero || !src?.featured) throw new Error(`Christmas cover: page ${pg.offersFrom} has no hero/featured offers to reuse`);
    const { p, o, idx } = ref(src.hero);
    return `
    <div class="card xm-hero" data-product="${p.id}">
      <div class="xm-text">
        <div class="xm-name">${pname(p, 'pname-xxl')}${chips(o)}</div>
        <div class="offer xm-price" ${offerAttr(p, idx)}>${pb(o, 'xl')}</div>
        ${fbOf(p, o.freebie, 'fb-lg')}
      </div>
      ${productSlot(p, { cls: 'xm-phone' })}
      <div class="xm-santa">${xmasArt.santa()}</div>
    </div>
    <div class="grid g-3 g-xm" data-align=".cs-head,.fb">
      ${src.featured.map((r) => cardSingle(r)).join('')}
      <div class="card xm-tile">
        <div class="xm-tree">${xmasArt.tree()}</div>
        <div class="cta-main">${esc(data.store.cta)}</div>
      </div>
    </div>`;
  };

  const DECOR = {
    aBudget: '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>',
    aMid: '<div class="blob b1"></div><div class="blob b4"></div>',
    sSeries: '<div class="glow g1"></div><div class="sheen"></div>',
    zSeries: '<div class="glow g2"></div><div class="gridlines"></div>',
    tabUltra: '<div class="glow g3"></div>',
    tabFeS: '<div class="blob b1"></div><div class="windows"><i></i><i></i><i></i></div>',
    buds: '<div class="glow g4"></div><div class="rings"><i></i><i></i><i></i><i></i></div>',
    watch: '<div class="blob b5"></div><div class="blob b4"></div>',
    ecosystem: '<div class="blob b1"></div><div class="blob b3"></div><div class="blob b2"></div>',
    hero: '<div class="glow g5"></div><div class="beams"></div>',
    // snow stays clear of the header line, the headline and the T&C line. The story format (1080×1920) keeps all
    // text in the centre safe zone and fills the 250px bands top and bottom with baubles and snowy hills.
    xmas: (pg) => pg.format === 'story'
      ? xmasArt.snow(2026, [[52, 254, 440, 32], [720, 246, 320, 48], [52, 306, 740, 120], [52, 1560, 976, 120]], 1920) + xmasArt.lights() + xmasArt.baubles() + xmasArt.snowHills() + xmasArt.snowflake('f1') + xmasArt.snowflake('f2') + xmasArt.snowflake('f3')
      : xmasArt.snow(2026, [[52, 48, 440, 32], [720, 40, 320, 48], [52, 100, 740, 120], [52, 1246, 976, 104]]) + xmasArt.lights() + xmasArt.snowflake('f1') + xmasArt.snowflake('f2') + xmasArt.snowflake('f3'),
  };
  const THEME = { aBudget: 'light', aMid: 'light', sSeries: 'dark', zSeries: 'dark', tabUltra: 'dark', tabFeS: 'light', buds: 'dark', watch: 'light', ecosystem: 'light', hero: 'dark', xmas: 'dark' };

  function page(pg, { fontCss }) {
    if (!L[pg.layout]) throw new Error(`Unknown layout "${pg.layout}" on page ${pg.n}`);
    const body = L[pg.layout](pg);
    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=1080">
<title>${String(pg.n).padStart(2, '0')} ${esc(pg.eyebrow)} — ${esc(pg.headline.join(' '))}</title>
<style>${fontCss}</style>
<link rel="stylesheet" href="${rel(path.join(root, 'src/styles.css'))}">
<link rel="stylesheet" href="${rel(path.join(root, 'src/layouts.css'))}">
${pg.format === 'story' ? '<style>html, body { height: 1920px; }</style>' : ''}
</head><body>
<main class="page theme-${THEME[pg.layout]} L-${pg.layout}${pg.format ? ` fmt-${pg.format}` : ''}${data.store.disclaimer ? ' has-disclaimer' : ''}" data-page="${pg.n}">
  ${bg(pg, typeof DECOR[pg.layout] === 'function' ? DECOR[pg.layout](pg) : DECOR[pg.layout] ?? '')}
  ${header(pg)}
  <section class="content">${body}</section>
  ${footer()}
</main>
${ALIGN_SCRIPT}
</body></html>`;
  }

  return { page, assetsUsed, assetsMissing };
}
