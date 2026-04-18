// Generate simple extension icons as SVG files
// Run: node scripts/generate-icons.mjs
import { writeFileSync } from 'fs';

const sizes = [16, 32, 48, 128];

function generateSvg(size) {
  const pad = Math.round(size * 0.1);
  const r = Math.round(size * 0.18);
  const cx = size / 2;
  const cy = size / 2;

  // Briefcase-inspired icon with a checkmark
  const briefW = size - pad * 2;
  const briefH = briefW * 0.72;
  const briefX = pad;
  const briefY = cy - briefH / 2 + size * 0.06;
  const handleW = briefW * 0.36;
  const handleH = briefH * 0.22;
  const handleX = cx - handleW / 2;
  const handleY = briefY - handleH * 0.7;
  const br = Math.round(size * 0.08);

  // Checkmark positioned inside the briefcase
  const checkScale = size * 0.018;
  const checkX = cx - size * 0.12;
  const checkY = cy + size * 0.04;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#2563eb"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>
  <rect x="${handleX}" y="${handleY}" width="${handleW}" height="${handleH + handleH * 0.7}" rx="${br * 0.5}" fill="none" stroke="white" stroke-width="${Math.max(1, size * 0.06)}" opacity="0.9"/>
  <rect x="${briefX}" y="${briefY}" width="${briefW}" height="${briefH}" rx="${br}" fill="white" opacity="0.95"/>
  <polyline points="${checkX},${checkY} ${checkX + 4 * checkScale},${checkY + 4 * checkScale} ${checkX + 12 * checkScale},${checkY - 4 * checkScale}" fill="none" stroke="#2563eb" stroke-width="${Math.max(1.5, size * 0.06)}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

for (const size of sizes) {
  const svg = generateSvg(size);
  writeFileSync(`public/icon-${size}.svg`, svg);
  console.log(`Generated icon-${size}.svg`);
}

// Also write a simple manifest-compatible reference
console.log('\nAdd to manifest.action:');
console.log(JSON.stringify({
  default_icon: Object.fromEntries(sizes.map(s => [s, `icon-${s}.svg`]))
}, null, 2));
