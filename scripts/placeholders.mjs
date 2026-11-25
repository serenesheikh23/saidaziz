import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PHOTOS_DIR = path.resolve("public/photos");
const PHOTOS_JSON = path.resolve("content/photos.json");
const COUNT = 12;

// 12 distinct dark, cinematic palettes — no repeats.
const BACKGROUNDS = [
  ["#1C1C1E", "#2A2A2D"],
  ["#221810", "#3A2415"],
  ["#0F0F10", "#1A1A1D"],
  ["#2A1A10", "#4A2A15"],
  ["#101010", "#242426"],
  ["#1A1410", "#3A2A20"],
  ["#141820", "#202836"],
  ["#221A10", "#382A18"],
  ["#101418", "#1E2228"],
  ["#1E1210", "#341C18"],
  ["#181812", "#28281E"],
  ["#141016", "#241C2A"],
];

const SIZES = [
  { w: 2400, h: 1600 },
  { w: 1600, h: 2400 },
  { w: 1800, h: 1800 },
];

function makeSvg(w, h, [c1, c2], seed) {
  // Vary the radial highlight position by seed so even same-size images differ
  const cx = 20 + (seed * 13) % 60; // 20..80%
  const cy = 20 + (seed * 17) % 60;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="r" cx="${cx}%" cy="${cy}%" r="80%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" fill="url(#r)"/>
  </svg>`;
}

async function main() {
  if (!fs.existsSync(PHOTOS_DIR)) fs.mkdirSync(PHOTOS_DIR, { recursive: true });
  for (const f of fs.readdirSync(PHOTOS_DIR)) {
    if (f.startsWith("placeholder-")) fs.unlinkSync(path.join(PHOTOS_DIR, f));
  }

  const photos = JSON.parse(fs.readFileSync(PHOTOS_JSON, "utf8"));
  const n = Math.min(COUNT, photos.length);

  for (let i = 0; i < n; i++) {
    const photo = photos[i];
    const size = SIZES[i % SIZES.length];
    const bg = BACKGROUNDS[i % BACKGROUNDS.length];
    const svg = Buffer.from(makeSvg(size.w, size.h, bg, i));

    const base = `placeholder-${String(i + 1).padStart(2, "0")}`;
    const mainFile = `${base}.jpg`;
    const thumbFile = `${base}.thumb.jpg`;

    await sharp(svg).jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(PHOTOS_DIR, mainFile));

    await sharp(svg)
      .resize(400, 400, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(path.join(PHOTOS_DIR, thumbFile));

    const blurBuf = await sharp(svg).resize(8, 8, { fit: "inside" })
      .jpeg({ quality: 50 }).toBuffer();
    const blurDataUrl = `data:image/jpeg;base64,${blurBuf.toString("base64")}`;

    photo.image = mainFile;
    photo.thumbnail = thumbFile;
    photo.blurDataUrl = blurDataUrl;
    photo.width = size.w;
    photo.height = size.h;
  }

  fs.writeFileSync(PHOTOS_JSON, JSON.stringify(photos, null, 2) + "\n");
  console.log(`Generated ${n} unique placeholder images.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
