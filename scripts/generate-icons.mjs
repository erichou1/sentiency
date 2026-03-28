/**
 * Generates Sentiency extension icons from an SVG replica of the logo.
 * Run: node scripts/generate-icons.mjs
 */
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../public/icons');
mkdirSync(OUT, { recursive: true });

// ── SVG: Sentiency butterfly logo ─────────────────────────────────────────────
// Butterfly made of 4 teardrop shapes with cyan↔blue gradient, on rounded rect.
// Matches the provided logo image.
const makeSvg = (size) => {
  const r = size * 0.22; // corner radius
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <defs>
    <!-- Left wings: vivid cyan/teal -->
    <linearGradient id="gc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#00ffb3"/>
      <stop offset="100%" stop-color="#00c8c8"/>
    </linearGradient>

    <!-- Right wings: deep blue → teal -->
    <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"   stop-color="#1a2e9e"/>
      <stop offset="50%"  stop-color="#1560b0"/>
      <stop offset="100%" stop-color="#00d0b0"/>
    </linearGradient>

    <!-- Clip to rounded square -->
    <clipPath id="rc">
      <rect width="100" height="100" rx="${r}" ry="${r}"/>
    </clipPath>
  </defs>

  <!-- Pure black background -->
  <rect width="100" height="100" rx="${r}" ry="${r}" fill="#000000"/>

  <g clip-path="url(#rc)">
    <!-- ── Left wing: top teardrop (points upper-left) ── -->
    <ellipse cx="36" cy="30" rx="13" ry="21"
      transform="rotate(-20 36 30)"
      fill="url(#gc)"/>

    <!-- ── Left wing: bottom teardrop (points lower-left) ── -->
    <ellipse cx="36" cy="70" rx="13" ry="20"
      transform="rotate(20 36 70)"
      fill="url(#gc)"/>

    <!-- ── Left accent: small arrow / spike pointing left ── -->
    <ellipse cx="20" cy="54" rx="14" ry="8"
      transform="rotate(-30 20 54)"
      fill="url(#gc)" opacity="0.85"/>

    <!-- ── Right wing: top teardrop (points upper-right) ── -->
    <ellipse cx="64" cy="30" rx="13" ry="21"
      transform="rotate(20 64 30)"
      fill="url(#gb)"/>

    <!-- ── Right wing: bottom teardrop (points lower-right) ── -->
    <ellipse cx="65" cy="70" rx="13" ry="20"
      transform="rotate(-15 65 70)"
      fill="url(#gb)"/>

    <!-- ── Bold S-curve divider ── -->
    <path d="M 52 6 C 40 22, 62 40, 50 55 C 38 70, 58 85, 50 100"
      stroke="#000000" stroke-width="7" fill="none"
      stroke-linecap="round"/>
  </g>
</svg>`;
};

// ── Render at each size ────────────────────────────────────────────────────────

for (const size of [16, 48, 128]) {
  const svg = makeSvg(size);
  const buf = Buffer.from(svg);

  await sharp(buf)
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(resolve(OUT, `icon${size}.png`));

  console.log(`✓ icon${size}.png`);
}

console.log('Done — icons written to public/icons/');
