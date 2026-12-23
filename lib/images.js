// Finds the images (and other files) Dzaki uploads, and prepares web versions.

import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const MAX_WIDTH = 1600;
const PHOTO = /\.(jpe?g|png|webp|avif)$/i;
const IMAGE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const NOT_FOR_WEB = /\.(heic|heif|tiff?|bmp|psd|raw)$/i;

export async function readImages(contentDir, warn) {
  const byName = new Map();

  for (const file of await listFiles(contentDir)) {
    if (/\.(md|markdown|html?)$/i.test(file) || path.basename(file).startsWith(".")) continue;
    const name = path.basename(file);
    if (NOT_FOR_WEB.test(name)) {
      warn(file, `Browsers can't show "${name}". Save it as a JPG or PNG and upload that instead.`);
      continue;
    }
    // Files in content/images/ win over same-named files elsewhere.
    if (byName.has(name) && !file.startsWith("images/")) continue;

    const entry = { name, file, source: path.join(contentDir, file), url: `/images/${encodeURIComponent(name)}` };
    if (IMAGE.test(name)) {
      try {
        const meta = await sharp(entry.source).metadata();
        const turned = (meta.orientation ?? 1) >= 5;
        const [width, height] = turned ? [meta.height, meta.width] : [meta.width, meta.height];
        const scale = PHOTO.test(name) ? Math.min(1, MAX_WIDTH / width) : 1;
        entry.width = Math.round(width * scale);
        entry.height = Math.round(height * scale);
        entry.convert = PHOTO.test(name) && (scale < 1 || Boolean(meta.exif) || turned);
      } catch {
        warn(file, `"${name}" doesn't open as an image. It may be damaged, so try uploading it again.`);
        continue;
      }
    }
    byName.set(name, entry);
  }

  const byLowerName = new Map([...byName].map(([name, entry]) => [name.toLowerCase(), entry]));

  return {
    all: [...byName.values()],
    /** Accepts "photo.jpg", "images/photo.jpg", "../images/Photo.JPG"… */
    find(reference) {
      let name = String(reference).split(/[?#]/)[0].split("/").pop();
      try {
        name = decodeURIComponent(name);
      } catch { /* a stray % in the name */ }
      return byName.get(name) ?? byLowerName.get(name.toLowerCase()) ?? null;
    },
  };
}

/** Writes web-sized copies, without camera data such as GPS location. */
export async function publishImages(images, outputDir) {
  const dir = path.join(outputDir, "images");
  await mkdir(dir, { recursive: true });
  await Promise.all(images.all.map(async ({ name, source, convert }) => {
    const target = path.join(dir, name);
    if (!convert) return copyFile(source, target);
    const image = sharp(source).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true });
    if (/\.jpe?g$/i.test(name)) image.jpeg({ quality: 82, mozjpeg: true });
    return writeFile(target, await image.toBuffer());
  }));
}

/** Small square icons made from the profile photo. */
export async function publishIcons(images, photo, outputDir) {
  const entry = photo && images.find(photo);
  if (!entry?.width) return;
  await mkdir(path.join(outputDir, "assets"), { recursive: true });
  await sharp(entry.source).rotate().resize(180, 180, { fit: "cover", position: "top" })
    .png().toFile(path.join(outputDir, "assets", "touch-icon.png"));
}

export async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
    .sort();
}
