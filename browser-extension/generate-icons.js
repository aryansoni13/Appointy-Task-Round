const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

// Sizes needed for Chrome extension
const sizes = [16, 48, 128];
const sourceIcon = path.join(__dirname, 'icon.png');

// Function to create default icon
async function createDefaultIcon() {
  if (!fs.existsSync(sourceIcon)) {
    console.log('Creating default icon.png...');
    // Create a simple 256x256 colored square
    await sharp({
      create: {
        width: 256,
        height: 256,
        channels: 4,
        background: { r: 64, g: 128, b: 255, alpha: 1 }
      }
    })
    .png()
    .toFile(sourceIcon);
  }
}

// Main function to generate all icons
async function main() {
  try {
    await createDefaultIcon();
    
    console.log('Generating icons...');
    for (const size of sizes) {
      const outputPath = path.join(iconsDir, `icon${size}.png`);
      await sharp(sourceIcon)
        .resize(size, size)
        .toFile(outputPath);
      console.log(`Generated icon-${size}.png`);
    }
    console.log('Icons generated successfully!');
  } catch (error) {
    console.error('Error generating icons:', error);
  }
}

// Run the main function
main();
