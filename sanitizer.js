/**
 * SVG Security Sanitizer & Structural Invariant Validator
 * Enforces AGENTS.md Section 5.1, 5.2, and 5.5 rules.
 */

const FORBIDDEN_TAG_REGEX = /<(script|iframe|object|embed|foreignObject|audio|video|link|meta)\b[^>]*>[\s\S]*?<\/\1>|<(script|iframe|object|embed|foreignObject|audio|video|link|meta)\b[^>]*\/?>/gi;
const EVENT_ATTR_REGEX = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const EXTERNAL_HREF_REGEX = /\s+(?:xlink:)?href\s*=\s*(?:"(?:https?:|javascript:|data:text\/html)[^"]*"|'(?:https?:|javascript:|data:text\/html)[^']*')/gi;
const CSS_IMPORT_REGEX = /@import\s+[^;]+;/gi;
const RASTER_IMAGE_REGEX = /<image\b[^>]*>/gi;

export function sanitizeSvg(rawSvg) {
  if (typeof rawSvg !== 'string' || !rawSvg.trim()) {
    return { svg: '', stripped: ['empty_input'], safe: false };
  }

  const stripped = [];
  let clean = rawSvg.trim();

  if (FORBIDDEN_TAG_REGEX.test(clean)) {
    stripped.push('forbidden_tags');
    clean = clean.replace(FORBIDDEN_TAG_REGEX, '');
  }
  if (EVENT_ATTR_REGEX.test(clean)) {
    stripped.push('inline_event_handlers');
    clean = clean.replace(EVENT_ATTR_REGEX, '');
  }
  if (EXTERNAL_HREF_REGEX.test(clean)) {
    stripped.push('external_or_unsafe_href');
    clean = clean.replace(EXTERNAL_HREF_REGEX, '');
  }
  if (CSS_IMPORT_REGEX.test(clean)) {
    stripped.push('external_css_import');
    clean = clean.replace(CSS_IMPORT_REGEX, '');
  }
  if (RASTER_IMAGE_REGEX.test(clean)) {
    stripped.push('embedded_raster_image');
    clean = clean.replace(RASTER_IMAGE_REGEX, '');
  }

  // Ensure root <svg> exists and has xmlns
  const svgMatch = clean.match(/<svg\b[^>]*>[\s\S]*<\/svg>/i);
  if (!svgMatch) {
    return { svg: '', stripped: [...stripped, 'missing_svg_root'], safe: false };
  }
  clean = svgMatch[0];
  if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(clean)) {
    clean = clean.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  return { svg: clean, stripped, safe: true };
}

export function validateSvgInvariants(svgString, requireStandardLayers = true) {
  const issues = [];
  if (typeof svgString !== 'string' || !svgString.trim().startsWith('<svg')) {
    return { valid: false, issues: ['Missing root <svg> element.'] };
  }

  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svgString)) {
    issues.push('Missing xmlns="http://www.w3.org/2000/svg".');
  }

  const vbMatch = svgString.match(/viewBox="([^"]+)"/);
  if (!vbMatch) {
    issues.push('Missing explicit numeric viewBox attribute.');
  } else {
    const parts = vbMatch[1].trim().split(/\s+/).map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n)) || parts[2] <= 0 || parts[3] <= 0) {
      issues.push(`Invalid viewBox dimensions: "${vbMatch[1]}".`);
    }
  }

  if (/\b(NaN|Infinity|undefined)\b/.test(svgString)) {
    issues.push('Detected NaN, Infinity, or undefined in SVG markup.');
  }

  if (/<(script|iframe|foreignObject)\b/i.test(svgString) || /\son[a-z]+\s*=/i.test(svgString)) {
    issues.push('Detected unsafe tag or inline event handler in SVG.');
  }

  if (/(?:xlink:)?href\s*=\s*["']https?:\/\//i.test(svgString)) {
    issues.push('Detected external network href inside SVG.');
  }

  if (requireStandardLayers) {
    const requiredLayers = ['layer-grid', 'layer-geometry', 'layer-annotations', 'layer-labels-en', 'layer-labels-hi'];
    for (const layerId of requiredLayers) {
      if (!svgString.includes(`id="${layerId}"`)) {
        issues.push(`Missing required SVG layer <g id="${layerId}">.`);
      }
    }
  }

  return { valid: issues.length === 0, issues };
}
