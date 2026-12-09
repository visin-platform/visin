import { useQuery } from '@tanstack/react-query';
import type { Visualization } from '../types';
import { greyValues, presentClasses } from '../utils/outputPixels';
import { queryKeys } from './keys';
import { freshImageUrl } from './useOutputImages';

export type ShownVisualization = Pick<
  Visualization,
  'visualization_uuid' | 'type' | 'filename' | 'signedUrl' | 'urlExpiresAt'
>;

export interface Decoded {
  width: number;
  height: number;
  /** one value per pixel, or `undefined` for a mask that already carries its own colours */
  values?: Uint8Array;
  /** the pixels as they are, for a mask with its own palette */
  rgba?: Uint8ClampedArray;
  present: number[];
}

/** The image's bytes, asking for a new link once when the one in hand has expired or is refused. */
async function download(visualization: ShownVisualization): Promise<Blob> {
  let response = await fetch(await freshImageUrl(visualization));
  if (!response.ok) response = await fetch(await freshImageUrl(visualization, true));
  if (!response.ok) throw new Error(`Image request failed: ${response.status}`);
  return response.blob();
}

/**
 * The image's pixels as stored. `colorSpaceConversion: 'none'` keeps the browser from colour-managing a class index
 * into a neighbouring one; a thumbnail is scaled with nearest-neighbour sampling for the same reason.
 */
async function decode(visualization: ShownVisualization, maxWidth?: number): Promise<Decoded> {
  const full = await createImageBitmap(await download(visualization), {
    colorSpaceConversion: 'none',
    premultiplyAlpha: 'none'
  });
  const scaled =
    maxWidth && full.width > maxWidth
      ? await createImageBitmap(full, {
          resizeWidth: maxWidth,
          resizeHeight: Math.max(1, Math.round((full.height * maxWidth) / full.width)),
          resizeQuality: 'pixelated'
        })
      : full;
  const canvas = document.createElement('canvas');
  canvas.width = scaled.width;
  canvas.height = scaled.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No 2D canvas');
  context.drawImage(scaled, 0, 0);
  const rgba = context.getImageData(0, 0, scaled.width, scaled.height).data;
  const values = greyValues(rgba);
  return {
    width: scaled.width,
    height: scaled.height,
    ...(values ? { values } : { rgba }),
    present: values ? presentClasses(values) : []
  };
}

/** A mask's or a confidence map's pixels, decoded once the frame is near enough to be seen. */
export const useDecodedOutput = (visualization: ShownVisualization, maxWidth: number | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.outputPixels(visualization.visualization_uuid, maxWidth ?? 'full'),
    queryFn: () => decode(visualization, maxWidth),
    enabled,
    staleTime: Infinity,
    gcTime: 60_000,
    retry: false
  });
