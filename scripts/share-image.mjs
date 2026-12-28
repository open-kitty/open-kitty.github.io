// @ts-check
/*
 * The site's share image: the approved social preview from open-kitty/.github,
 * sized for the share card.
 *
 * Doc Kitty emits a theme's `assets.socialImage` at 1200×630 through Astro's image
 * pipeline, which crops to fill. The preview is 1280×640 (2:1) with the shield close
 * to its right edge, so that crop would cut the shield. This writes a derivative
 * that is already 1200×630: the preview fitted inside it, whole, and the short side
 * filled by repeating the edge rows (or columns). The toolkit's crop is then a no-op.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/** The approved site social preview, as a path inside open-kitty/.github. */
export const SOCIAL_PREVIEW = 'assets/repositories/open-kitty.github.io/open-kitty.github.io-social-preview.png';

/** The share card's size, as Doc Kitty emits it (HeadShare.astro). */
export const CARD = { width: 1200, height: 630 };

/**
 * @param {{ source: string, out: string }} opts the .github checkout and the file to write
 * @returns {Promise<{ width: number, height: number }>}
 */
export async function writeShareImage({ source, out }) {
  const from = path.join(source, SOCIAL_PREVIEW);
  if (!fs.existsSync(from)) throw new Error(`[assemble] the site social preview ${SOCIAL_PREVIEW} is missing from ${source}`);
  const { width = 0, height = 0 } = await sharp(from).metadata();
  if (!width || !height) throw new Error(`[assemble] ${SOCIAL_PREVIEW} has no readable size`);
  const scale = Math.min(CARD.width / width, CARD.height / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const padX = CARD.width - w;
  const padY = CARD.height - h;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await sharp(from)
    .resize(w, h)
    .extend({
      left: Math.floor(padX / 2),
      right: Math.ceil(padX / 2),
      top: Math.floor(padY / 2),
      bottom: Math.ceil(padY / 2),
      extendWith: 'copy',
    })
    .png()
    .toFile(out);
  return CARD;
}
