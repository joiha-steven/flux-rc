// Draws a QR code as inline SVG: one path (horizontal runs of dark modules), a white plate and a
// 4-module quiet zone, so it scans in both themes. The encoder is src/core/qr.js.
import { encodeQr } from '../core/qr.js';

const NS = 'http://www.w3.org/2000/svg';
const QUIET = 4;
export const MODULE_PX = 4; // default on-screen size of one module; CSS may scale the whole SVG

/** Path data for the dark modules of a boolean matrix, offset by the quiet zone. */
export function qrPath(modules) {
  let d = '';
  modules.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      let end = x;
      while (end + 1 < row.length && row[end + 1]) end++;
      d += `M${x + QUIET} ${y + QUIET}h${end - x + 1}v1h-${end - x + 1}z`;
      x = end;
    }
  });
  return d;
}

/** SVG element for `text`. `label` becomes its accessible name. */
export function qrSvg(text, label) {
  const { modules, size } = encodeQr(text);
  const total = size + QUIET * 2;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
  svg.setAttribute('width', total * MODULE_PX);
  svg.setAttribute('height', total * MODULE_PX);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  svg.setAttribute('class', 'qr');
  svg.setAttribute('shape-rendering', 'crispEdges');
  const plate = document.createElementNS(NS, 'rect');
  plate.setAttribute('width', total);
  plate.setAttribute('height', total);
  plate.setAttribute('fill', '#fff');
  const dark = document.createElementNS(NS, 'path');
  dark.setAttribute('d', qrPath(modules));
  dark.setAttribute('fill', '#000');
  svg.append(plate, dark);
  return svg;
}
