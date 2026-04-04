import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const WIDTH = 2048;
const HEIGHT = 1024;

const inputPath = fileURLToPath(new URL('../public/moon/ldem_4_uint.tif', import.meta.url));
const heightPath = fileURLToPath(new URL('../public/moon/ldem_height_2k.png', import.meta.url));
const normalPath = fileURLToPath(new URL('../public/moon/ldem_normal_2k.png', import.meta.url));
const roughnessPath = fileURLToPath(new URL('../public/moon/ldem_roughness_2k.png', import.meta.url));

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

const { data, info } = await sharp(inputPath)
  .resize(WIDTH, HEIGHT, { fit: 'fill', kernel: 'lanczos3' })
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });

const heightPixels = new Uint8ClampedArray(data);
await sharp(Buffer.from(heightPixels), {
  raw: {
    width: info.width,
    height: info.height,
    channels: 1,
  },
})
  .png()
  .toFile(heightPath);

const normalPixels = new Uint8ClampedArray(info.width * info.height * 3);
const roughnessPixels = new Uint8ClampedArray(info.width * info.height);
const strength = 3.2;

for (let y = 0; y < info.height; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    const current = y * info.width + x;
    const left = y * info.width + ((x - 1 + info.width) % info.width);
    const right = y * info.width + ((x + 1) % info.width);
    const top = clamp(y - 1, 0, info.height - 1) * info.width + x;
    const bottom = clamp(y + 1, 0, info.height - 1) * info.width + x;

    const dx = (heightPixels[right] - heightPixels[left]) / 255;
    const dy = (heightPixels[bottom] - heightPixels[top]) / 255;

    const nx = -dx * strength;
    const ny = -dy * strength;
    const nz = 1;
    const length = Math.hypot(nx, ny, nz) || 1;

    const normalIndex = current * 3;
    normalPixels[normalIndex] = Math.round(((nx / length) * 0.5 + 0.5) * 255);
    normalPixels[normalIndex + 1] = Math.round(((ny / length) * 0.5 + 0.5) * 255);
    normalPixels[normalIndex + 2] = Math.round(((nz / length) * 0.5 + 0.5) * 255);

    const slope = Math.min(1, Math.hypot(dx, dy) * 4.2);
    const craterContrast = Math.abs(heightPixels[current] - 128) / 128;
    const roughness = 174 + slope * 56 + craterContrast * 18;
    roughnessPixels[current] = Math.round(clamp(roughness, 150, 245));
  }
}

await sharp(Buffer.from(normalPixels), {
  raw: {
    width: info.width,
    height: info.height,
    channels: 3,
  },
})
  .png()
  .toFile(normalPath);

await sharp(Buffer.from(roughnessPixels), {
  raw: {
    width: info.width,
    height: info.height,
    channels: 1,
  },
})
  .png()
  .toFile(roughnessPath);

console.log('Generated moon assets:');
console.log('- public/moon/ldem_height_2k.png');
console.log('- public/moon/ldem_normal_2k.png');
console.log('- public/moon/ldem_roughness_2k.png');
