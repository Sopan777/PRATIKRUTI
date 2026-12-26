// Builds logo + icon assets from the Flow-generated logo (scene-01-v3).
// Usage: node scripts/make-logo.mjs <source.png>
import sharp from 'sharp';

const src = process.argv[2];
const BG = [247, 242, 233]; // off-white background of the generated image
const meta = await sharp(src).metadata();
const s = Math.min(meta.width, meta.height);
// Crop the centre (drops the corner watermark), then make the background transparent.
const crop = { left: Math.round(s * 0.11), top: Math.round(s * 0.11), width: Math.round(s * 0.78), height: Math.round(s * 0.78) };
const { data, info } = await sharp(src).extract(crop).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const d = Math.hypot(data[i] - BG[0], data[i + 1] - BG[1], data[i + 2] - BG[2]);
  data[i + 3] = d < 18 ? 0 : d < 60 ? Math.round(((d - 18) / 42) * 255) : 255;
}
const mark = sharp(data, { raw: info }).png();
const markBuf = await mark.toBuffer();
const trimmed = await sharp(markBuf).trim().toBuffer();

await sharp(trimmed).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile('public/logo-mark.webp');
await sharp(trimmed).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile('public/logo-mark.png');

// App icons: logo on the off-white brand background with padding.
const icon = async (size, file) => {
  const inner = Math.round(size * 0.8);
  const logo = await sharp(trimmed).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: { r: BG[0], g: BG[1], b: BG[2], alpha: 1 } } })
    .composite([{ input: logo, gravity: 'center' }]).png().toFile(file);
};
await icon(180, 'public/apple-touch-icon.png');
await icon(192, 'public/icon-192.png');
await icon(512, 'public/icon-512.png');
await icon(48, 'public/favicon-48.png');
console.log('logo assets written');
