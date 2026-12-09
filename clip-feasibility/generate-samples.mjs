import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const directory = new URL('./samples/', import.meta.url);
await mkdir(directory, { recursive: true });

function sweater(color, shadow, highlight, alternate = false) {
  const outline = alternate
    ? 'M97 48 L117 40 Q140 62 163 40 L185 48 L238 111 L221 139 L190 115 L192 224 Q140 230 88 224 L90 115 L59 139 L42 111 Z'
    : 'M93 49 L118 40 Q140 66 162 40 L187 49 L240 117 L216 143 L187 112 L190 224 Q140 229 90 224 L93 112 L64 143 L40 117 Z';
  return `<defs>
    <linearGradient id="fabric"><stop stop-color="${shadow}"/><stop offset=".45" stop-color="${color}"/><stop offset="1" stop-color="${shadow}"/></linearGradient>
    <pattern id="stitch" width="7" height="8" patternUnits="userSpaceOnUse"><path d="M1 0 Q0 4 3.5 7 Q7 4 6 0" fill="none" stroke="${highlight}" stroke-width="1" opacity=".7"/></pattern>
    <pattern id="cable" width="24" height="25" patternUnits="userSpaceOnUse"><path d="M8 0 C8 12 16 12 16 25 M16 0 C16 12 8 12 8 25" fill="none" stroke="${highlight}" stroke-width="2.5" opacity=".66"/></pattern>
    <clipPath id="body"><path d="${outline}"/></clipPath></defs>
    <path d="${outline}" transform="translate(1 4)" fill="#332923" opacity=".15"/>
    <path d="${outline}" fill="url(#fabric)" stroke="${shadow}" stroke-width="2"/>
    <g clip-path="url(#body)">
    <path d="${outline}" fill="url(#stitch)"/>
    <path d="M98 54 H182 V212 H98 Z" fill="url(#cable)"/>
    <path d="M117 40 Q140 68 163 40 M89 219 Q140 223 191 219 M41 114 L65 139 M239 114 L215 139" fill="none" stroke="${shadow}" stroke-width="9"/>
    </g>`;
}

const jeans = `<defs><linearGradient id="denim"><stop stop-color="#203d60"/><stop offset=".25" stop-color="#4f7192"/><stop offset=".53" stop-color="#294967"/><stop offset=".77" stop-color="#4b7193"/><stop offset="1" stop-color="#203d60"/></linearGradient>
<pattern id="twill" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1 3 L3 -1 M1 5 L5 1" stroke="#c1cfe2" stroke-width=".6" opacity=".22"/></pattern>
<path id="pants" d="M93 32 Q140 36 187 32 L196 88 L192 140 L187 240 L151 240 L140 118 L129 240 L93 240 L88 140 L84 88 Z"/></defs>
<use href="#pants" transform="translate(2 3)" fill="#283746" opacity=".17"/>
<use href="#pants" fill="url(#denim)" stroke="#203d60" stroke-width="2"/>
<use href="#pants" fill="url(#twill)"/>
<path d="M91 47 Q140 51 189 47 M94 232 L129 232 M151 232 L187 232 M92 59 Q116 61 116 83 L87 91 M188 59 Q164 61 164 83 L193 91 M141 51 V104 Q150 104 150 95 V52 M96 95 L101 231 M185 95 L179 231" fill="none" stroke="#d5ab72" stroke-width="1.5" opacity=".83"/>
<circle cx="140" cy="42" r="3" fill="#c9a978"/>
<path d="M105 37 V51 M126 37 V51 M155 37 V51 M176 37 V51" stroke="#233f5d" stroke-width="4"/>`;

const samples = {
  'sweater-cream': sweater('#d6b88d', '#ad8b63', '#f0d6b5'),
  'sweater-rust': sweater('#b86f50', '#864b37', '#e39f79', true),
  jeans,
};

for (const [name, garment] of Object.entries(samples)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="260" viewBox="0 0 280 260"><rect width="280" height="260" fill="#f5f2ed"/>${garment}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(new URL(`${name}.png`, directory).pathname);
}
