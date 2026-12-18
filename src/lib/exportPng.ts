const FONT_FILES = [
  { family: 'Cormorant Garamond', weight: '400', style: 'normal', path: '/fonts/cormorant-400.woff2' },
  { family: 'Cormorant Garamond', weight: '600', style: 'normal', path: '/fonts/cormorant-600.woff2' },
  { family: 'Cormorant Garamond', weight: '400', style: 'italic', path: '/fonts/cormorant-400i.woff2' },
  { family: 'Alex Brush', weight: '400', style: 'normal', path: '/fonts/alex-brush.woff2' },
  { family: 'Homemade Apple', weight: '400', style: 'normal', path: '/fonts/homemade-apple.woff2' },
  { family: 'Caveat', weight: '500', style: 'normal', path: '/fonts/caveat-400.woff2' },
  { family: 'Courier Prime', weight: '400', style: 'normal', path: '/fonts/courier-prime.woff2' },
  { family: 'Plus Jakarta Sans', weight: '400', style: 'normal', path: '/fonts/jakarta-400.woff2' },
  { family: 'Plus Jakarta Sans', weight: '500', style: 'normal', path: '/fonts/jakarta-500.woff2' },
];

let cachedFontCssPromise: Promise<string> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function getEmbeddedFontCss(): Promise<string> {
  if (cachedFontCssPromise) return cachedFontCssPromise;

  cachedFontCssPromise = (async () => {
    const rules = await Promise.all(
      FONT_FILES.map(async (font) => {
        try {
          const res = await fetch(font.path);
          if (!res.ok) return '';
          const buf = await res.arrayBuffer();
          const b64 = arrayBufferToBase64(buf);
          return `@font-face {
  font-family: "${font.family}";
  src: url("data:font/woff2;base64,${b64}") format("woff2");
  font-weight: ${font.weight};
  font-style: ${font.style};
}`;
        } catch {
          return '';
        }
      })
    );
    return rules.filter(Boolean).join('\n');
  })();

  return cachedFontCssPromise;
}

export interface ExportPngOptions {
  svgElement: SVGSVGElement;
  width: number;
  height: number;
  filename: string;
}

/**
 * Exports the exact live <svg> element to a PNG by embedding local woff2 fonts
 * as data URIs, stripping any interactive editor-only overlay nodes, and rasterizing
 * onto an offscreen canvas at the exact target resolution.
 */
export async function exportSvgToPng({
  svgElement,
  width,
  height,
  filename,
}: ExportPngOptions): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const fontCss = await getEmbeddedFontCss();

  // Clone the live SVG so the DOM preview is untouched
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  // Remove interactive selection handles from the exported artwork
  clone.querySelectorAll('[data-editor-only="true"]').forEach((el) => el.remove());

  // Inject @font-face CSS into <defs> so isolated SVG image rendering uses exact fonts
  const svgNs = 'http://www.w3.org/2000/svg';
  let defs = clone.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS(svgNs, 'defs');
    clone.insertBefore(defs, clone.firstChild);
  }
  const styleEl = document.createElementNS(svgNs, 'style');
  styleEl.textContent = fontCss;
  defs.appendChild(styleEl);

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('PNG encoding failed'));
        },
        'image/png',
        1.0
      );
    });

    const downloadUrl = URL.createObjectURL(pngBlob);
    const anchor = document.createElement('a');
    anchor.href = downloadUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);
  } finally {
    URL.revokeObjectURL(url);
  }
}
