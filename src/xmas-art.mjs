// Christmas illustrations for the Christmas cover (layout "xmas"). Pure SVG, drawn for this campaign:
// no stock art, no product imagery. Everything here is decorative and marked aria-hidden; the product
// photos on the page stay the official, untouched Samsung images.

const C = {
  red: '#D62839', redDark: '#A51C30', redDeep: '#7E1426',
  fur: '#FFFFFF', furShade: '#E3E9F2',
  skin: '#F7CDB0', skinShade: '#EDB596', cheek: '#F28B82', nose: '#EE9C86',
  ink: '#232634', gold: '#F5C451', goldDark: '#D49B22',
  green: '#22995A', greenLight: '#34B873', greenDark: '#136B3E',
  blue: '#2F7BFF', brown: '#7A4A2A',
};

// deterministic pseudo-random numbers, so every build draws the same snow
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Santa, standing and waving, holding a gift. viewBox 260 × 340. */
export function santa() {
  return `<svg class="xa xa-santa" viewBox="14 10 232 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <linearGradient id="sCoat" x1="0" x2="1"><stop offset="0" stop-color="${C.red}"/><stop offset="0.62" stop-color="${C.red}"/><stop offset="1" stop-color="${C.redDark}"/></linearGradient>
    <linearGradient id="sFur" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.fur}"/><stop offset="1" stop-color="${C.furShade}"/></linearGradient>
    <radialGradient id="sFace" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="${C.skin}"/><stop offset="1" stop-color="${C.skinShade}"/></radialGradient>
  </defs>
  <ellipse cx="132" cy="328" rx="84" ry="9" fill="#000" opacity="0.28"/>
  <!-- boots -->
  <path d="M90 296h36v20a8 8 0 0 1-8 8H80a8 8 0 0 1-8-8v-2a10 10 0 0 1 10-10h8z" fill="${C.ink}"/>
  <path d="M136 296h36v8h8a10 10 0 0 1 10 10v2a8 8 0 0 1-8 8h-38a8 8 0 0 1-8-8z" fill="${C.ink}"/>
  <!-- coat -->
  <path d="M74 198c2-22 18-32 40-34h34c22 2 38 12 40 34l12 94c-46 14-102 14-138 0z" fill="url(#sCoat)"/>
  <!-- hem and front trim -->
  <path d="M60 286c44 14 100 14 144 0l3 16c-48 15-104 15-150 0z" fill="url(#sFur)"/>
  <rect x="121" y="168" width="20" height="126" rx="9" fill="url(#sFur)"/>
  <!-- belt -->
  <path d="M66 232c42 8 88 8 130 0l3 22c-44 8-92 8-136 0z" fill="${C.ink}"/>
  <rect x="114" y="228" width="34" height="30" rx="6" fill="${C.gold}"/>
  <rect x="122" y="235" width="18" height="16" rx="3" fill="${C.ink}"/>
  <!-- arm raised, waving (his right, our left) -->
  <path d="M90 186C60 178 46 156 44 124" stroke="${C.red}" stroke-width="30" stroke-linecap="round" fill="none"/>
  <path d="M90 186C66 180 54 164 50 140" stroke="${C.redDark}" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.45"/>
  <ellipse cx="44" cy="122" rx="21" ry="12" fill="url(#sFur)" transform="rotate(-8 44 122)"/>
  <path d="M30 108c-4-14 2-30 14-32 13-2 20 9 19 22l-1 10z" fill="${C.ink}"/>
  <path d="M27 102c-9-3-12-11-8-16 4-4 10-1 13 5" fill="${C.ink}"/>
  <!-- arm holding a gift (his left, our right) -->
  <rect x="176" y="222" width="64" height="58" rx="6" fill="${C.gold}"/>
  <rect x="201" y="222" width="14" height="58" fill="${C.red}"/>
  <rect x="176" y="244" width="64" height="12" fill="${C.red}"/>
  <path d="M208 222c-14-16-30-12-26-2 3 7 16 6 26 2zm0 0c14-16 30-12 26-2-3 7-16 6-26 2z" fill="${C.redDark}"/>
  <path d="M172 186c22 8 30 22 30 40" stroke="${C.red}" stroke-width="30" stroke-linecap="round" fill="none"/>
  <ellipse cx="202" cy="230" rx="19" ry="11" fill="url(#sFur)"/>
  <path d="M188 236c0 14 6 22 16 22s16-8 16-20z" fill="${C.ink}"/>
  <!-- beard -->
  <path d="M84 128c-8 34 4 66 24 82 8 6 14 10 22 10s14-4 22-10c20-16 32-48 24-82-12 14-28 20-46 20s-34-6-46-20z" fill="url(#sFur)"/>
  <path d="M100 188c8 12 18 20 30 20m0 0c12 0 22-8 30-20" stroke="${C.furShade}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- face -->
  <ellipse cx="130" cy="114" rx="38" ry="36" fill="url(#sFace)"/>
  <circle cx="104" cy="122" r="8" fill="${C.cheek}" opacity="0.55"/>
  <circle cx="156" cy="122" r="8" fill="${C.cheek}" opacity="0.55"/>
  <path d="M108 108q8-9 16 0M136 108q8-9 16 0" stroke="${C.ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <!-- mustache, mouth, nose -->
  <ellipse cx="130" cy="146" rx="9" ry="6" fill="${C.redDeep}"/>
  <path d="M130 134c-10-10-28-8-34 4 10 9 26 9 34 0 8 9 24 9 34 0-6-12-24-14-34-4z" fill="url(#sFur)"/>
  <circle cx="130" cy="124" r="9.5" fill="${C.nose}"/>
  <circle cx="127" cy="121" r="3" fill="#fff" opacity="0.55"/>
  <!-- eyebrows -->
  <path d="M106 96q10-6 20-1M134 95q10-5 20 1" stroke="${C.fur}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <!-- hat -->
  <path d="M84 84C86 38 116 12 160 16c30 3 50 20 58 46l-18 6c-6-16-16-26-30-28 10 12 14 28 14 44z" fill="url(#sCoat)"/>
  <path d="M84 84C88 50 108 28 140 22" stroke="${C.fur}" stroke-width="5" fill="none" opacity="0.18" stroke-linecap="round"/>
  <rect x="76" y="70" width="110" height="26" rx="13" fill="url(#sFur)"/>
  <circle cx="214" cy="68" r="16" fill="url(#sFur)"/>
</svg>`;
}

/** Decorated tree with gifts. viewBox 240 × 320. */
export function tree() {
  const lights = [
    [96, 88], [120, 94], [144, 90], [82, 146], [104, 154], [128, 156], [152, 150], [166, 144],
    [62, 214], [88, 222], [116, 226], [146, 222], [172, 214], [186, 208],
  ];
  const balls = [
    [108, 70, C.red], [140, 102, C.gold], [84, 120, C.blue], [150, 168, C.red], [64, 176, C.gold],
    [112, 186, C.blue], [190, 180, C.gold], [40, 236, C.red], [92, 244, C.gold], [168, 240, C.blue], [200, 238, C.red],
  ];
  const tier = (top, base, half, id) => `<path d="M120 ${top}C112 ${top + (base - top) * 0.35} ${120 - half * 0.7} ${base - 22} ${120 - half} ${base - 6}c-4 6 2 10 10 10 ${half * 0.32} 8 ${half * 0.64} 10 ${half - 10} 10s${half * 0.68}-2 ${half - 10}-10c8 0 14-4 10-10C${120 + half * 0.7} ${base - 22} 128 ${top + (base - top) * 0.35} 120 ${top}z" fill="url(#${id})"/>`;
  return `<svg class="xa xa-tree" viewBox="0 0 240 320" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>
    <linearGradient id="tG" x1="0" x2="1"><stop offset="0" stop-color="${C.greenLight}"/><stop offset="0.55" stop-color="${C.green}"/><stop offset="1" stop-color="${C.greenDark}"/></linearGradient>
    <radialGradient id="tGlow"><stop offset="0" stop-color="#FFE7A3" stop-opacity="0.95"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient>
    <filter id="tBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <ellipse cx="120" cy="308" rx="112" ry="10" fill="#000" opacity="0.25"/>
  <rect x="106" y="246" width="28" height="40" rx="4" fill="${C.brown}"/>
  ${tier(118, 262, 118, 'tG')}
  ${tier(70, 196, 92, 'tG')}
  ${tier(34, 128, 64, 'tG')}
  <!-- garland -->
  <path d="M86 90q36 14 70-2M66 148q58 22 110-6M52 212q70 24 138-8" stroke="${C.gold}" stroke-width="3" fill="none" opacity="0.85" stroke-linecap="round"/>
  ${balls.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.6" fill="#fff" opacity="0.8"/>`).join('')}
  ${lights.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="url(#tGlow)"/><circle cx="${x}" cy="${y}" r="2.6" fill="#FFF6D6"/>`).join('')}
  <!-- star -->
  <circle cx="120" cy="26" r="30" fill="url(#tGlow)" opacity="0.8"/>
  <path d="M120 4l6.5 13.5 14.8 2.1-10.7 10.4 2.5 14.8L120 37.8l-13.1 7 2.5-14.8-10.7-10.4 14.8-2.1z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- gifts -->
  <rect x="14" y="252" width="70" height="56" rx="6" fill="${C.red}"/>
  <rect x="42" y="252" width="14" height="56" fill="${C.gold}"/><rect x="14" y="272" width="70" height="12" fill="${C.gold}"/>
  <path d="M49 252c-14-16-30-12-26-2 3 7 16 6 26 2zm0 0c14-16 30-12 26-2-3 7-16 6-26 2z" fill="${C.goldDark}"/>
  <rect x="150" y="262" width="74" height="46" rx="6" fill="${C.blue}"/>
  <rect x="180" y="262" width="13" height="46" fill="#fff"/><rect x="150" y="279" width="74" height="11" fill="#fff"/>
  <path d="M186 262c-12-14-26-10-22-2 3 6 14 5 22 2zm0 0c12-14 26-10 22-2-3 6-14 5-22 2z" fill="#DCE8FF"/>
  <rect x="88" y="276" width="56" height="32" rx="5" fill="${C.gold}"/>
  <rect x="110" y="276" width="11" height="32" fill="${C.red}"/>
  <path d="M115 276c-10-11-21-8-18-2 2 5 11 4 18 2zm0 0c10-11 21-8 18-2-2 5-11 4-18 2z" fill="${C.redDark}"/>
</svg>`;
}

/** String lights hanging across the top edge of the page. 1080 × 80. */
export function lights() {
  const colours = [C.red, C.gold, '#3DDC84', C.blue, '#FF8FB1'];
  // two swags: quadratic curves (x0,y0) → (cx,cy) → (x1,y1)
  const swags = [[-30, 4, 270, 34, 540, 4], [540, 4, 810, 34, 1110, 4]];
  let wire = '', bulbs = '', k = 0;
  for (const [x0, y0, cx, cy, x1, y1] of swags) {
    wire += `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="#1C2A55" stroke-width="3" fill="none"/>`;
    for (let i = 1; i < 12; i++) {
      const t = i / 12, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const c = colours[k++ % colours.length];
      bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" cy="12" fill="${c}" opacity="0.28" filter="url(#lBlur)"/><rect x="-3.5" y="-2" width="7" height="7" rx="1.5" fill="#2A3560"/><ellipse cy="13" rx="6" ry="9" fill="${c}"/><ellipse cx="-2" cy="10" rx="1.8" ry="3" fill="#fff" opacity="0.7"/></g>`;
    }
  }
  return `<svg class="xa xa-lights" viewBox="0 0 1080 80" aria-hidden="true"><defs><filter id="lBlur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5"/></filter></defs>${wire}${bulbs}</svg>`;
}

/** Falling snow over the whole page background (1080 × h). No flakes inside `avoid` boxes
 *  ([x, y, w, h]), so nothing sits behind text that has no card of its own. */
export function snow(seed = 2026, avoid = [], h = 1350) {
  const r = rng(seed);
  const clear = (x, y, pad) => !avoid.some(([ax, ay, aw, ah]) => x > ax - pad && x < ax + aw + pad && y > ay - pad && y < ay + ah + pad);
  let dots = '';
  for (let i = 0; i < Math.round(190 * h / 1350); i++) {
    const x = r() * 1080, y = r() * h, s = 1.2 + r() * r() * 4.2, o = 0.25 + r() * 0.6;
    if (!clear(x, y, 6)) continue;
    dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
  }
  return `<svg class="xa xa-snow" viewBox="0 0 1080 ${h}" aria-hidden="true">${dots}</svg>`;
}

/** A six-armed snowflake, for scattering. */
export function snowflake(cls = '') {
  const arm = '<path d="M0 0V-40M0 -14l-9-9M0 -14l9-9M0 -27l-7-7M0 -27l7-7"/>';
  const arms = [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})">${arm}</g>`).join('');
  return `<svg class="xa xa-flake ${cls}" viewBox="-46 -46 92 92" aria-hidden="true"><g stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none">${arms}</g></svg>`;
}

/** Baubles hanging from the top edge, for the tall story format. 1080 × 240. */
export function baubles() {
  // [x, string length, radius, colour]
  const items = [[64, 96, 26, C.red], [168, 150, 34, C.gold], [286, 78, 22, C.blue], [394, 176, 30, C.red],
    [690, 170, 30, C.gold], [800, 84, 24, C.red], [912, 140, 34, C.blue], [1020, 92, 26, C.gold]];
  const one = ([x, len, r, c]) => `<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#C9A24A" stroke-width="2" opacity="0.8"/>
    <rect x="${x - r * 0.28}" y="${len - 4}" width="${r * 0.56}" height="${r * 0.42}" rx="3" fill="#D9B45A"/>
    <circle cx="${x}" cy="${len + r}" r="${r}" fill="${c}"/>
    <path d="M${x - r} ${len + r}a${r} ${r * 0.34} 0 0 0 ${2 * r} 0" stroke="#fff" stroke-width="${Math.max(2, r * 0.12)}" fill="none" opacity="0.35"/>
    <ellipse cx="${x - r * 0.36}" cy="${len + r * 0.6}" rx="${r * 0.22}" ry="${r * 0.32}" fill="#fff" opacity="0.55" transform="rotate(-30 ${x - r * 0.36} ${len + r * 0.6})"/>`;
  return `<svg class="xa xa-baubles" viewBox="0 0 1080 240" aria-hidden="true">${items.map(one).join('')}</svg>`;
}

/** Snowy hills with small pines and gifts, for the bottom of the story format. 1080 × 260. */
export function snowHills() {
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-5" y="-4" width="10" height="16" fill="${C.brown}"/>
    <path d="M0 -92L-30 -40h12L-38 -6h76L18 -40h12z" fill="${C.greenDark}"/>
    <path d="M0 -92l-12 22 12-6 12 6zM-24 -40l10-2 6 6 8-6 8 6 6-6 10 2" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round" opacity="0.9"/></g>`;
  return `<svg class="xa xa-hills" viewBox="0 0 1080 260" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 120C180 60 320 110 470 92s330-80 610-20V260H0z" fill="#CFE0FF" opacity="0.55"/>
  ${pine(150, 112, 0.9)}${pine(236, 128, 0.62)}${pine(880, 98, 1)}${pine(980, 114, 0.7)}
  <path d="M0 170C220 110 420 170 600 150s300-70 480-30V260H0z" fill="#EEF4FF"/>
  <path d="M0 214C260 176 520 222 760 204s240-20 320-12V260H0z" fill="#FFFFFF"/>
  <!-- gifts sitting on the front hill -->
  <ellipse cx="524" cy="210" rx="70" ry="6" fill="#B9CBEA" opacity="0.7"/>
  <rect x="466" y="160" width="60" height="48" rx="6" fill="${C.red}"/><rect x="490" y="160" width="12" height="48" fill="${C.gold}"/>
  <rect x="466" y="178" width="60" height="10" fill="${C.gold}"/>
  <path d="M496 160c-12-13-26-10-22-2 3 6 14 5 22 2zm0 0c12-13 26-10 22-2-3 6-14 5-22 2z" fill="${C.goldDark}"/>
  <rect x="532" y="176" width="48" height="32" rx="5" fill="${C.blue}"/><rect x="551" y="176" width="10" height="32" fill="#fff"/>
  <path d="M556 176c-9-10-20-8-17-2 2 5 11 4 17 2zm0 0c9-10 20-8 17-2-2 5-11 4-17 2z" fill="#DCE8FF"/>
</svg>`;
}
