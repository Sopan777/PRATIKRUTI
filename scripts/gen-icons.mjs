import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const svgContent = `<svg width="512" height="512" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="petal-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E07A1F" />
      <stop offset="100%" stop-color="#E9B44C" />
    </linearGradient>
    <radialGradient id="mandala-gradient" cx="50%" cy="50%" r="50%">
      <stop offset="70%" stop-color="transparent" />
      <stop offset="100%" stop-color="#5B7F3A" stop-opacity="0.3" />
    </radialGradient>
  </defs>
  
  <circle cx="50" cy="50" r="45" fill="none" stroke="url(#mandala-gradient)" stroke-width="1" />
  <circle cx="50" cy="50" r="42" fill="none" stroke="#5B7F3A" stroke-width="0.5" opacity="0.4" />
  
  <g transform="translate(50, 50)">
    <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(0)" />
    <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(72)" />
    <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(144)" />
    <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(216)" />
    <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(288)" />
  </g>
  
  <circle cx="50" cy="50" r="8" fill="#5B7F3A" />
</svg>`;

const svgBuffer = Buffer.from(svgContent);

async function generateIcons() {
  console.log('Generating icons...');
  
  // favicon.svg
  writeFileSync(join('public', 'favicon.svg'), svgContent);
  console.log('✓ favicon.svg');
  
  // apple-touch-icon.png (180x180)
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(join('public', 'apple-touch-icon.png'));
  console.log('✓ apple-touch-icon.png');
  
  // icon-192.png
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(join('public', 'icon-192.png'));
  console.log('✓ icon-192.png');
  
  // icon-512.png
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(join('public', 'icon-512.png'));
  console.log('✓ icon-512.png');
  
  console.log('\nAll icons generated successfully!');
}

generateIcons().catch(console.error);
