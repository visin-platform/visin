import { decodePng, type DecodedPng } from '@visin/backend-core';

/**
 * A model's masks and confidence maps, read from PNG. What image libraries write for this data is read: greyscale, RGB
 * (libvips and OpenCV often save a grey image that way), either with alpha, at 8 or 16 bits, and 8-bit palette.
 * Anything else is `undefined`, and the frame is shown as stored.
 */

const RGB = 2;
const PALETTE = 3;
const RGBA = 6;
/**
 * More than any frame here unpacks to (a 1363×768 RGBA image at 16 bits is 8 MB). Checked before inflating, so a small
 * file whose header claims an enormous image cannot make the service allocate it.
 */
const MAX_RAW_BYTES = 64 * 1024 ** 2;

export interface GreyImage {
  width: number;
  height: number;
  /** one 8-bit value per pixel; a 16-bit sample is scaled to 8 bits, as a browser does */
  values: Uint8Array;
}

/**
 * The grey value of every pixel, or `undefined` for a file that is not a PNG, not a format read here, or not grey: a
 * palette whose colours are not all grey is a picture already, and is left alone.
 */
export function decodeGrey(bytes: Buffer): GreyImage | undefined {
  let png: DecodedPng;
  try {
    png = decodePng(bytes, { maxBytes: MAX_RAW_BYTES, sixteenBit: true });
  } catch {
    return undefined;
  }
  const { width, height, colorType, channels, bitDepth, data, palette } = png;
  // Packed greys are not values as they stand, and nothing writes these maps that way.
  if (bitDepth < 8) return undefined;

  const sample = bitDepth === 16 ? (at: number) => (data[at * 2] << 8) | data[at * 2 + 1] : (at: number) => data[at];
  const values = new Uint8Array(width * height);
  for (let pixel = 0; pixel < values.length; pixel += 1) {
    let r: number, g: number, b: number;
    if (colorType === PALETTE) {
      const entry = palette?.[data[pixel]];
      if (!entry) return undefined;
      [r, g, b] = entry;
    } else if (colorType === RGB || colorType === RGBA) {
      const at = pixel * channels;
      [r, g, b] = [sample(at), sample(at + 1), sample(at + 2)];
    } else {
      r = g = b = sample(pixel * channels);
    }
    // Alpha, where there is one, is not part of the value.
    if (r !== g || g !== b) return undefined;
    values[pixel] = bitDepth === 16 ? Math.round(r / 257) : r;
  }
  return { width, height, values };
}
