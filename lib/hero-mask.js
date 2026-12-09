const MASK_WIDTH = 1200;
const MASK_HEIGHT = 800;
const MASK_FONT = 'Arial Black, Arial, Helvetica, sans-serif';

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildLayouts(text) {
  const rawLines = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (rawLines.length > 1) return [rawLines];
  const words = (rawLines[0] || '').split(/\s+/).filter(Boolean);
  if (words.length < 2) return [rawLines.length ? rawLines : ['Poroto Petshop']];

  let bestSplit = 1;
  let bestDifference = Infinity;
  for (let index = 1; index < words.length; index += 1) {
    const first = words.slice(0, index).join(' ');
    const second = words.slice(index).join(' ');
    const difference = Math.abs(first.length - second.length);
    if (difference < bestDifference) {
      bestDifference = difference;
      bestSplit = index;
    }
  }

  return [
    [words.join(' ')],
    [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')],
  ];
}

function fitFont(lines) {
  const longest = Math.max(...lines.map((line) => line.length), 1);
  return Math.min(
    (MASK_WIDTH * 0.94) / (longest * 0.64),
    (MASK_HEIGHT * 0.38) / (lines.length * 1.02),
    320
  );
}

function resolveLayout(text, centerY = 0.45) {
  const layouts = buildLayouts(text);
  let selected = layouts[0];
  let fontSize = 24;

  for (const lines of layouts) {
    const candidate = fitFont(lines);
    if (candidate > fontSize) {
      selected = lines;
      fontSize = candidate;
    }
  }

  const lineHeight = fontSize * 1.02;
  const totalHeight = lineHeight * selected.length;
  const center = MASK_HEIGHT * centerY;
  const startY = center - totalHeight / 2 + lineHeight / 2;

  return { lines: selected, fontSize, lineHeight, startY };
}

function textNodes(layout, attributes) {
  return layout.lines
    .map(
      (line, index) =>
        `<text x="${MASK_WIDTH / 2}" y="${layout.startY + index * layout.lineHeight}" ` +
        `text-anchor="middle" dominant-baseline="middle" ` +
        `font-family="${MASK_FONT}" font-weight="900" font-size="${layout.fontSize}" ` +
        `${attributes}>${escapeXml(line)}</text>`
    )
    .join('');
}

export function buildInverseTextMask(text, { centerY = 0.45 } = {}) {
  const layout = resolveLayout(text, centerY);
  const nodes = textNodes(layout, 'fill="#000000"');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MASK_WIDTH} ${MASK_HEIGHT}" ` +
    `preserveAspectRatio="none">` +
    `<defs><mask id="text-hole" maskUnits="userSpaceOnUse" x="0" y="0" ` +
    `width="${MASK_WIDTH}" height="${MASK_HEIGHT}">` +
    `<rect width="${MASK_WIDTH}" height="${MASK_HEIGHT}" fill="#ffffff"/>` +
    `${nodes}</mask></defs>` +
    `<rect width="${MASK_WIDTH}" height="${MASK_HEIGHT}" fill="#ffffff" mask="url(#text-hole)"/>` +
    `</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildTextOutline(
  text,
  { centerY = 0.45, color = '#ffffff', width = 8 } = {}
) {
  const layout = resolveLayout(text, centerY);
  const strokeWidth = Math.max(Number(width) || 0, 0);
  const nodes = textNodes(
    layout,
    `fill="none" stroke="${escapeXml(color)}" stroke-width="${strokeWidth}" ` +
      'stroke-linejoin="round" stroke-linecap="round"'
  );

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MASK_WIDTH} ${MASK_HEIGHT}" ` +
    `preserveAspectRatio="none">${nodes}</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function inverseMaskStyle(maskUrl) {
  return {
    WebkitMaskImage: `url("${maskUrl}")`,
    maskImage: `url("${maskUrl}")`,
    WebkitMaskSize: '100% 100%',
    maskSize: '100% 100%',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  };
}
