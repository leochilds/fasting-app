// Simple icon generator for PWA
// This script creates basic colored squares as placeholders
// In a real project, you'd use proper image generation tools

const fs = require('fs');
const sizes = [32, 72, 96, 128, 144, 152, 180, 192, 384, 512];

// Create a simple SVG template function
function createIcon(size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
      </linearGradient>
    </defs>
    <rect width="${size}" height="${size}" fill="url(#grad1)" rx="${size * 0.1}"/>

    <!-- Water drop -->
    <path d="M${size/2} ${size*0.2} C${size*0.43} ${size*0.3}, ${size*0.35} ${size*0.4}, ${size*0.35} ${size*0.51} C${size*0.35} ${size*0.63}, ${size*0.42} ${size*0.7}, ${size/2} ${size*0.7} C${size*0.58} ${size*0.7}, ${size*0.65} ${size*0.63}, ${size*0.65} ${size*0.51} C${size*0.65} ${size*0.4}, ${size*0.57} ${size*0.3}, ${size/2} ${size*0.2} Z" fill="white" opacity="0.9"/>

    <!-- Timer circle -->
    <circle cx="${size/2}" cy="${size*0.51}" r="${size*0.16}" fill="none" stroke="white" stroke-width="${size*0.016}" opacity="0.7"/>
    <line x1="${size/2}" y1="${size*0.51}" x2="${size/2}" y2="${size*0.39}" stroke="white" stroke-width="${size*0.012}" stroke-linecap="round" opacity="0.7"/>
    <line x1="${size/2}" y1="${size*0.51}" x2="${size*0.59}" y2="${size*0.51}" stroke="white" stroke-width="${size*0.008}" stroke-linecap="round" opacity="0.7"/>

    <!-- Bottom accent -->
    <circle cx="${size/2}" cy="${size*0.76}" r="${size*0.016}" fill="white" opacity="0.6"/>
  </svg>`;
}

// Generate SVG icons for different sizes
sizes.forEach(size => {
  const svg = createIcon(size);
  fs.writeFileSync(`icons/icon-${size}.svg`, svg);
  console.log(`Generated icon-${size}.svg`);
});

console.log('Icon generation complete!');
console.log('Note: For production, convert SVGs to PNG using a tool like ImageMagick or an online converter.');
console.log('Example command: convert icon-192.svg icon-192.png');