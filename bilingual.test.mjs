import test from 'node:test';
import assert from 'node:assert/strict';
import { formatHindiTextNumerals, formatNumber, renderRichMathHtml } from '../src/engines/bilingual/formatter.js';

test('Numeral formatter converts Western digits to Devanagari while preserving LaTeX expressions', () => {
  assert.equal(formatNumber('2026', 'devanagari'), '२०२६');
  const mixed = 'प्रश्न 12: यदि $R = 6\\,\\Omega$ है तो धारा ज्ञात कीजिए।';
  const converted = formatHindiTextNumerals(mixed, 'devanagari');
  assert.ok(converted.includes('प्रश्न १२:'), 'Expected prose numeral to become Devanagari');
  assert.ok(converted.includes('$R = 6\\,\\Omega$'), 'Expected LaTeX math numeral to remain intact');
});

test('renderRichMathHtml escapes HTML safely and renders fallback math cleanly', () => {
  const out = renderRichMathHtml('Find $I = 12/6$ & <script>x</script>', 'en', 'western');
  assert.ok(!out.includes('<script>'), 'Must escape raw script tags');
  assert.ok(out.includes('I = 12/6'));
});
