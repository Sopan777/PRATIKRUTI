import sharp from 'sharp';

const width = 1200;
const height = 630;

// Create SVG for OG image
const ogSvg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6EBD9" />
      <stop offset="100%" stop-color="#FFFBF3" />
    </linearGradient>
    <linearGradient id="petal-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#E07A1F" />
      <stop offset="100%" stop-color="#E9B44C" />
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bg-gradient)" />
  
  <!-- Decorative mandala pattern -->
  <circle cx="600" cy="315" r="280" fill="none" stroke="#8FA77A" stroke-width="1" opacity="0.15" />
  <circle cx="600" cy="315" r="260" fill="none" stroke="#8FA77A" stroke-width="0.5" opacity="0.1" />
  <circle cx="600" cy="315" r="240" fill="none" stroke="#8FA77A" stroke-width="0.5" opacity="0.1" />
  
  <!-- Logo -->
  <g transform="translate(450, 180)">
    <circle cx="50" cy="50" r="45" fill="none" stroke="#5B7F3A" stroke-width="1" opacity="0.3" />
    <g transform="translate(50, 50)">
      <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(0)" />
      <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(72)" />
      <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(144)" />
      <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(216)" />
      <path d="M 0,-28 Q -8,-18 -6,-8 L 0,-3 L 6,-8 Q 8,-18 0,-28 Z" fill="url(#petal-gradient)" stroke="#E07A1F" stroke-width="0.5" transform="rotate(288)" />
    </g>
    <circle cx="50" cy="50" r="8" fill="#5B7F3A" />
  </g>
  
  <!-- Title -->
  <text x="600" y="310" font-family="'Cormorant Garamond', serif" font-size="72" font-weight="600" fill="#2E2A24" text-anchor="middle">
    Pratikruti
  </text>
  
  <!-- Tagline -->
  <text x="600" y="360" font-family="system-ui, sans-serif" font-size="28" fill="#6B4226" text-anchor="middle">
    Discover your natural character signature
  </text>
  
  <!-- Subtitle -->
  <text x="600" y="400" font-family="system-ui, sans-serif" font-size="20" fill="#8FA77A" text-anchor="middle">
    Ancient Ayurvedic wisdom · Modern leadership insight
  </text>
</svg>`;

sharp(Buffer.from(ogSvg))
  .png()
  .toFile('public/og-image.png')
  .then(() => console.log('✓ og-image.png generated'))
  .catch(console.error);
