import test from 'node:test';
import assert from 'node:assert/strict';
import { SVG_TEMPLATES, buildSvgFromTemplate } from '../src/engines/svg/builders.js';
import { sanitizeSvg, validateSvgInvariants } from '../src/engines/svg/sanitizer.js';

test('Every parametric SVG template satisfies pure-vector, 5-layer, and zero-NaN invariants', () => {
  for (const tpl of SVG_TEMPLATES) {
    for (const colorMode of ['exam-print', 'textbook-color']) {
      for (const langMode of ['bilingual', 'en', 'hi']) {
        const svg = buildSvgFromTemplate(tpl.id, tpl.defaultParams, {
          diagramId: `test-${tpl.id}`,
          colorMode,
          langMode
        });
        const check = validateSvgInvariants(svg, true);
        assert.equal(check.valid, true, `SVG ${tpl.id} (${colorMode}/${langMode}) failed: ${check.issues.join('; ')}`);
      }
    }
  }
});

test('SVG sanitizer strips script tags, inline event handlers, external hrefs, and raster images', () => {
  const malicious = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" onload="alert(1)"><script>alert(2)</script><image href="https://evil.example/x.png"/><a href="javascript:alert(3)"><circle cx="50" cy="50" r="20"/></a></svg>`;
  const res = sanitizeSvg(malicious);
  assert.equal(res.safe, true);
  assert.ok(!res.svg.includes('<script'));
  assert.ok(!res.svg.includes('onload='));
  assert.ok(!res.svg.includes('<image'));
  assert.ok(!res.svg.includes('javascript:'));
});
