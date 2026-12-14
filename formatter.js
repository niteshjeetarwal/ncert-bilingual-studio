/**
 * Bilingual Typography, Numeral Policy, and Math/Chemistry Rendering Helpers
 * Enforces AGENTS.md Section 4.3, 4.4, and 4.5 rules.
 */

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function formatNumber(value, numeralMode = 'western') {
  const str = String(value ?? '');
  if (numeralMode !== 'devanagari') return str;
  return str.replace(/[0-9]/g, (d) => DEVANAGARI_DIGITS[Number(d)]);
}

export function formatHindiTextNumerals(text, numeralMode = 'western') {
  if (!text || numeralMode !== 'devanagari') return text || '';
  // Convert digits outside LaTeX math ($...$) so equations stay intact
  const parts = String(text).split(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : formatNumber(part, 'devanagari')))
    .join('');
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Renders inline ($...$) and display ($$...$$) LaTeX + mhchem (\ce{...})
 * via KaTeX when available in browser, with clean readable fallback.
 */
export function renderRichMathHtml(rawText, lang = 'en', numeralMode = 'western') {
  const source = lang === 'hi' ? formatHindiTextNumerals(rawText || '', numeralMode) : String(rawText || '');
  const katexLib = typeof globalThis !== 'undefined' ? globalThis.katex : null;

  const tokens = source.split(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g);
  return tokens
    .map((tok, i) => {
      if (i % 2 === 0) {
        return escapeHtml(tok).replace(/\n/g, '<br>');
      }
      const isDisplay = tok.startsWith('$$');
      const expr = isDisplay ? tok.slice(2, -2).trim() : tok.slice(1, -1).trim();
      if (katexLib && typeof katexLib.renderToString === 'function') {
        try {
          return katexLib.renderToString(expr, {
            displayMode: isDisplay,
            throwOnError: false,
            strict: false,
            trust: false
          });
        } catch {
          return `<code class="math-fallback">${escapeHtml(expr)}</code>`;
        }
      }
      // Graceful readable fallback when KaTeX CDN is offline
      const pretty = expr
        .replace(/\\ce\{([^}]+)\}/g, '$1')
        .replace(/\\text\{([^}]+)\}/g, '$1')
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
        .replace(/\\times/g, '×')
        .replace(/\\theta/g, 'θ')
        .replace(/\\pi/g, 'π')
        .replace(/\\Omega/g, 'Ω')
        .replace(/\\Delta/g, 'Δ')
        .replace(/\\rightarrow|->/g, '→')
        .replace(/\\,/g, ' ')
        .replace(/\^\\circ/g, '°');
      return isDisplay
        ? `<div class="math-fallback-block">${escapeHtml(pretty)}</div>`
        : `<span class="math-fallback">${escapeHtml(pretty)}</span>`;
    })
    .join('');
}

export function formatDurationBilingual(minutes, numeralMode = 'western') {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const hrEn = hrs === 1 ? 'Hour' : 'Hours';
  const minEn = mins === 1 ? 'Minute' : 'Minutes';
  const en = hrs > 0 ? (mins > 0 ? `${hrs} ${hrEn} ${mins} ${minEn}` : `${hrs} ${hrEn}`) : `${mins} ${minEn}`;
  const hiHrs = formatNumber(hrs, numeralMode);
  const hiMins = formatNumber(mins, numeralMode);
  const hrHi = hrs === 1 ? 'घंटा' : 'घंटे';
  const hi = hrs > 0 ? (mins > 0 ? `${hiHrs} ${hrHi} ${hiMins} मिनट` : `${hiHrs} ${hrHi}`) : `${hiMins} मिनट`;
  return { en, hi };
}
