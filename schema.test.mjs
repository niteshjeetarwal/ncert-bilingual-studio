import test from 'node:test';
import assert from 'node:assert/strict';
import { PAPER_PRESETS } from '../src/data/ncert/presets.js';
import { reconcilePaperMarks, validateExamPaper } from '../src/schemas/paperSchema.js';

test('All built-in NCERT/CBSE presets pass strict schema & marks reconciliation', () => {
  assert.ok(PAPER_PRESETS.length >= 2, 'Expected at least 2 presets');
  for (const preset of PAPER_PRESETS) {
    const res = validateExamPaper(preset);
    assert.equal(res.valid, true, `Preset "${preset.id}" failed validation: ${JSON.stringify(res.errors)}`);
    assert.equal(res.metrics.isTotalReconciled, true, `Preset "${preset.id}" total marks not reconciled`);
  }
});

test('validateExamPaper detects marks mismatch and reconcilePaperMarks fixes it', () => {
  const broken = structuredClone(PAPER_PRESETS[0]);
  broken.metadata.maxMarks = 99;
  const badRes = validateExamPaper(broken);
  assert.equal(badRes.valid, false);
  assert.ok(badRes.errors.some((e) => e.code === 'PAPER_MARKS_MISMATCH'));

  const fixed = reconcilePaperMarks(broken);
  const fixedRes = validateExamPaper(fixed);
  assert.equal(fixedRes.valid, true);
});
