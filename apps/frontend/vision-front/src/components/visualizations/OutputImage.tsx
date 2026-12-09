import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import { freshImageUrl, useClassColours, useNearViewport } from '../../queries/useOutputImages';
import {
  describePixel,
  hexRgb,
  isDecodedKind,
  paintConfidence,
  paintMask,
  rampLut,
  type OutputClass,
  type Rgb
} from '../../utils/outputPixels';
import { useDecodedOutput, type ShownVisualization } from '../../queries/useDecodedOutput';

const canDecode = () => typeof createImageBitmap === 'function' && typeof document !== 'undefined';

const parsedColours = new Map<string, Rgb | undefined>();

/** Any CSS colour a canvas understands, as its channels; a mask asks for all 256 indices, so each is parsed once. */
const cssRgb = (colour: string): Rgb | undefined => {
  if (parsedColours.has(colour)) return parsedColours.get(colour);
  let rgb = hexRgb(colour);
  if (!rgb) {
    const context = document.createElement('canvas').getContext('2d');
    if (context) {
      context.fillStyle = colour;
      rgb = hexRgb(String(context.fillStyle));
    }
  }
  parsedColours.set(colour, rgb);
  return rgb;
};

interface OutputImageProps {
  visualization: ShownVisualization;
  /** the classes the mask's indices stand for; a confidence map's floor is one over their count */
  classes?: OutputClass[];
  /** the widest a decoded thumbnail needs to be, to keep a gallery's memory small */
  maxWidth?: number;
  alt?: string;
  sx?: SxProps<Theme>;
  onClick?: () => void;
  /** what is under the pointer, for a viewer's readout; `null` when it leaves */
  onPixel?: (reading: string | null) => void;
  /** the class indices a mask was found to use, once decoded */
  onDecoded?: (present: number[]) => void;
  onStatus?: (status: 'ready' | 'error') => void;
}

/** A picture shown as it is. A link that has expired by the time the browser asks is replaced, once. */
const PlainImage: React.FC<
  Pick<OutputImageProps, 'visualization' | 'sx' | 'onClick' | 'onStatus'> & { alt: string }
> = ({ visualization, alt, sx, onClick, onStatus }) => {
  const [src, setSrc] = useState(visualization.signedUrl || '');
  const [retried, setRetried] = useState(false);
  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading="lazy"
      onClick={onClick}
      onLoad={() => onStatus?.('ready')}
      onError={() => {
        if (retried) {
          onStatus?.('error');
          return;
        }
        setRetried(true);
        freshImageUrl(visualization, true).then(
          (next) => {
            if (next === src) onStatus?.('error');
            else setSrc(next);
          },
          () => onStatus?.('error')
        );
      }}
      sx={sx}
    />
  );
};

/**
 * One visualization. A `mask` is painted in its classes' colours and a `confidence` map on a dark-to-bright ramp;
 * anything else, or anything that cannot be decoded here, is shown as the image it is.
 */
const OutputImage: React.FC<OutputImageProps> = (props) => {
  const { visualization, alt = visualization.filename, sx, onClick } = props;
  if (isDecodedKind(visualization.type) && visualization.signedUrl && canDecode()) {
    return <DecodedOutput key={visualization.visualization_uuid} {...props} kind={visualization.type} alt={alt} />;
  }
  // Keyed so another frame in the same place, or a refreshed link, starts from its own URL.
  return (
    <PlainImage
      key={`${visualization.visualization_uuid}:${visualization.signedUrl}`}
      visualization={visualization}
      alt={alt}
      sx={sx}
      onClick={onClick}
      onStatus={props.onStatus}
    />
  );
};

const DecodedOutput: React.FC<OutputImageProps & { kind: 'mask' | 'confidence'; alt: string }> = ({
  visualization,
  kind,
  classes,
  maxWidth,
  alt,
  sx,
  onClick,
  onPixel,
  onDecoded,
  onStatus
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const near = useNearViewport(canvasRef);
  const { data, isError } = useDecodedOutput(visualization, maxWidth, near);
  const colourOf = useClassColours(classes);
  // Held aside so a caller's inline callback does not repaint the canvas on every render.
  const decodedRef = useRef(onDecoded);
  decodedRef.current = onDecoded;
  const lut = useMemo(() => rampLut(), []);
  const floor = classes && classes.length > 1 ? 1 / classes.length : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!data || !canvas || !context) return;
    canvas.width = data.width;
    canvas.height = data.height;
    const fallback: Rgb = [0, 0, 0];
    const pixels = data.values
      ? kind === 'mask'
        ? paintMask(data.values, (index) => cssRgb(colourOf(index)) ?? fallback)
        : paintConfidence(data.values, lut, floor)
      : data.rgba!;
    context.putImageData(new ImageData(new Uint8ClampedArray(pixels), data.width, data.height), 0, 0);
    decodedRef.current?.(data.present);
    onStatus?.('ready');
  }, [data, kind, colourOf, lut, floor, onStatus]);

  const readPixel = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPixel || !data?.values) return;
    const box = event.currentTarget.getBoundingClientRect();
    // The canvas is drawn `contain`ed, so the picture may be letterboxed inside its box.
    const scale = Math.min(box.width / data.width, box.height / data.height);
    const x = Math.floor((event.clientX - box.left - (box.width - data.width * scale) / 2) / scale);
    const y = Math.floor((event.clientY - box.top - (box.height - data.height * scale) / 2) / scale);
    if (x < 0 || y < 0 || x >= data.width || y >= data.height) return onPixel(null);
    onPixel(describePixel(kind, data.values[y * data.width + x], classes));
  };

  if (isError)
    return <PlainImage visualization={visualization} alt={alt} sx={sx} onClick={onClick} onStatus={onStatus} />;
  return (
    <Box
      component="canvas"
      ref={canvasRef}
      role="img"
      aria-label={alt}
      aria-busy={!data}
      onClick={onClick}
      onMouseMove={readPixel}
      onMouseLeave={() => onPixel?.(null)}
      sx={[{ display: 'block', objectFit: 'contain', imageRendering: 'pixelated' }, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  );
};

export default OutputImage;
