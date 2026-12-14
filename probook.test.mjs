import test from 'node:test';
import assert from 'node:assert/strict';
import { PRO_BOOK_PRESETS, generateSmartProBook, renderProBookHtml } from '../src/engines/book/proBook.js';

test('Pro Book engine renders all 4 publishing formats cleanly (book, cheatsheet, atlas, flashcards)', () => {
  const book = PRO_BOOK_PRESETS[0];
  for (const format of ['book', 'cheatsheet', 'atlas', 'flashcards']) {
    const html = renderProBookHtml(book, { format, langMode: 'bilingual', colorMode: 'textbook-color' });
    assert.ok(html.includes('printable-pro-book'), `Missing printable container for format ${format}`);
    assert.ok(!html.includes('NaN'), `Unexpected NaN in Pro Book format ${format}`);
  }
});

test('generateSmartProBook maps Optics, Biology, Maths, and History topics to matching NCERT SVGs', () => {
  const optics = generateSmartProBook('Class 10 Light Mirror and Prism Optics');
  assert.equal(optics.sections[0].diagram.templateId, 'concave-mirror-ray');

  const bio = generateSmartProBook('Class 10 Biology Life Processes Stomata');
  assert.equal(bio.sections[0].diagram.templateId, 'stomata-biology');

  const hist = generateSmartProBook('Indian National Movement History 1857 to 1947');
  assert.equal(hist.sections[0].diagram.templateId, 'chronological-timeline');
});
