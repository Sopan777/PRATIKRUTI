#!/usr/bin/env tsx
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

// Read the logo PNG file and convert to base64 data URL
const logoPath = join(process.cwd(), 'public', 'logo-mark.png');
const logoBuffer = readFileSync(logoPath);
const base64Logo = logoBuffer.toString('base64');
const dataUrl = `data:image/png;base64,${base64Logo}`;

// Generate the TypeScript module
const tsContent = `// Auto-generated logo data - DO NOT EDIT MANUALLY
// Generated from public/logo-mark.png
// Run 'npm run generate-logo' to regenerate

export const LOGO_DATA_URL = '${dataUrl}';
`;

// Write to src/lib/logoData.ts
const outputPath = join(process.cwd(), 'src', 'lib', 'logoData.ts');
writeFileSync(outputPath, tsContent, 'utf-8');

console.log(`✓ Generated ${outputPath}`);
console.log(`  Size: ${(tsContent.length / 1024).toFixed(1)} KB`);
