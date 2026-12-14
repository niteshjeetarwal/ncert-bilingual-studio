import test from 'node:test';
import assert from 'node:assert/strict';
import { PAPER_PRESETS } from '../src/data/ncert/presets.js';
import { validateExamPaper } from '../src/schemas/paperSchema.js';
import { buildMultiSetBundle, setIndexToCode } from '../src/engines/sets/multiSet.js';
import { countPaperMcqs, renderOmrSheetHtml, renderQuestionPaperSheetHtml } from '../src/engines/pdf-export/exporter.js';
import { SVG_TEMPLATES } from '../src/engines/svg/builders.js';

test('Multi-Set engine generates up to 26 deterministic valid sets (SET-A to SET-Z) with mutated SVG/physics values', () => {
  const bundle = buildMultiSetBundle(PAPER_PRESETS[0], 8);
  assert.equal(bundle.length, 8);
  assert.equal(bundle[0].metadata.setCode, 'SET-A');
  assert.equal(bundle[7].metadata.setCode, 'SET-H');
  assert.equal(setIndexToCode(25), 'SET-Z');

  for (const sp of bundle) {
    const check = validateExamPaper(sp);
    assert.equal(check.valid, true, `Set ${sp.metadata.setCode} failed validation: ${JSON.stringify(check.errors)}`);
  }

  // Verify Set-B mutated Ohm's Law diagram params from baseline Set-A (12V/6Ω -> 24V/8Ω)
  const getOhmParams = (paper) => {
    for (const s of paper.sections) {
      for (const q of s.questions) {
        const d = (q.diagrams || []).find((x) => x.templateId === 'ohms-law-circuit');
        if (d) return d.params;
      }
    }
    return null;
  };
  assert.deepEqual(getOhmParams(bundle[0]), { voltage: 12, resistance: 6 });
  assert.deepEqual(getOhmParams(bundle[1]), { voltage: 24, resistance: 8 });
});

test('SVG library includes all 13 parametric templates including Social Science & General Studies', () => {
  assert.equal(SVG_TEMPLATES.length, 13);
  const ids = SVG_TEMPLATES.map((t) => t.id);
  assert.ok(ids.includes('chronological-timeline'));
  assert.ok(ids.includes('horizontal-bar-chart'));
  assert.ok(ids.includes('process-flowchart-4step'));
});

test('Stacked mode renders question number only once (indented Hindi) and OMR matches MCQ count', () => {
  const html = renderQuestionPaperSheetHtml(PAPER_PRESETS[0], { docMode: 'exam' });
  assert.ok(html.includes('q-stem-hi-indent'), 'Expected indented Hindi stem without duplicate number');
  const mcqCount = countPaperMcqs(PAPER_PRESETS[0]);
  assert.equal(mcqCount, 4);
  const omrHtml = renderOmrSheetHtml(PAPER_PRESETS[0]);
  assert.ok(omrHtml.includes('Q1 – Q4'));
});
