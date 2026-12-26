// Builds public/og-image.png (1200x630 link preview) with the Flow-generated logo.
// Run after scripts/make-logo.mjs: node scripts/gen-og-image.mjs
import sharp from 'sharp';

const W = 1200, H = 630;
const bg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f1eee5"/><stop offset="1" stop-color="#fffdf7"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="300" cy="315" r="250" fill="none" stroke="#c58a52" stroke-opacity="0.25" stroke-width="2"/>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="#203d31"/>
  <text x="590" y="270" font-family="Georgia, 'Times New Roman', serif" font-size="92" fill="#203d31">Pratikruti</text>
  <text x="594" y="340" font-family="Georgia, serif" font-style="italic" font-size="28" fill="#a65c36">Discover your natural character signature</text>
  <text x="594" y="410" font-family="Arial, Helvetica, sans-serif" font-size="21" fill="#647d6a">Ancient Ayurvedic wisdom · Modern leadership insight</text>
  <text x="594" y="500" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#24382d">pratikruti.vercel.app</text>
</svg>`;

const logo = await sharp('public/logo-mark.png').resize(420, 420).toBuffer();
await sharp(Buffer.from(bg))
  .composite([{ input: logo, left: 90, top: 105 }])
  .png({ compressionLevel: 9 })
  .toFile('public/og-image.png');
console.log('og-image.png written');
