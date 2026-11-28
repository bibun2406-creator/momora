// Vẽ lại toàn bộ hình minh họa SVG: chạy `node tools/ve-hinh.mjs` trong thư mục momora-shop.
// Khi có ảnh thật, chỉ cần thay file trong assets/ (giữ nguyên tên) và không cần chạy script này nữa.
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = '#3B2A36'; // màu viền kiểu sticker
const SKIN = '#FFE2CF';

// ---------- Nhân vật chibi (nửa người, nền trong suốt) ----------
const HAIR_BACK = {
  long: 'M34 104 C28 46 62 26 100 26 C138 26 172 46 166 104 L174 206 C152 214 132 206 128 194 L72 194 C68 206 48 214 26 206 Z',
  bob: 'M30 110 C26 50 62 28 100 28 C138 28 174 50 170 110 L172 156 C160 168 144 166 138 156 L62 156 C56 166 40 168 28 156 Z',
};
const HAIR_FRONT = {
  buns: 'M36 108 C30 58 62 34 100 34 C138 34 170 58 164 108 C152 94 142 80 134 66 C120 86 96 94 68 90 C58 98 48 104 36 108 Z',
  long: 'M36 108 C30 58 62 34 100 34 C138 34 170 58 164 108 C150 98 138 86 130 70 C118 90 96 96 74 92 C60 98 48 104 36 108 Z',
  bob: 'M34 112 C30 58 62 34 100 34 C138 34 170 58 166 112 C158 96 150 86 144 78 C126 92 86 92 58 80 C50 90 42 100 34 112 Z',
  short: 'M38 100 C34 54 66 32 100 32 C140 32 168 56 162 100 C156 88 150 80 146 72 C140 84 128 88 118 80 C112 92 96 94 84 84 C74 94 58 96 38 100 Z',
};

function eye(x, wink) {
  if (wink) return `<path d="M${x - 9} 114 Q${x} 104 ${x + 9} 114" fill="none" stroke="#2B2340" stroke-width="4" stroke-linecap="round"/>`;
  return `<ellipse cx="${x}" cy="114" rx="8.5" ry="11" fill="#2B2340"/>
    <circle cx="${x + 3}" cy="109" r="3.4" fill="#fff"/><circle cx="${x - 3}" cy="119" r="1.7" fill="#fff"/>`;
}

function character({ hair, hairColor, shirt, accessory = 'none', mouth = 'smile', wink = false, pose = 'none' }) {
  const p = [];
  if (hair === 'buns') p.push(`<circle cx="50" cy="46" r="23" fill="${hairColor}" stroke="${OUT}" stroke-width="3"/><circle cx="150" cy="46" r="23" fill="${hairColor}" stroke="${OUT}" stroke-width="3"/>`);
  if (HAIR_BACK[hair]) p.push(`<path d="${HAIR_BACK[hair]}" fill="${hairColor}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`);
  // thân áo + cổ
  p.push(`<path d="M28 242 C28 196 58 174 100 174 C142 174 172 196 172 242 Z" fill="${shirt}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`);
  p.push(`<path d="M86 176 L100 194 L114 176" fill="#fff" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`);
  p.push(`<rect x="88" y="152" width="24" height="26" rx="9" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>`);
  // tai + mặt
  p.push(`<circle cx="38" cy="114" r="11" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/><circle cx="162" cy="114" r="11" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>`);
  p.push(`<ellipse cx="100" cy="106" rx="63" ry="60" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>`);
  p.push(eye(76, false), eye(124, wink));
  p.push(`<ellipse cx="62" cy="134" rx="11" ry="6" fill="#FF8FAB" opacity=".5"/><ellipse cx="138" cy="134" rx="11" ry="6" fill="#FF8FAB" opacity=".5"/>`);
  p.push(mouth === 'open'
    ? `<path d="M89 136 Q100 154 111 136 Z" fill="#E0566F" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`
    : `<path d="M90 137 Q100 147 110 137" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`);
  // tóc mái + vệt bóng
  p.push(`<path d="${HAIR_FRONT[hair === 'long' ? 'long' : hair]}" fill="${hairColor}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`);
  p.push(`<path d="M66 52 Q86 42 106 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>`);
  // phụ kiện
  if (accessory === 'party-hat') p.push(`<g transform="rotate(14 128 30)"><path d="M128 -16 L152 40 L104 40 Z" fill="#FFD24D" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M118 8 L138 8 M112 24 L144 24" stroke="#FF7BB0" stroke-width="5" stroke-linecap="round"/><circle cx="128" cy="-18" r="8" fill="#FF7BB0" stroke="${OUT}" stroke-width="3"/></g>`);
  if (accessory === 'glasses') p.push(`<g fill="rgba(255,255,255,.18)" stroke="#2B2340" stroke-width="3.5"><circle cx="76" cy="114" r="17"/><circle cx="124" cy="114" r="17"/></g><path d="M93 112 Q100 106 107 112" fill="none" stroke="#2B2340" stroke-width="3.5"/>`);
  if (accessory === 'cap') p.push(`<path d="M38 82 C38 42 68 26 100 26 C132 26 162 42 162 82 Z" fill="#FFD24D" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M100 80 C132 76 170 80 192 92 C174 100 132 98 100 92 Z" fill="#F5B92E" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="28" r="6" fill="#F5B92E" stroke="${OUT}" stroke-width="3"/>`);
  if (accessory === 'bow') p.push(`<g transform="translate(146 52) rotate(18)"><path d="M0 0 L-22 -13 L-22 13 Z M0 0 L22 -13 L22 13 Z" fill="#FF7BB0" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/><circle r="7" fill="#FF9EC4" stroke="${OUT}" stroke-width="3"/></g>`);
  // tư thế tay
  if (pose === 'wave') p.push(`<path d="M150 200 C164 186 172 172 176 156" fill="none" stroke="${shirt}" stroke-width="22" stroke-linecap="round"/>
    <circle cx="178" cy="148" r="15" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>
    <path d="M192 126 l8 -6 M196 140 l10 -2" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`);
  if (pose === 'heart') p.push(`<path d="M100 236 C70 216 66 196 82 190 C92 186 100 194 100 200 C100 194 108 186 118 190 C134 196 130 216 100 236 Z" fill="#FF5C8D" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="78" cy="214" r="13" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/><circle cx="122" cy="214" r="13" fill="${SKIN}" stroke="${OUT}" stroke-width="3"/>
    <path d="M88 196 Q92 192 96 196" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`);
  return p.join('\n');
}

const CHARS = {
  mai: { hair: 'buns', hairColor: '#5A3A33', shirt: '#FF9EC4', mouth: 'smile', pose: 'wave', accessory: 'bow' },
  khoa: { hair: 'short', hairColor: '#2E2A3A', shirt: '#4DA8FF', mouth: 'open', accessory: 'cap' },
  linh: { hair: 'long', hairColor: '#7A4630', shirt: '#FFD86B', mouth: 'open', accessory: 'party-hat', pose: 'wave' },
  an: { hair: 'bob', hairColor: '#1F1B2E', shirt: '#8FE3C8', accessory: 'glasses', wink: true, pose: 'heart' },
};
const CHAR_VIEWBOX = '0 -24 210 266';
const svgFile = (viewBox, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${body}\n</svg>\n`;
const nested = (name, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${CHAR_VIEWBOX}">${character(CHARS[name])}</svg>`;

// ---------- Chi tiết trang trí ----------
const star = (cx, cy, r, fill = '#2FA2FF', rot = 0) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.5 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<g transform="rotate(${rot} ${cx} ${cy})"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${fill}" stroke-width="${(r * 0.28).toFixed(1)}" stroke-linejoin="round"/>
  <ellipse cx="${cx - r * 0.22}" cy="${cy - r * 0.3}" rx="${r * 0.2}" ry="${r * 0.1}" fill="#fff" opacity=".75" transform="rotate(-30 ${cx} ${cy})"/></g>`;
};
const heart = (cx, cy, s, fill = '#FF6FA5') => `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0 -4 C0 -12 -12 -13 -12 -4 C-12 4 0 9 0 13 C0 9 12 4 12 -4 C12 -13 0 -12 0 -4 Z" fill="${fill}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`;

const DEFS = `<defs>
  <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#FFF8EE"/><circle cx="9" cy="9" r="5" fill="#C4695A"/><circle cx="27" cy="27" r="5" fill="#C4695A"/></pattern>
  <pattern id="dotsSoft" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="8" cy="10" r="4" fill="#E9D8F5"/><circle cx="30" cy="30" r="4" fill="#FFE8B8"/><circle cx="34" cy="6" r="3" fill="#F2C9BD"/></pattern>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C2"/><stop offset=".55" stop-color="#FFE9E2"/><stop offset="1" stop-color="#FAC3E0"/></linearGradient>
  <linearGradient id="skyBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDEBFF"/><stop offset="1" stop-color="#8FD0FF"/></linearGradient>
  <linearGradient id="skyPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3F0"/><stop offset="1" stop-color="#FFB8D8"/></linearGradient>
  <linearGradient id="skyButter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7CC"/><stop offset="1" stop-color="#FFD98A"/></linearGradient>
  <radialGradient id="aura" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#FFF7B8"/><stop offset=".45" stop-color="#FFC2DF"/><stop offset="1" stop-color="#8CCBFF"/></radialGradient>
  <linearGradient id="acrylic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FAFF" stop-opacity=".95"/><stop offset="1" stop-color="#D6E9FF" stop-opacity=".85"/></linearGradient>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#1D2B4F" flood-opacity=".18"/></filter>
</defs>`;
const ground = `<rect width="600" height="600" fill="url(#bg)"/><rect width="600" height="600" fill="url(#dotsSoft)"/>`;

// Quyển sổ nhìn chính diện, ảnh polaroid trên bìa
function book({ x = 150, y = 92, rot = -5, spine, photoBg, chars, stickers = '' }) {
  const w = 300, h = 400;
  const photo = chars.length === 2
    ? nested(chars[0], x + 58, y + 78, 120, 152) + nested(chars[1], x + 132, y + 72, 120, 158)
    : nested(chars[0], x + 74, y + 66, 160, 172);
  return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" filter="url(#shadow)">
  <rect x="${x + 10}" y="${y + 8}" width="${w}" height="${h}" rx="16" fill="#fff" stroke="#EADBCB" stroke-width="2"/>
  <rect x="${x + 5}" y="${y + 4}" width="${w}" height="${h}" rx="16" fill="#FFFDF8" stroke="#EADBCB" stroke-width="2"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="url(#dots)"/>
  <rect x="${x}" y="${y}" width="30" height="${h}" rx="14" fill="${spine}"/>
  <rect x="${x + 22}" y="${y}" width="10" height="${h}" fill="#000" opacity=".06"/>
  <g transform="rotate(3 ${x + 165} ${y + 190})">
    <rect x="${x + 62}" y="${y + 52}" width="206" height="250" rx="8" fill="#fff"/>
    <clipPath id="ph${x}${y}"><rect x="${x + 76}" y="${y + 66}" width="178" height="172" rx="4"/></clipPath>
    <rect x="${x + 76}" y="${y + 66}" width="178" height="172" rx="4" fill="url(#${photoBg})"/>
    <g clip-path="url(#ph${x}${y})">${photo}</g>
    <rect x="${x + 128}" y="${y + 40}" width="74" height="24" rx="3" fill="#FFE59A" opacity=".85" transform="rotate(-6 ${x + 165} ${y + 52})"/>
  </g>
  ${stickers}
</g>`;
}

function keychain({ x, y, rot = 0, s = 1, char, photoBg }) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" filter="url(#shadow)">
  <circle cx="0" cy="-118" r="30" fill="none" stroke="#AEB6C2" stroke-width="8"/><path d="M-20 -138 A30 30 0 0 1 18 -142" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <rect x="-9" y="-94" width="18" height="18" rx="5" fill="none" stroke="#AEB6C2" stroke-width="6"/>
  <rect x="-70" y="-80" width="140" height="200" rx="22" fill="url(#acrylic)" stroke="#A9CBF2" stroke-width="3"/>
  <rect x="-60" y="-70" width="120" height="180" rx="15" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>
  <clipPath id="kc${x}${y}"><rect x="-52" y="-62" width="104" height="164" rx="10"/></clipPath>
  <rect x="-52" y="-62" width="104" height="164" rx="10" fill="url(#${photoBg})"/>
  <g clip-path="url(#kc${x}${y})">${nested(char, -66, -40, 132, 167)}</g>
  <path d="M-58 40 L40 -76 L58 -76 L-40 40 Z" fill="#fff" opacity=".28"/>
</g>`;
}

function card({ x, y, rot, color = '#FFD6E8', mark }) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#shadow)">
  <rect x="-96" y="-70" width="192" height="140" rx="10" fill="${color}" stroke="#F3B6CF" stroke-width="2"/>
  <rect x="-96" y="-70" width="192" height="28" rx="10" fill="#fff" opacity=".55"/>
  ${mark}
</g>`;
}

// Phóng to cụm hình quanh tâm khung để sản phẩm chiếm phần lớn ảnh
const zoom = (k, body) => ground + `<g transform="translate(300 300) scale(${k}) translate(-300 -300)">${body}</g>`;
const PRODUCTS = {
  'photobook-couple': zoom(1.22, book({ spine: '#FF7BB0', photoBg: 'skyPink', chars: ['mai', 'khoa'],
    stickers: heart(178, 110, 2.2) + heart(452, 470, 1.8, '#FF9EC4') + star(440, 120, 26) })),
  'photobook-sinh-nhat': zoom(1.22, book({ spine: '#FFC23D', photoBg: 'skyButter', chars: ['linh'],
    stickers: star(180, 112, 28, '#FFC23D', -12) + star(448, 462, 24) + heart(452, 128, 1.6) })),
  'photobook-my-aura': zoom(1.22, book({ spine: '#4DA8FF', photoBg: 'aura', chars: ['an'],
    stickers: star(176, 116, 26, '#6CC4FF') + star(452, 150, 16, '#FFC23D') + star(446, 466, 28) })),
  'moc-khoa-acrylic': zoom(1.3, keychain({ x: 228, y: 300, rot: -10, char: 'mai', photoBg: 'skyPink' })
    + keychain({ x: 380, y: 318, rot: 9, char: 'khoa', photoBg: 'skyBlue' }) + star(470, 140, 24) + heart(130, 460, 1.8)),
  'combo-couple': zoom(1.1, book({ x: 70, y: 70, rot: -6, spine: '#FF7BB0', photoBg: 'skyPink', chars: ['mai', 'khoa'] })
    + card({ x: 420, y: 430, rot: 8, mark: heart(0, 10, 2.4, '#FF5C8D') })
    + keychain({ x: 430, y: 220, rot: 10, s: 0.62, char: 'mai', photoBg: 'skyPink' })
    + keychain({ x: 520, y: 238, rot: -6, s: 0.62, char: 'mai', photoBg: 'skyPink' })),
  'combo-sinh-nhat': zoom(1.1, book({ x: 70, y: 70, rot: -6, spine: '#FFC23D', photoBg: 'skyButter', chars: ['linh'] })
    + card({ x: 420, y: 440, rot: 7, color: '#FFF1B8', mark: star(0, 12, 34, '#FFC23D') })
    + keychain({ x: 470, y: 228, rot: 8, s: 0.66, char: 'linh', photoBg: 'skyButter' })),
};

mkdirSync('assets/nhan-vat', { recursive: true });
mkdirSync('assets/san-pham', { recursive: true });
for (const [name, opts] of Object.entries(CHARS)) writeFileSync(`assets/nhan-vat/${name}.svg`, svgFile(CHAR_VIEWBOX, character(opts)));
for (const [id, body] of Object.entries(PRODUCTS)) writeFileSync(`assets/san-pham/${id}.svg`, svgFile('0 0 600 600', DEFS + body));
console.log('Đã vẽ', Object.keys(CHARS).length, 'nhân vật và', Object.keys(PRODUCTS).length, 'ảnh sản phẩm');
