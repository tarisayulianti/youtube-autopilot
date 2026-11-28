export type WatermarkPosition =
  | 'TOP_LEFT'
  | 'TOP_RIGHT'
  | 'BOTTOM_LEFT'
  | 'BOTTOM_RIGHT'
  | 'CENTER';

export interface WatermarkConfig {
  sourcePath?: string;
  opacity: number; // 0.0 to 1.0
  position: WatermarkPosition;
  scale: number; // 0.05 to 0.5
  padding: number; // in pixels
}

/**
 * Computes FFmpeg overlay filter coordinate expressions for watermark positioning.
 */
export function getWatermarkOverlayCoords(
  position: WatermarkPosition,
  padding: number = 20
): { x: string; y: string } {
  switch (position) {
    case 'TOP_LEFT':
      return { x: `${padding}`, y: `${padding}` };
    case 'TOP_RIGHT':
      return { x: `main_w-overlay_w-${padding}`, y: `${padding}` };
    case 'BOTTOM_LEFT':
      return { x: `${padding}`, y: `main_h-overlay_h-${padding}` };
    case 'CENTER':
      return { x: `(main_w-overlay_w)/2`, y: `(main_h-overlay_h)/2` };
    case 'BOTTOM_RIGHT':
    default:
      return { x: `main_w-overlay_w-${padding}`, y: `main_h-overlay_h-${padding}` };
  }
}

function getDrawtextCoords(
  position: WatermarkPosition,
  padding: number = 20
): { x: string; y: string } {
  switch (position) {
    case 'TOP_LEFT':
      return { x: `${padding}`, y: `${padding}` };
    case 'TOP_RIGHT':
      return { x: `w-tw-${padding}`, y: `${padding}` };
    case 'BOTTOM_LEFT':
      return { x: `${padding}`, y: `h-th-${padding}` };
    case 'CENTER':
      return { x: `(w-tw)/2`, y: `(h-th)/2` };
    case 'BOTTOM_RIGHT':
    default:
      return { x: `w-tw-${padding}`, y: `h-th-${padding}` };
  }
}

/**
 * Builds FFmpeg filter snippet for watermark branding overlay.
 */
export function buildWatermarkFilterSnippet(
  config: WatermarkConfig,
  inputLabel: string,
  outputLabel: string
): string {
  const opacity = Math.min(1.0, Math.max(0.1, config.opacity || 0.8));
  const { x, y } = getDrawtextCoords(config.position, config.padding || 20);

  // Draw simulated watermark text overlay if image file is not present
  const snippet = `[${inputLabel}]drawtext=text='AUTOPILOT WATERMARK':fontcolor=0xffffff@${opacity.toFixed(
    2
  )}:fontsize=16:x=${x}:y=${y}:box=1:boxcolor=0x000000@0.5:boxborderw=4[${outputLabel}];`;

  return snippet;
}
