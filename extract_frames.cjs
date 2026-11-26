const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const framesDir = path.join(__dirname, 'public', 'frames');
if (!fs.existsSync(framesDir)) {
  fs.mkdirSync(framesDir, { recursive: true });
}

console.log('Starting frame extraction with ffmpeg...');
console.log('Settings: fps=24, scale=1920:-1, quality=85, output=public/frames/frame_%04d.webp');

const cmd = `ffmpeg -y -i "public/hero.mp4" -vf "fps=24,scale=1920:-1:flags=lanczos" -vcodec libwebp -quality 85 -compression_level 4 "public/frames/frame_%04d.webp"`;

try {
  execSync(cmd, { stdio: 'inherit' });
  const frames = fs.readdirSync(framesDir).filter(f => f.endsWith('.webp'));
  console.log(`\nSuccessfully extracted ${frames.length} frames to public/frames/`);
} catch (err) {
  console.error('Frame extraction failed:', err);
  process.exit(1);
}
