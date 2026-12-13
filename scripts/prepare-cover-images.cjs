const { readdir, mkdir } = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

const covers = path.join(__dirname, "../public/covers");

async function main() {
  await mkdir(covers, { recursive: true });
  const files = await readdir(covers);
  for (const file of files.filter((name) => name.endsWith(".png")).sort()) {
    await sharp(path.join(covers, file))
      .resize({ width: 960, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(covers, file.replace(/\.png$/, ".webp")));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
