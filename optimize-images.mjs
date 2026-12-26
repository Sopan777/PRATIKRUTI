import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function optimizeImage(inputPath, outputPath, maxSize) {
  try {
    const info = await sharp(inputPath)
      .webp({ quality: 85, effort: 6 })
      .toFile(outputPath);
    
    console.log(`Optimized: ${outputPath} - ${Math.round(info.size / 1024)}KB`);
    
    if (info.size > maxSize) {
      // Try again with lower quality
      const info2 = await sharp(inputPath)
        .webp({ quality: 75, effort: 6 })
        .toFile(outputPath);
      console.log(`Re-optimized: ${outputPath} - ${Math.round(info2.size / 1024)}KB`);
    }
  } catch (err) {
    console.error(`Error optimizing ${inputPath}:`, err);
  }
}

await optimizeImage(
  'C:\\Users\\A\\flow-mcp-out\\Pratikruti-Hero\\scene-01.png',
  'd:\\PRATIKRUTI\\public\\hero-desktop.webp',
  200000
);

await optimizeImage(
  'C:\\Users\\A\\flow-mcp-out\\Pratikruti-Hero\\scene-02.png',
  'd:\\PRATIKRUTI\\public\\hero-mobile.webp',
  200000
);

console.log('Done!');
