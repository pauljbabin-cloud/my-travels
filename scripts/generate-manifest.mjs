import fs from 'fs';
import path from 'path';

const imagesDir = path.join(process.cwd(), 'public', 'images');
const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
const manifest = {};

if (fs.existsSync(imagesDir)) {
  for (const folder of fs.readdirSync(imagesDir)) {
    const folderPath = path.join(imagesDir, folder);
    if (fs.statSync(folderPath).isDirectory()) {
      manifest[folder] = fs
        .readdirSync(folderPath)
        .filter((file) => allowedExtensions.includes(path.extname(file).toLowerCase()))
        .sort()
        .map((file) => `/images/${folder}/${file}`);
    }
  }
}

fs.mkdirSync(path.join(process.cwd(), 'src', 'data'), { recursive: true });
fs.writeFileSync(
  path.join(process.cwd(), 'src', 'data', 'imageManifest.json'),
  JSON.stringify(manifest, null, 2)
);
