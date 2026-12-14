/**
 * Parametric NCERT SVG Diagram Builders (12 Templates: Physics, Math, Chemistry, Biology, Social Science / GS)
 * Enforces AGENTS.md Section 5.1–5.4:
 * - Pure vector primitives, explicit viewBox, coordinates rounded to <= 2 decimals
 * - Strict layers: #layer-grid, #layer-geometry, #layer-annotations, #layer-labels-en, #layer-labels-hi
 * - Deterministic <defs> IDs scoped by diagramId
 * - Print-safe `exam-print` (300 DPI monochrome) and `textbook-color` palettes
 */

const r2 = (n) => Number(Number(n).toFixed(2));

export function getPalette(colorMode = 'exam-print') {
  if (colorMode === 'textbook-color') {
    return {
      bg: '#ffffff',
      grid: '#e2e8f0',
      primary: '#0f172a',
      accent: '#1d4ed8',
      secondary: '#b91c1c',
      green: '#15803d',
      amber: '#b45309',
      purple: '#6d28d9',
      muted: '#475569',
      fillLight: '#eff6ff',
      fillGreen: '#dcfce7',
      fillWarm: '#fef3c7',
      fillPurple: '#f3e8ff',
      fillRose: '#ffe4e6',
      halo: '#ffffff'
    };
  }
  return {
    bg: '#ffffff',
    grid: '#e5e7eb',
    primary: '#111827',
    accent: '#111827',
    secondary: '#374151',
    green: '#374151',
    amber: '#4b5563',
    purple: '#374151',
    muted: '#4b5563',
    fillLight: '#f3f4f6',
    fillGreen: '#e5e7eb',
    fillWarm: '#f3f4f6',
    fillPurple: '#e5e7eb',
    fillRose: '#f3f4f6',
    halo: '#ffffff'
  };
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function labelNode(x, y, text, opts = {}) {
  const {
    anchor = 'middle',
    size = 11.5,
    weight = '600',
    fill = '#111827',
    font = 'Inter, Noto Sans Devanagari, sans-serif',
    halo = true
  } = opts;
  const haloStyle = halo ? 'paint-order:stroke;stroke:#ffffff;stroke-width:3px;stroke-linejoin:round;' : '';
  return `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}" font-family="${font}" style="${haloStyle}">${escapeXml(text)}</text>`;
}

function bilingualLabelLayers(labels, langMode = 'bilingual', palette) {
  const enItems = [];
  const hiItems = [];
  for (const item of labels) {
    const anchor = item.anchor || 'middle';
    const size = item.size || 11.5;
    const fill = item.fill || palette.primary;
    if (langMode === 'bilingual') {
      enItems.push(labelNode(item.x, item.y, item.en, { anchor, size, fill }));
      hiItems.push(labelNode(item.x, item.y + (item.hiDy ?? 14), item.hi, { anchor, size: Math.max(10.5, size - 0.5), fill: palette.muted, weight: '500' }));
    } else if (langMode === 'en') {
      enItems.push(labelNode(item.x, item.y, item.en, { anchor, size, fill }));
    } else {
      hiItems.push(labelNode(item.x, item.y, item.hi, { anchor, size, fill }));
    }
  }
  const enStyle = langMode === 'hi' ? ' style="display:none"' : '';
  const hiStyle = langMode === 'en' ? ' style="display:none"' : '';
  return {
    enLayer: `<g id="layer-labels-en"${enStyle}>${enItems.join('')}</g>`,
    hiLayer: `<g id="layer-labels-hi"${hiStyle}>${hiItems.join('')}</g>`
  };
}

function wrapSvg({ diagramId, width, height, title, defs = '', grid = '', geometry = '', annotations = '', labels = [], langMode = 'bilingual', colorMode = 'exam-print' }) {
  const palette = getPalette(colorMode);
  const { enLayer, hiLayer } = bilingualLabelLayers(labels, langMode, palette);
  const arrowId = `arrow-${diagramId}`;
  const arrowRedId = `arrow-sec-${diagramId}`;
  const hatchId = `hatch-${diagramId}`;

  const defaultDefs = `
    <marker id="${arrowId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${palette.primary}" />
    </marker>
    <marker id="${arrowRedId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="${palette.secondary}" />
    </marker>
    <pattern id="${hatchId}" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${palette.muted}" stroke-width="1" opacity="0.45" />
    </pattern>
    ${defs}
  `.trim();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(width)} ${r2(height)}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <defs>${defaultDefs}</defs>
  <rect x="0" y="0" width="${r2(width)}" height="${r2(height)}" fill="${palette.bg}" />
  <g id="layer-grid">${grid}</g>
  <g id="layer-geometry" stroke-linecap="round" stroke-linejoin="round">${geometry}</g>
  <g id="layer-annotations" stroke-linecap="round" stroke-linejoin="round">${annotations}</g>
  ${enLayer}
  ${hiLayer}
</svg>`;
}

export const SVG_TEMPLATES = [
  {
    id: 'ohms-law-circuit',
    subject: 'Physics',
    name: { en: "Ohm's Law Circuit", hi: 'ओम के नियम का परिपथ' },
    defaultParams: { voltage: 12, resistance: 6 },
    paramSchema: [
      { key: 'voltage', label: 'Battery Voltage (V)', min: 3, max: 36, step: 3 },
      { key: 'resistance', label: 'Resistance (Ω)', min: 2, max: 20, step: 2 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'ohms-law';
      const pal = getPalette(opts.colorMode);
      const current = r2(p.voltage / p.resistance);

      const resistor = 'M 150 72 L 160 60 L 172 84 L 184 60 L 196 84 L 208 60 L 220 84 L 232 60 L 242 72 L 250 72';
      const geometry = `
        <path d="M 76 184 L 76 72 L 150 72" fill="none" stroke="${pal.primary}" stroke-width="1.8" />
        <path d="${resistor}" fill="none" stroke="${pal.accent}" stroke-width="2" />
        <path d="M 250 72 L 352 72 L 352 184 L 245 184" fill="none" stroke="${pal.primary}" stroke-width="1.8" />
        <path d="M 205 184 L 76 184" fill="none" stroke="${pal.primary}" stroke-width="1.8" />
        <path d="M 130 72 L 130 28 L 182 28" fill="none" stroke="${pal.secondary}" stroke-width="1.4" />
        <path d="M 218 28 L 270 28 L 270 72" fill="none" stroke="${pal.secondary}" stroke-width="1.4" />
        <circle cx="200" cy="28" r="16" fill="${pal.fillLight}" stroke="${pal.secondary}" stroke-width="1.6" />
        <circle cx="130" cy="72" r="3" fill="${pal.primary}" />
        <circle cx="270" cy="72" r="3" fill="${pal.primary}" />
        <circle cx="352" cy="128" r="16" fill="${pal.fillLight}" stroke="${pal.accent}" stroke-width="1.6" />
        <line x1="205" y1="168" x2="205" y2="200" stroke="${pal.primary}" stroke-width="2" />
        <line x1="215" y1="176" x2="215" y2="192" stroke="${pal.primary}" stroke-width="3.2" />
        <line x1="227" y1="168" x2="227" y2="200" stroke="${pal.primary}" stroke-width="2" />
        <line x1="237" y1="176" x2="237" y2="192" stroke="${pal.primary}" stroke-width="3.2" />
        <circle cx="76" cy="128" r="13" fill="${pal.bg}" stroke="${pal.primary}" stroke-width="1.5" />
        <circle cx="76" cy="128" r="3" fill="${pal.primary}" />
      `;
      const annotations = `
        <line x1="94" y1="72" x2="114" y2="72" stroke="${pal.secondary}" stroke-width="1.6" marker-end="url(#arrow-sec-${id})" />
        <text x="200" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="${pal.secondary}">V</text>
        <text x="352" y="132" text-anchor="middle" font-size="13" font-weight="700" fill="${pal.accent}">A</text>
        <text x="197" y="164" font-size="11" font-weight="700" fill="${pal.primary}">+</text>
        <text x="242" y="164" font-size="12" font-weight="700" fill="${pal.primary}">−</text>
      `;
      // Fixed bottom spacing: clean 14px line spacing with ample bottom margin inside height=265
      const labels = [
        { x: 200, y: 104, en: `Resistor R = ${p.resistance} Ω`, hi: `प्रतिरोधक R = ${p.resistance} Ω`, hiDy: 15 },
        { x: 221, y: 222, en: `Battery V = ${p.voltage} V (I = ${current} A)`, hi: `बैटरी V = ${p.voltage} V (I = ${current} A)`, hiDy: 15 },
        { x: 36, y: 126, en: 'Key (K)', hi: 'कुंजी (K)', anchor: 'middle', hiDy: 14 },
        { x: 312, y: 54, en: 'Current (I)', hi: 'धारा (I)', hiDy: 14 }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 265, title: "Ohm's Law Circuit Diagram", geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'concave-mirror-ray',
    subject: 'Physics',
    name: { en: 'Concave Mirror Ray Diagram', hi: 'अवतल दर्पण किरण आरेख' },
    defaultParams: { objectX: 110, focalLength: 75 },
    paramSchema: [
      { key: 'objectX', label: 'Object X Position (px)', min: 65, max: 210, step: 5 },
      { key: 'focalLength', label: 'Focal Length f (px)', min: 55, max: 95, step: 5 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'concave-mirror';
      const pal = getPalette(opts.colorMode);
      const poleX = 330;
      const axisY = 140;
      const fX = poleX - p.focalLength;
      const cX = poleX - 2 * p.focalLength;
      const objX = p.objectX;
      const objH = 52;
      const objTopY = axisY - objH;

      const uDist = poleX - objX;
      const fDist = p.focalLength;
      let imgX = 200;
      let imgTopY = axisY + 40;
      let isVirtual = false;
      if (Math.abs(uDist - fDist) > 6) {
        const vDist = (uDist * fDist) / (uDist - fDist);
        imgX = poleX - vDist;
        const mag = -vDist / uDist;
        imgTopY = axisY - objH * mag;
        isVirtual = vDist < 0;
      }
      const clampedImgX = Math.max(45, Math.min(395, imgX));
      const clampedImgY = Math.max(35, Math.min(230, imgTopY));

      const geometry = `
        <line x1="25" y1="${axisY}" x2="405" y2="${axisY}" stroke="${pal.muted}" stroke-width="1.2" stroke-dasharray="5 3" />
        <path d="M ${poleX - 16} 52 Q ${poleX + 16} ${axisY} ${poleX - 16} 228" fill="none" stroke="${pal.primary}" stroke-width="2.4" />
        <path d="M ${poleX - 12} 62 l 8 -5 M ${poleX - 6} 84 l 8 -5 M ${poleX - 2} 108 l 8 -5 M ${poleX} 134 l 8 -5 M ${poleX - 2} 162 l 8 -5 M ${poleX - 6} 188 l 8 -5 M ${poleX - 12} 214 l 8 -5" stroke="${pal.muted}" stroke-width="1.1" />
        <line x1="${objX}" y1="${axisY}" x2="${objX}" y2="${objTopY}" stroke="${pal.accent}" stroke-width="2.2" marker-end="url(#arrow-${id})" />
        <line x1="${objX}" y1="${objTopY}" x2="${poleX - 4}" y2="${objTopY}" stroke="${pal.secondary}" stroke-width="1.4" marker-end="url(#arrow-sec-${id})" />
        <line x1="${poleX - 4}" y1="${objTopY}" x2="${isVirtual ? fX - 35 : clampedImgX}" y2="${isVirtual ? axisY + 25 : clampedImgY}" stroke="${pal.secondary}" stroke-width="1.4" />
        <line x1="${objX}" y1="${objTopY}" x2="${poleX}" y2="${axisY}" stroke="${pal.green}" stroke-width="1.3" />
        <line x1="${poleX}" y1="${axisY}" x2="${isVirtual ? poleX - 80 : clampedImgX}" y2="${isVirtual ? axisY + 45 : clampedImgY}" stroke="${pal.green}" stroke-width="1.3" />
        ${isVirtual ? `
          <line x1="${poleX - 4}" y1="${objTopY}" x2="${clampedImgX}" y2="${clampedImgY}" stroke="${pal.secondary}" stroke-width="1.1" stroke-dasharray="4 3" />
          <line x1="${poleX}" y1="${axisY}" x2="${clampedImgX}" y2="${clampedImgY}" stroke="${pal.green}" stroke-width="1.1" stroke-dasharray="4 3" />
        ` : ''}
        <line x1="${clampedImgX}" y1="${axisY}" x2="${clampedImgX}" y2="${clampedImgY}" stroke="${pal.primary}" stroke-width="2" ${isVirtual ? 'stroke-dasharray="4 2"' : ''} marker-end="url(#arrow-${id})" />
      `;
      const annotations = `
        <circle cx="${poleX}" cy="${axisY}" r="3" fill="${pal.primary}" />
        <circle cx="${fX}" cy="${axisY}" r="3" fill="${pal.primary}" />
        <circle cx="${cX}" cy="${axisY}" r="3" fill="${pal.primary}" />
      `;
      const labels = [
        { x: objX, y: objTopY - 18, en: 'Object (AB)', hi: 'वस्तु (AB)' },
        { x: fX, y: axisY + 18, en: 'F', hi: 'फोकस (F)' },
        { x: cX, y: axisY + 18, en: 'C', hi: 'वक्रता केंद्र (C)' },
        { x: poleX + 18, y: axisY + 18, en: 'P', hi: 'ध्रुव (P)' },
        { x: clampedImgX, y: clampedImgY + (clampedImgY > axisY ? 16 : -18), en: isVirtual ? "Virtual Image (A'B')" : "Real Image (A'B')", hi: isVirtual ? 'आभासी प्रतिबिंब' : 'वास्तविक प्रतिबिंब' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 265, title: 'Concave Mirror Ray Diagram', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'inclined-plane-fbd',
    subject: 'Physics',
    name: { en: 'Inclined Plane Free-Body Diagram', hi: 'आनत तल मुक्त पिंड आरेख' },
    defaultParams: { angleDeg: 30 },
    paramSchema: [{ key: 'angleDeg', label: 'Incline Angle θ (deg)', min: 18, max: 45, step: 3 }],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'inclined-fbd';
      const pal = getPalette(opts.colorMode);
      const rad = (p.angleDeg * Math.PI) / 180;
      const baseX = 70;
      const baseY = 215;
      const len = 260;
      const topX = baseX + len * Math.cos(rad);
      const topY = baseY - len * Math.sin(rad);

      const d = len * 0.52;
      const bx = baseX + d * Math.cos(rad);
      const by = baseY - d * Math.sin(rad);
      const nx = -Math.sin(rad);
      const ny = -Math.cos(rad);
      const cx = bx + nx * 18;
      const cy = by + ny * 18;

      const geometry = `
        <polygon points="${baseX},${baseY} ${r2(topX)},${baseY} ${r2(topX)},${r2(topY)}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="1.8" />
        <g transform="translate(${r2(cx)}, ${r2(cy)}) rotate(${-p.angleDeg})">
          <rect x="-24" y="-16" width="48" height="32" fill="${pal.fillWarm}" stroke="${pal.primary}" stroke-width="1.8" />
        </g>
        <line x1="${r2(cx)}" y1="${r2(cy)}" x2="${r2(cx + nx * 62)}" y2="${r2(cy + ny * 62)}" stroke="${pal.accent}" stroke-width="2" marker-end="url(#arrow-${id})" />
        <line x1="${r2(cx)}" y1="${r2(cy)}" x2="${r2(cx)}" y2="${r2(cy + 75)}" stroke="${pal.secondary}" stroke-width="2" marker-end="url(#arrow-sec-${id})" />
        <line x1="${r2(cx)}" y1="${r2(cy)}" x2="${r2(cx + Math.cos(rad) * 58)}" y2="${r2(cy - Math.sin(rad) * 58)}" stroke="${pal.green}" stroke-width="1.8" marker-end="url(#arrow-${id})" />
        <line x1="${r2(cx)}" y1="${r2(cy)}" x2="${r2(cx - Math.cos(rad) * 58)}" y2="${r2(cy + Math.sin(rad) * 58)}" stroke="${pal.muted}" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#arrow-${id})" />
      `;
      const annotations = `
        <path d="M ${baseX + 36} ${baseY} A 36 36 0 0 0 ${r2(baseX + 36 * Math.cos(rad))} ${r2(baseY - 36 * Math.sin(rad))}" fill="none" stroke="${pal.primary}" stroke-width="1.3" />
        <text x="${baseX + 47}" y="${baseY - 7}" font-size="11.5" font-weight="700" fill="${pal.primary}">θ = ${p.angleDeg}°</text>
      `;
      const labels = [
        { x: cx + nx * 74, y: cy + ny * 74, en: 'Normal (N)', hi: 'अभिलंब बल (N)' },
        { x: cx + 22, y: cy + 84, en: 'Weight (mg)', hi: 'भार (mg)', anchor: 'start' },
        { x: cx + Math.cos(rad) * 68, y: cy - Math.sin(rad) * 68 - 6, en: 'Friction (f)', hi: 'घर्षण (f)' },
        { x: cx - Math.cos(rad) * 72, y: cy + Math.sin(rad) * 72 + 12, en: 'mg sin θ', hi: 'mg sin θ' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 265, title: 'Inclined Plane Free-Body Diagram', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'prism-refraction',
    subject: 'Physics',
    name: { en: 'Glass Prism Refraction', hi: 'काँच के प्रिज्म द्वारा अपवर्तन' },
    defaultParams: { prismAngle: 60 },
    paramSchema: [{ key: 'prismAngle', label: 'Prism Angle A (deg)', min: 45, max: 70, step: 5 }],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'prism-refraction';
      const pal = getPalette(opts.colorMode);
      const halfBase = r2(78 * Math.tan(((p.prismAngle / 2) * Math.PI) / 180));
      const ax = 210, ay = 46;
      const bx = 210 - halfBase, by = 200;
      const cx = 210 + halfBase, cy = 200;
      const p1x = (ax + bx) / 2 + 4, p1y = (ay + by) / 2;
      const p2x = (ax + cx) / 2 - 4, p2y = (ay + cy) / 2;

      const geometry = `
        <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="2" />
        <line x1="72" y1="158" x2="${r2(p1x)}" y2="${r2(p1y)}" stroke="${pal.accent}" stroke-width="1.8" marker-end="url(#arrow-${id})" />
        <line x1="${r2(p1x)}" y1="${r2(p1y)}" x2="${r2(p2x)}" y2="${r2(p2y)}" stroke="${pal.secondary}" stroke-width="1.8" />
        <line x1="${r2(p2x)}" y1="${r2(p2y)}" x2="348" y2="162" stroke="${pal.accent}" stroke-width="1.8" marker-end="url(#arrow-${id})" />
        <line x1="${r2(p1x)}" y1="${r2(p1y)}" x2="255" y2="92" stroke="${pal.muted}" stroke-width="1.1" stroke-dasharray="4 3" />
        <line x1="${r2(p2x)}" y1="${r2(p2y)}" x2="168" y2="92" stroke="${pal.muted}" stroke-width="1.1" stroke-dasharray="4 3" />
      `;
      const annotations = `
        <text x="${ax}" y="${ay - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="${pal.primary}">A (${p.prismAngle}°)</text>
        <text x="${bx - 12}" y="${by + 6}" font-size="12" font-weight="700" fill="${pal.primary}">B</text>
        <text x="${cx + 8}" y="${cy + 6}" font-size="12" font-weight="700" fill="${pal.primary}">C</text>
      `;
      const labels = [
        { x: 76, y: 176, en: 'Incident Ray', hi: 'आपतित किरण' },
        { x: 344, y: 180, en: 'Emergent Ray', hi: 'निर्गत किरण' },
        { x: 210, y: 80, en: 'Deviation (δ)', hi: 'विचलन कोण (δ)' },
        { x: 210, y: 224, en: 'Glass Prism', hi: 'काँच का प्रिज्म' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: 'Refraction through a Glass Prism', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'right-triangle-trig',
    subject: 'Mathematics',
    name: { en: 'Right Triangle & Trigonometry', hi: 'समकोण त्रिभुज एवं त्रिकोणमिति' },
    defaultParams: { base: 8, height: 6 },
    paramSchema: [
      { key: 'base', label: 'Base BC (cm)', min: 3, max: 15, step: 1 },
      { key: 'height', label: 'Height AB (cm)', min: 3, max: 12, step: 1 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'right-triangle';
      const pal = getPalette(opts.colorMode);
      const hyp = r2(Math.hypot(p.base, p.height));
      const scale = Math.min(200 / p.base, 130 / p.height);
      const w = r2(p.base * scale);
      const h = r2(p.height * scale);
      const bx = 110;
      const by = 205;
      const ax = bx;
      const ay = r2(by - h);
      const cx = r2(bx + w);
      const cy = by;

      const geometry = `
        <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="2" />
        <path d="M ${bx} ${by - 14} L ${bx + 14} ${by - 14} L ${bx + 14} ${by}" fill="none" stroke="${pal.accent}" stroke-width="1.5" />
        <path d="M ${cx - 26} ${cy} A 26 26 0 0 1 ${r2(cx - 26 * (w / Math.hypot(w, h)))} ${r2(cy - 26 * (h / Math.hypot(w, h)))}" fill="none" stroke="${pal.secondary}" stroke-width="1.5" />
      `;
      const annotations = `
        <text x="${ax - 12}" y="${ay - 4}" font-size="13" font-weight="700" fill="${pal.primary}">A</text>
        <text x="${bx - 14}" y="${by + 12}" font-size="13" font-weight="700" fill="${pal.primary}">B</text>
        <text x="${cx + 10}" y="${cy + 12}" font-size="13" font-weight="700" fill="${pal.primary}">C</text>
        <text x="${cx - 38}" y="${cy - 8}" font-size="12" font-weight="700" fill="${pal.secondary}">θ</text>
      `;
      const labels = [
        { x: bx - 46, y: (ay + by) / 2, en: `p = ${p.height} cm`, hi: `लंब = ${p.height} cm` },
        { x: (bx + cx) / 2, y: by + 24, en: `b = ${p.base} cm`, hi: `आधार = ${p.base} cm` },
        { x: (ax + cx) / 2 + 34, y: (ay + cy) / 2 - 10, en: `h = ${hyp} cm`, hi: `कर्ण = ${hyp} cm` }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: 'Right Angled Triangle ABC', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'circle-tangent-chord',
    subject: 'Mathematics',
    name: { en: 'Circle Tangents from External Point', hi: 'बाह्य बिंदु से वृत्त पर स्पर्श रेखाएँ' },
    defaultParams: { radius: 62 },
    paramSchema: [{ key: 'radius', label: 'Radius r (px)', min: 45, max: 75, step: 5 }],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'circle-tangent';
      const pal = getPalette(opts.colorMode);
      const ox = 145, oy = 128;
      const px = 345, py = 128;
      const d = px - ox;
      const r = p.radius;
      const cosT = r / d;
      const sinT = Math.sqrt(1 - cosT * cosT);
      const ax = r2(ox + r * cosT);
      const ay = r2(oy - r * sinT);
      const bx = ax;
      const by = r2(oy + r * sinT);

      const geometry = `
        <circle cx="${ox}" cy="${oy}" r="${r}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="2" />
        <line x1="${px}" y1="${py}" x2="${ax}" y2="${ay}" stroke="${pal.accent}" stroke-width="1.8" />
        <line x1="${px}" y1="${py}" x2="${bx}" y2="${by}" stroke="${pal.accent}" stroke-width="1.8" />
        <line x1="${ox}" y1="${oy}" x2="${ax}" y2="${ay}" stroke="${pal.secondary}" stroke-width="1.5" />
        <line x1="${ox}" y1="${oy}" x2="${bx}" y2="${by}" stroke="${pal.secondary}" stroke-width="1.5" />
        <line x1="${ox}" y1="${oy}" x2="${px}" y2="${py}" stroke="${pal.muted}" stroke-width="1.2" stroke-dasharray="4 3" />
      `;
      const annotations = `
        <circle cx="${ox}" cy="${oy}" r="3" fill="${pal.primary}" />
        <circle cx="${ax}" cy="${ay}" r="3" fill="${pal.primary}" />
        <circle cx="${bx}" cy="${by}" r="3" fill="${pal.primary}" />
        <circle cx="${px}" cy="${py}" r="3" fill="${pal.primary}" />
        <text x="${ox - 14}" y="${oy + 4}" font-size="12" font-weight="700" fill="${pal.primary}">O</text>
        <text x="${ax - 4}" y="${ay - 10}" font-size="12" font-weight="700" fill="${pal.primary}">A (90°)</text>
        <text x="${bx - 4}" y="${by + 18}" font-size="12" font-weight="700" fill="${pal.primary}">B (90°)</text>
        <text x="${px + 10}" y="${py + 4}" font-size="12" font-weight="700" fill="${pal.primary}">P</text>
      `;
      const labels = [
        { x: (ax + px) / 2 + 6, y: (ay + py) / 2 - 18, en: 'Tangent PA', hi: 'स्पर्श रेखा PA' },
        { x: ox + 30, y: oy - 18, en: 'Radius r', hi: 'त्रिज्या r' },
        { x: 210, y: 230, en: 'Theorem: PA = PB', hi: 'प्रमेय: PA = PB' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: 'Tangents to a Circle from External Point P', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'cartesian-parabola',
    subject: 'Mathematics',
    name: { en: 'Cartesian Graph (Parabola)', hi: 'कार्तीय तल ग्राफ (परवलय)' },
    defaultParams: { a: 1, shiftX: 1, shiftY: -2 },
    paramSchema: [
      { key: 'a', label: 'Coefficient a', min: -2, max: 2, step: 0.5 },
      { key: 'shiftX', label: 'Vertex h', min: -3, max: 3, step: 1 },
      { key: 'shiftY', label: 'Vertex k', min: -3, max: 3, step: 1 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const aVal = p.a === 0 ? 0.5 : p.a;
      const id = opts.diagramId || 'cartesian-parabola';
      const pal = getPalette(opts.colorMode);
      const ox = 210, oy = 135, unit = 22;

      let grid = '';
      for (let gx = -6; gx <= 6; gx++) {
        const x = ox + gx * unit;
        grid += `<line x1="${x}" y1="20" x2="${x}" y2="235" stroke="${pal.grid}" stroke-width="0.9" />`;
      }
      for (let gy = -4; gy <= 4; gy++) {
        const y = oy - gy * unit;
        grid += `<line x1="65" y1="${y}" x2="355" y2="${y}" stroke="${pal.grid}" stroke-width="0.9" />`;
      }

      const pts = [];
      for (let x = -5.5; x <= 5.5; x += 0.2) {
        const y = aVal * (x - p.shiftX) ** 2 + p.shiftY;
        const sx = ox + x * unit;
        const sy = oy - y * unit;
        if (sy >= 22 && sy <= 232) {
          pts.push(`${r2(sx)},${r2(sy)}`);
        }
      }
      const vx = r2(ox + p.shiftX * unit);
      const vy = r2(oy - p.shiftY * unit);

      const geometry = `
        <line x1="60" y1="${oy}" x2="365" y2="${oy}" stroke="${pal.primary}" stroke-width="1.6" marker-end="url(#arrow-${id})" />
        <line x1="${ox}" y1="240" x2="${ox}" y2="18" stroke="${pal.primary}" stroke-width="1.6" marker-end="url(#arrow-${id})" />
        <polyline points="${pts.join(' ')}" fill="none" stroke="${pal.accent}" stroke-width="2.2" />
      `;
      const annotations = `
        <circle cx="${vx}" cy="${vy}" r="3.5" fill="${pal.secondary}" />
        <text x="368" y="${oy + 4}" font-size="11.5" font-weight="700" fill="${pal.primary}">X</text>
        <text x="${ox + 8}" y="22" font-size="11.5" font-weight="700" fill="${pal.primary}">Y</text>
        <text x="${ox - 12}" y="${oy + 14}" font-size="11" font-weight="700" fill="${pal.primary}">O</text>
      `;
      const labels = [
        { x: vx + 48, y: Math.min(220, Math.max(40, vy + 8)), en: `Vertex (${p.shiftX}, ${p.shiftY})`, hi: `शीर्ष (${p.shiftX}, ${p.shiftY})` },
        { x: 118, y: 34, en: `y = ${aVal}(x − ${p.shiftX})² + (${p.shiftY})`, hi: `परवलय समीकरण` }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: 'Cartesian Coordinate Parabola Graph', grid, geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'cylinder-3d',
    subject: 'Mathematics',
    name: { en: 'Right Circular Cylinder (3D)', hi: 'लंब वृत्तीय बेलन (3D)' },
    defaultParams: { radius: 7, height: 14 },
    paramSchema: [
      { key: 'radius', label: 'Radius r (cm)', min: 3, max: 14, step: 1 },
      { key: 'height', label: 'Height h (cm)', min: 6, max: 24, step: 2 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'cylinder-3d';
      const pal = getPalette(opts.colorMode);
      const cx = 200;
      const rx = 58;
      const ry = 18;
      const topY = 62;
      const botY = 192;

      const geometry = `
        <rect x="${cx - rx}" y="${topY}" width="${rx * 2}" height="${botY - topY}" fill="${pal.fillLight}" stroke="none" />
        <ellipse cx="${cx}" cy="${topY}" rx="${rx}" ry="${ry}" fill="${pal.bg}" stroke="${pal.primary}" stroke-width="1.8" />
        <line x1="${cx - rx}" y1="${topY}" x2="${cx - rx}" y2="${botY}" stroke="${pal.primary}" stroke-width="1.8" />
        <line x1="${cx + rx}" y1="${topY}" x2="${cx + rx}" y2="${botY}" stroke="${pal.primary}" stroke-width="1.8" />
        <path d="M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="1.8" />
        <path d="M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 1 ${cx + rx} ${botY}" fill="none" stroke="${pal.muted}" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="${cx}" y1="${topY}" x2="${cx + rx}" y2="${topY}" stroke="${pal.secondary}" stroke-width="1.5" />
        <line x1="${cx}" y1="${topY}" x2="${cx}" y2="${botY}" stroke="${pal.muted}" stroke-width="1.1" stroke-dasharray="4 3" />
        <line x1="${cx + rx + 22}" y1="${topY}" x2="${cx + rx + 22}" y2="${botY}" stroke="${pal.accent}" stroke-width="1.3" marker-start="url(#arrow-${id})" marker-end="url(#arrow-${id})" />
      `;
      const annotations = `<circle cx="${cx}" cy="${topY}" r="2.8" fill="${pal.primary}" />`;
      const labels = [
        { x: cx + rx / 2, y: topY - 14, en: `r = ${p.radius} cm`, hi: `त्रिज्या r = ${p.radius} cm` },
        { x: cx + rx + 68, y: (topY + botY) / 2, en: `h = ${p.height} cm`, hi: `ऊँचाई h = ${p.height} cm` },
        { x: cx, y: 228, en: 'Volume = πr²h', hi: 'आयतन = πr²h' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: '3D Right Circular Cylinder', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'benzene-ring',
    subject: 'Chemistry',
    name: { en: 'Benzene Ring Structure (C₆H₆)', hi: 'बेंजीन वलय संरचना (C₆H₆)' },
    defaultParams: { showCircle: 1 },
    paramSchema: [{ key: 'showCircle', label: 'Delocalized Ring (1=Yes, 0=Kekulé)', min: 0, max: 1, step: 1 }],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'benzene-ring';
      const pal = getPalette(opts.colorMode);
      const cx = 210, cy = 122, r = 56;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = ((i * 60 - 90) * Math.PI) / 180;
        pts.push([r2(cx + r * Math.cos(ang)), r2(cy + r * Math.sin(ang))]);
      }
      const hex = pts.map((pt) => pt.join(',')).join(' ');
      const inner = p.showCircle
        ? `<circle cx="${cx}" cy="${cy}" r="${r2(r * 0.62)}" fill="none" stroke="${pal.accent}" stroke-width="1.8" stroke-dasharray="5 3" />`
        : `
          <line x1="${r2(cx + 8)}" y1="${r2(cy - 44)}" x2="${r2(cx + 40)}" y2="${r2(cy - 24)}" stroke="${pal.accent}" stroke-width="1.8" />
          <line x1="${r2(cx + 40)}" y1="${r2(cy + 24)}" x2="${r2(cx + 8)}" y2="${r2(cy + 44)}" stroke="${pal.accent}" stroke-width="1.8" />
          <line x1="${r2(cx - 40)}" y1="${r2(cy + 20)}" x2="${r2(cx - 40)}" y2="${r2(cy - 20)}" stroke="${pal.accent}" stroke-width="1.8" />
        `;
      let chBonds = '';
      for (let i = 0; i < 6; i++) {
        const ang = ((i * 60 - 90) * Math.PI) / 180;
        const x1 = r2(cx + r * Math.cos(ang));
        const y1 = r2(cy + r * Math.sin(ang));
        const x2 = r2(cx + (r + 22) * Math.cos(ang));
        const y2 = r2(cy + (r + 22) * Math.sin(ang));
        const tx = r2(cx + (r + 33) * Math.cos(ang));
        const ty = r2(cy + (r + 33) * Math.sin(ang) + 4);
        chBonds += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${pal.muted}" stroke-width="1.3" />`;
        chBonds += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${pal.primary}">H</text>`;
      }

      const geometry = `
        <polygon points="${hex}" fill="${pal.fillLight}" stroke="${pal.primary}" stroke-width="2" />
        ${inner}
        ${chBonds}
      `;
      const labels = [
        { x: 210, y: 226, en: 'Benzene (C₆H₆) — Bond Angle 120°', hi: 'बेंजीन (C₆H₆) — आबंध कोण 120°' }
      ];
      return wrapSvg({ diagramId: id, width: 420, height: 260, title: 'Benzene Molecular Structure C6H6', geometry, labels, ...opts });
    }
  },
  {
    id: 'stomata-biology',
    subject: 'Biology',
    name: { en: 'Open Stomatal Pore (Leaf)', hi: 'खुला रंध्र छिद्र (पत्ती)' },
    defaultParams: { poreWidth: 16 },
    paramSchema: [{ key: 'poreWidth', label: 'Stomatal Pore Opening (px)', min: 6, max: 24, step: 2 }],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'stomata-bio';
      const pal = getPalette(opts.colorMode);
      // Shifted center down slightly so top-center title badge sits cleanly above the diagram with zero overlap
      const cx = 220, cy = 148;
      const pw = p.poreWidth;

      const geometry = `
        <rect x="122" y="10" width="196" height="22" rx="11" fill="${pal.fillLight}" stroke="${pal.muted}" stroke-width="1" />
        <ellipse cx="${cx}" cy="${cy}" rx="84" ry="70" fill="${pal.fillLight}" stroke="${pal.muted}" stroke-width="1.3" stroke-dasharray="3 2" />
        <path d="M ${cx - pw / 2} ${cy - 42} C ${cx - 54} ${cy - 40}, ${cx - 54} ${cy + 40}, ${cx - pw / 2} ${cy + 42} C ${cx - pw / 2 - 10} ${cy + 15}, ${cx - pw / 2 - 10} ${cy - 15}, ${cx - pw / 2} ${cy - 42} Z" fill="${pal.fillGreen}" stroke="${pal.primary}" stroke-width="1.9" />
        <path d="M ${cx + pw / 2} ${cy - 42} C ${cx + 54} ${cy - 40}, ${cx + 54} ${cy + 40}, ${cx + pw / 2} ${cy + 42} C ${cx + pw / 2 + 10} ${cy + 15}, ${cx + pw / 2 + 10} ${cy - 15}, ${cx + pw / 2} ${cy - 42} Z" fill="${pal.fillGreen}" stroke="${pal.primary}" stroke-width="1.9" />
        <circle cx="${cx - 32}" cy="${cy - 16}" r="4.5" fill="${pal.green}" />
        <circle cx="${cx - 36}" cy="${cy + 6}" r="4.5" fill="${pal.green}" />
        <circle cx="${cx - 28}" cy="${cy + 26}" r="4.5" fill="${pal.green}" />
        <circle cx="${cx + 32}" cy="${cy - 16}" r="4.5" fill="${pal.green}" />
        <circle cx="${cx + 36}" cy="${cy + 16}" r="4.5" fill="${pal.green}" />
        <ellipse cx="${cx + 31}" cy="${cy - 1}" rx="6.5" ry="9" fill="${pal.fillWarm}" stroke="${pal.primary}" stroke-width="1.2" />
      `;
      // Clean non-crossing leader lines with generous clearance from Epidermal Cell label
      const annotations = `
        <text x="220" y="25" text-anchor="middle" font-size="10.5" font-weight="700" fill="${pal.primary}">Open Stomatal Pore Diagram</text>

        <line x1="118" y1="104" x2="${cx - 36}" y2="104" stroke="${pal.primary}" stroke-width="1.1" />
        <circle cx="${cx - 36}" cy="104" r="2.3" fill="${pal.primary}" />

        <line x1="118" y1="154" x2="${cx - 36}" y2="154" stroke="${pal.primary}" stroke-width="1.1" />
        <circle cx="${cx - 36}" cy="154" r="2.3" fill="${pal.primary}" />

        <line x1="118" y1="204" x2="${cx - 54}" y2="204" stroke="${pal.primary}" stroke-width="1.1" />
        <circle cx="${cx - 54}" cy="204" r="2.3" fill="${pal.primary}" />

        <line x1="${cx}" y1="146" x2="322" y2="104" stroke="${pal.primary}" stroke-width="1.1" />
        <circle cx="${cx}" cy="146" r="2.3" fill="${pal.primary}" />

        <line x1="${cx + 32}" y1="147" x2="322" y2="154" stroke="${pal.primary}" stroke-width="1.1" />
        <circle cx="${cx + 32}" cy="147" r="2.3" fill="${pal.primary}" />
      `;
      const labels = [
        { x: 112, y: 102, en: 'Guard Cell', hi: 'द्वार कोशिका', anchor: 'end' },
        { x: 112, y: 152, en: 'Chloroplast', hi: 'क्लोरोप्लास्ट', anchor: 'end' },
        { x: 112, y: 202, en: 'Epidermal Cell', hi: 'बाह्यत्वचा कोशिका', anchor: 'end' },
        { x: 328, y: 102, en: 'Stomatal Pore', hi: 'रंध्र छिद्र', anchor: 'start' },
        { x: 328, y: 152, en: 'Nucleus', hi: 'केंद्रक', anchor: 'start' }
      ];
      return wrapSvg({ diagramId: id, width: 440, height: 270, title: 'Open Stomatal Pore Diagram', geometry, annotations, labels, ...opts });
    }
  },
  // === NEW SOCIAL SCIENCE & GENERAL STUDIES PARAMETRIC SVGs ===
  {
    id: 'chronological-timeline',
    subject: 'Social Science',
    name: { en: 'Chronological Timeline', hi: 'कालानुक्रमिक समय-रेखा' },
    defaultParams: { nodeCount: 5, spanPreset: 1 },
    paramSchema: [
      { key: 'nodeCount', label: 'Milestone Nodes (4–5)', min: 4, max: 5, step: 1 },
      { key: 'spanPreset', label: 'History Preset (1=Indian History, 2=Freedom Struggle)', min: 1, max: 2, step: 1 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'timeline-sst';
      const pal = getPalette(opts.colorMode);
      const count = Math.max(4, Math.min(5, Math.round(p.nodeCount)));

      const datasets = {
        1: [
          { yr: '2500 BCE', en: 'Indus Valley', hi: 'सिंधु घाटी सभ्यता' },
          { yr: '321 BCE', en: 'Maurya Empire', hi: 'मौर्य साम्राज्य' },
          { yr: '1526 CE', en: 'Mughal Era', hi: 'मुगल काल' },
          { yr: '1857 CE', en: 'First Revolt', hi: '1857 की क्रांति' },
          { yr: '1947 CE', en: 'Independence', hi: 'स्वतंत्रता प्राप्ति' }
        ],
        2: [
          { yr: '1885', en: 'INC Founded', hi: 'कांग्रेस स्थापना' },
          { yr: '1920', en: 'Non-Cooperation', hi: 'असहयोग आंदोलन' },
          { yr: '1930', en: 'Dandi March', hi: 'दांडी मार्च' },
          { yr: '1942', en: 'Quit India', hi: 'भारत छोड़ो आंदोलन' },
          { yr: '1947', en: 'Independence', hi: 'भारत स्वतंत्र' }
        ]
      };
      const items = (datasets[p.spanPreset] || datasets[1]).slice(0, count);
      const axisY = 132;
      const startX = 54;
      const endX = 416;
      const stepX = (endX - startX) / (count - 1);

      let geometry = `<line x1="28" y1="${axisY}" x2="442" y2="${axisY}" stroke="${pal.primary}" stroke-width="2.2" marker-end="url(#arrow-${id})" />`;
      let annotations = '';
      const labels = [];

      items.forEach((item, idx) => {
        const x = r2(startX + idx * stepX);
        const isTop = idx % 2 === 0;
        const stemY = isTop ? axisY - 38 : axisY + 38;
        const fillCol = idx % 2 === 0 ? pal.accent : pal.secondary;

        geometry += `<line x1="${x}" y1="${axisY}" x2="${x}" y2="${stemY}" stroke="${pal.muted}" stroke-width="1.3" stroke-dasharray="3 2" />`;
        geometry += `<circle cx="${x}" cy="${axisY}" r="7" fill="${pal.bg}" stroke="${fillCol}" stroke-width="2.4" />`;
        geometry += `<circle cx="${x}" cy="${axisY}" r="2.8" fill="${fillCol}" />`;
        annotations += `<rect x="${r2(x - 32)}" y="${isTop ? axisY + 12 : axisY - 28}" width="64" height="17" rx="4" fill="${pal.fillLight}" stroke="${pal.muted}" stroke-width="0.9" />`;
        annotations += `<text x="${x}" y="${isTop ? axisY + 24 : axisY - 16}" text-anchor="middle" font-size="10" font-weight="700" fill="${pal.primary}">${escapeXml(item.yr)}</text>`;

        labels.push({
          x,
          y: isTop ? stemY - 24 : stemY + 16,
          en: item.en,
          hi: item.hi,
          size: 10.5,
          hiDy: 13
        });
      });

      return wrapSvg({ diagramId: id, width: 470, height: 260, title: 'Chronological Timeline Diagram', geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'horizontal-bar-chart',
    subject: 'Social Science',
    name: { en: 'Horizontal Data Bar Chart', hi: 'तुलनात्मक बार चार्ट' },
    defaultParams: { val1: 78, val2: 64, val3: 48, val4: 35 },
    paramSchema: [
      { key: 'val1', label: 'Bar 1 Value (%)', min: 10, max: 100, step: 2 },
      { key: 'val2', label: 'Bar 2 Value (%)', min: 10, max: 100, step: 2 },
      { key: 'val3', label: 'Bar 3 Value (%)', min: 10, max: 100, step: 2 },
      { key: 'val4', label: 'Bar 4 Value (%)', min: 10, max: 100, step: 2 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'hbar-chart';
      const pal = getPalette(opts.colorMode);
      const bars = [
        { en: 'Services', hi: 'सेवा क्षेत्र', v: p.val1, fill: pal.accent },
        { en: 'Industry', hi: 'उद्योग क्षेत्र', v: p.val2, fill: pal.green },
        { en: 'Agriculture', hi: 'कृषि क्षेत्र', v: p.val3, fill: pal.amber },
        { en: 'Mining/Allied', hi: 'खनन एवं संबद्ध', v: p.val4, fill: pal.secondary }
      ];
      const maxVal = Math.max(100, ...bars.map((b) => b.v));
      const x0 = 135;
      const maxW = 265;
      const topY = 44;
      const rowH = 46;

      let grid = '';
      for (let t = 0; t <= 100; t += 25) {
        const gx = r2(x0 + (t / maxVal) * maxW);
        grid += `<line x1="${gx}" y1="32" x2="${gx}" y2="226" stroke="${pal.grid}" stroke-width="1" />`;
        grid += `<text x="${gx}" y="242" text-anchor="middle" font-size="10" fill="${pal.muted}">${t}%</text>`;
      }

      let geometry = `<line x1="${x0}" y1="30" x2="${x0}" y2="228" stroke="${pal.primary}" stroke-width="1.6" />
                      <line x1="${x0}" y1="228" x2="${x0 + maxW + 14}" y2="228" stroke="${pal.primary}" stroke-width="1.6" />`;
      let annotations = '';
      const labels = [];

      bars.forEach((b, i) => {
        const y = topY + i * rowH;
        const w = r2((b.v / maxVal) * maxW);
        geometry += `<rect x="${x0}" y="${y}" width="${w}" height="24" rx="4" fill="${opts.colorMode === 'textbook-color' ? b.fill : pal.fillGreen}" stroke="${pal.primary}" stroke-width="1.3" />`;
        annotations += `<text x="${r2(x0 + w + 8)}" y="${y + 16}" font-size="11" font-weight="700" fill="${pal.primary}">${b.v}%</text>`;
        labels.push({ x: x0 - 10, y: y + 10, en: b.en, hi: b.hi, anchor: 'end', size: 10.5, hiDy: 13 });
      });

      return wrapSvg({ diagramId: id, width: 460, height: 260, title: 'Horizontal Comparative Bar Chart', grid, geometry, annotations, labels, ...opts });
    }
  },
  {
    id: 'process-flowchart-4step',
    subject: 'General Studies',
    name: { en: '4-Step Process Flowchart', hi: '4-चरणीय प्रक्रिया आरेख' },
    defaultParams: { processPreset: 1 },
    paramSchema: [
      { key: 'processPreset', label: 'Process Preset (1=Digestive System, 2=Manufacturing)', min: 1, max: 2, step: 1 }
    ],
    build(params, opts = {}) {
      const p = { ...this.defaultParams, ...params };
      const id = opts.diagramId || 'flowchart-4step';
      const pal = getPalette(opts.colorMode);

      const presets = {
        1: [
          { n: '01', en: 'Ingestion', hi: 'अंतर्ग्रहण', sub: 'Mouth & Saliva', fill: pal.fillLight },
          { n: '02', en: 'Digestion', hi: 'पाचन', sub: 'Stomach & Enzymes', fill: pal.fillWarm },
          { n: '03', en: 'Absorption', hi: 'अवशोषण', sub: 'Small Intestine', fill: pal.fillGreen },
          { n: '04', en: 'Egestion', hi: 'बहिष्करण', sub: 'Waste Removal', fill: pal.fillPurple }
        ],
        2: [
          { n: '01', en: 'Raw Material', hi: 'कच्चा माल', sub: 'Extraction & Input', fill: pal.fillLight },
          { n: '02', en: 'Processing', hi: 'प्रसंस्करण', sub: 'Refining & Shaping', fill: pal.fillWarm },
          { n: '03', en: 'Quality Check', hi: 'गुणवत्ता जाँच', sub: 'Testing & Grading', fill: pal.fillGreen },
          { n: '04', en: 'Distribution', hi: 'वितरण', sub: 'Market Supply', fill: pal.fillPurple }
        ]
      };
      const steps = presets[p.processPreset] || presets[1];
      const boxW = 94;
      const boxH = 112;
      const gap = 20;
      const startX = 16;
      const boxY = 74;

      let geometry = '';
      let annotations = '';
      const labels = [];

      steps.forEach((st, i) => {
        const x = startX + i * (boxW + gap);
        const cx = r2(x + boxW / 2);
        geometry += `<rect x="${x}" y="${boxY}" width="${boxW}" height="${boxH}" rx="10" fill="${st.fill}" stroke="${pal.primary}" stroke-width="1.6" />`;
        annotations += `<circle cx="${cx}" cy="${boxY}" r="12" fill="${pal.primary}" />`;
        annotations += `<text x="${cx}" y="${boxY + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${st.n}</text>`;
        annotations += `<text x="${cx}" y="${boxY + 92}" text-anchor="middle" font-size="9.5" fill="${pal.muted}">${escapeXml(st.sub)}</text>`;

        if (i < steps.length - 1) {
          const ax1 = x + boxW + 2;
          const ax2 = x + boxW + gap - 3;
          const ay = boxY + boxH / 2;
          geometry += `<line x1="${ax1}" y1="${ay}" x2="${ax2}" y2="${ay}" stroke="${pal.primary}" stroke-width="1.8" marker-end="url(#arrow-${id})" />`;
        }

        labels.push({ x: cx, y: boxY + 42, en: st.en, hi: st.hi, size: 10.8, hiDy: 16 });
      });

      return wrapSvg({ diagramId: id, width: 470, height: 240, title: '4-Step Process Flowchart', geometry, annotations, labels, ...opts });
    }
  }
];

export function buildSvgFromTemplate(templateId, params = {}, opts = {}) {
  const tpl = SVG_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) {
    throw new Error(`Unknown SVG template: "${templateId}"`);
  }
  return tpl.build(params, opts);
}
