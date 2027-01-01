import sharp from "sharp";
import { readdirSync } from "node:fs";
for (const file of readdirSync("apps/product/plates")) {
  await sharp("apps/product/plates/" + file)
    .resize(400)
    .webp({ quality: 80 })
    .toFile("apps/product/thumbs/" + file);
}
