/**
 * Canonical Schema Validation & Marks/Blueprint Reconciliation Engine
 * Enforces AGENTS.md Section 4.1 & 4.2 invariants.
 */

export const VALID_LAYOUT_MODES = ['stacked', 'two-column-parallel', 'single-en', 'single-hi'];
export const VALID_PAPER_SIZES = ['A4', 'Legal'];
export const VALID_NUMERAL_MODES = ['western', 'devanagari'];
export const VALID_QUESTION_TYPES = ['MCQ', 'AssertionReason', 'VSA', 'SA', 'LA', 'CaseBased'];

export function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

export function validateBilingualText(obj, fieldPath, requireBoth = true, errors = []) {
  if (!obj || typeof obj !== 'object') {
    errors.push({ code: 'INVALID_BILINGUAL_OBJECT', path: fieldPath, message: `${fieldPath} must be a { en, hi } object.` });
    return;
  }
  if (requireBoth) {
    if (!isNonEmptyString(obj.en)) {
      errors.push({ code: 'MISSING_EN_TEXT', path: `${fieldPath}.en`, message: `Missing English text at ${fieldPath}.en.` });
    }
    if (!isNonEmptyString(obj.hi)) {
      errors.push({ code: 'MISSING_HI_TEXT', path: `${fieldPath}.hi`, message: `Missing Hindi (Devanagari) text at ${fieldPath}.hi.` });
    }
  } else if (!isNonEmptyString(obj.en) && !isNonEmptyString(obj.hi)) {
    errors.push({ code: 'EMPTY_TEXT', path: fieldPath, message: `At least one language is required at ${fieldPath}.` });
  }
}

export function computePaperMetrics(paper) {
  const sections = Array.isArray(paper?.sections) ? paper.sections : [];
  let computedMaxMarks = 0;
  let totalQuestions = 0;
  const sectionSummaries = [];
  const chapterBreakdown = {};
  const bloomBreakdown = {};
  const typeBreakdown = {};

  for (const sec of sections) {
    const questions = Array.isArray(sec.questions) ? sec.questions : [];
    let secMarks = 0;
    for (const q of questions) {
      const m = Number(q.marks) || 0;
      secMarks += m;
      totalQuestions += 1;
      const ch = q.ncertChapterRef || 'Unassigned';
      chapterBreakdown[ch] = (chapterBreakdown[ch] || 0) + m;
      const bl = q.bloomLevel || 'Understanding';
      bloomBreakdown[bl] = (bloomBreakdown[bl] || 0) + m;
      const qt = q.type || sec.questionType || 'SA';
      typeBreakdown[qt] = (typeBreakdown[qt] || 0) + m;
    }
    computedMaxMarks += secMarks;
    sectionSummaries.push({
      id: sec.id,
      title: sec.title,
      questionType: sec.questionType,
      questionCount: questions.length,
      declaredMarks: Number(sec.totalMarks) || 0,
      computedMarks: secMarks,
      isReconciled: secMarks === (Number(sec.totalMarks) || 0)
    });
  }

  const declaredMaxMarks = Number(paper?.metadata?.maxMarks) || 0;
  return {
    declaredMaxMarks,
    computedMaxMarks,
    isTotalReconciled: declaredMaxMarks === computedMaxMarks,
    totalQuestions,
    sectionSummaries,
    chapterBreakdown,
    bloomBreakdown,
    typeBreakdown
  };
}

export function validateExamPaper(paper) {
  const errors = [];
  const warnings = [];

  if (!paper || typeof paper !== 'object') {
    return { valid: false, errors: [{ code: 'INVALID_ROOT', path: 'root', message: 'Exam paper must be an object.' }], warnings, metrics: null };
  }

  const meta = paper.metadata;
  const requireBoth = !paper.settings || paper.settings.layoutMode === 'stacked' || paper.settings.layoutMode === 'two-column-parallel';

  if (!meta || typeof meta !== 'object') {
    errors.push({ code: 'MISSING_METADATA', path: 'metadata', message: 'Paper metadata is required.' });
  } else {
    validateBilingualText(meta.title, 'metadata.title', requireBoth, errors);
    validateBilingualText(meta.subject, 'metadata.subject', requireBoth, errors);
    if (!isNonEmptyString(meta.board)) errors.push({ code: 'MISSING_BOARD', path: 'metadata.board', message: 'Board name is required.' });
    if (!isNonEmptyString(String(meta.classLevel || ''))) errors.push({ code: 'MISSING_CLASS', path: 'metadata.classLevel', message: 'Class level is required.' });
    if (!(Number(meta.maxMarks) > 0)) errors.push({ code: 'INVALID_MAX_MARKS', path: 'metadata.maxMarks', message: 'Max marks must be greater than 0.' });
    if (!(Number(meta.durationMinutes) > 0)) errors.push({ code: 'INVALID_DURATION', path: 'metadata.durationMinutes', message: 'Duration must be greater than 0.' });
    if (Array.isArray(meta.instructions)) {
      meta.instructions.forEach((inst, idx) => validateBilingualText(inst, `metadata.instructions[${idx}]`, requireBoth, errors));
    }
  }

  const seenIds = new Set();
  const sections = Array.isArray(paper.sections) ? paper.sections : [];
  if (sections.length === 0) {
    errors.push({ code: 'EMPTY_SECTIONS', path: 'sections', message: 'Paper must contain at least one section.' });
  }

  sections.forEach((sec, sIdx) => {
    const sPath = `sections[${sIdx}]`;
    validateBilingualText(sec.title, `${sPath}.title`, requireBoth, errors);
    const questions = Array.isArray(sec.questions) ? sec.questions : [];
    let secMarks = 0;

    questions.forEach((q, qIdx) => {
      const qPath = `${sPath}.questions[${qIdx}]`;
      if (!isNonEmptyString(q.id)) {
        errors.push({ code: 'MISSING_Q_ID', path: `${qPath}.id`, message: `Question at ${qPath} is missing deterministic ID.` });
      } else if (seenIds.has(q.id)) {
        errors.push({ code: 'DUPLICATE_Q_ID', path: `${qPath}.id`, message: `Duplicate question ID "${q.id}".` });
      } else {
        seenIds.add(q.id);
      }

      validateBilingualText(q.stem, `${qPath}.stem`, requireBoth, errors);

      const qMarks = Number(q.marks);
      if (!(qMarks > 0)) {
        errors.push({ code: 'INVALID_Q_MARKS', path: `${qPath}.marks`, message: `Question ${q.id || qIdx} must have marks > 0.` });
      } else {
        secMarks += qMarks;
      }

      if ((q.type === 'MCQ' || q.type === 'AssertionReason') && Array.isArray(q.options)) {
        if (q.options.length < 2) {
          errors.push({ code: 'FEW_OPTIONS', path: `${qPath}.options`, message: `Question ${q.id} must have at least 2 options.` });
        }
        q.options.forEach((opt, oIdx) => validateBilingualText(opt.text, `${qPath}.options[${oIdx}].text`, requireBoth, errors));
      }

      if (q.internalChoice) {
        validateBilingualText(q.internalChoice.stem, `${qPath}.internalChoice.stem`, requireBoth, errors);
        if (Number(q.internalChoice.marks) !== qMarks) {
          errors.push({
            code: 'OR_MARKS_MISMATCH',
            path: `${qPath}.internalChoice.marks`,
            message: `Internal choice (OR) marks (${q.internalChoice.marks}) must match main question ${q.id} marks (${qMarks}).`
          });
        }
      }

      if (q.markingScheme && Array.isArray(q.markingScheme.valuePoints) && q.markingScheme.valuePoints.length > 0) {
        const vpSum = q.markingScheme.valuePoints.reduce((acc, vp) => acc + (Number(vp.marks) || 0), 0);
        if (Math.abs(vpSum - qMarks) > 0.001) {
          errors.push({
            code: 'MARKING_SCHEME_MISMATCH',
            path: `${qPath}.markingScheme.valuePoints`,
            message: `Question ${q.id}: Marking scheme value points sum (${vpSum}) != question marks (${qMarks}).`
          });
        }
      } else {
        warnings.push({
          code: 'MISSING_VALUE_POINTS',
          path: `${qPath}.markingScheme`,
          message: `Question ${q.id} has no itemized marking scheme value points.`
        });
      }
    });

    if (secMarks !== Number(sec.totalMarks)) {
      errors.push({
        code: 'SECTION_MARKS_MISMATCH',
        path: `${sPath}.totalMarks`,
        message: `Section ${sec.id}: declared total (${sec.totalMarks}) != sum of question marks (${secMarks}).`
      });
    }
  });

  const metrics = computePaperMetrics(paper);
  if (!metrics.isTotalReconciled) {
    errors.push({
      code: 'PAPER_MARKS_MISMATCH',
      path: 'metadata.maxMarks',
      message: `Paper Max Marks (${metrics.declaredMaxMarks}) != sum of section marks (${metrics.computedMaxMarks}).`
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    metrics
  };
}

export function reconcilePaperMarks(paper) {
  const clone = structuredClone(paper);
  let grandTotal = 0;
  for (const sec of clone.sections || []) {
    const secSum = (sec.questions || []).reduce((acc, q) => acc + (Number(q.marks) || 0), 0);
    sec.totalMarks = secSum;
    grandTotal += secSum;
  }
  if (clone.metadata) {
    clone.metadata.maxMarks = grandTotal;
  }
  return clone;
}
