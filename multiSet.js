/**
 * Deterministic Multi-Set Exam Variant Engine (Set-A through Set-Z, up to 26 Sets)
 * - Shuffles question order within each section deterministically per set index
 * - Shuffles MCQ options A/B/C/D and updates Marking Scheme correct option key automatically
 * - Varies numerical parameters in Physics/Math questions & linked parametric SVGs,
 *   and recalculates Marking Scheme answers automatically.
 */

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function deterministicShuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function setIndexToCode(index) {
  const clamped = Math.max(0, Math.min(25, index));
  return `SET-${String.fromCharCode(65 + clamped)}`;
}

/**
 * Applies deterministic numerical variation to Ohm's Law / Cylinder / Triangle questions
 * and synchronizes linked SVG params + Marking Scheme calculations.
 */
function mutateQuestionNumeralsForSet(q, setIndex) {
  if (setIndex === 0) return q; // Set-A preserves original baseline
  const clone = structuredClone(q);

  // 1. Ohm's Law parametric mutation (e.g., 12V/6Ω -> 24V/8Ω -> 18V/6Ω -> 30V/10Ω ...)
  const ohmPairs = [
    { v: 12, r: 6 },
    { v: 24, r: 8 },
    { v: 18, r: 6 },
    { v: 30, r: 10 },
    { v: 20, r: 4 },
    { v: 36, r: 12 },
    { v: 15, r: 5 }
  ];
  const hasOhmDiagram = (clone.diagrams || []).some((d) => d.templateId === 'ohms-law-circuit');
  if (hasOhmDiagram || (clone.stem?.en && clone.stem.en.includes('12\\,\\text{V}') && clone.stem.en.includes('6\\,\\Omega'))) {
    const pair = ohmPairs[setIndex % ohmPairs.length];
    const curr = Number((pair.v / pair.r).toFixed(2));
    const replaceVR = (txt) =>
      String(txt || '')
        .replace(/12\\,\\text\{V\}/g, `${pair.v}\\,\\text{V}`)
        .replace(/6\\,\\Omega/g, `${pair.r}\\,\\Omega`)
        .replace(/12\/6\s*=\s*2/g, `${pair.v}/${pair.r} = ${curr}`)
        .replace(/12 \/ 6 = 2/g, `${pair.v} / ${pair.r} = ${curr}`)
        .replace(/2\\,\\text\{A\}/g, `${curr}\\,\\text{A}`);

    clone.stem.en = replaceVR(clone.stem.en);
    clone.stem.hi = replaceVR(clone.stem.hi);
    if (clone.markingScheme?.answer) {
      clone.markingScheme.answer.en = replaceVR(clone.markingScheme.answer.en);
      clone.markingScheme.answer.hi = replaceVR(clone.markingScheme.answer.hi);
    }
    if (Array.isArray(clone.markingScheme?.valuePoints)) {
      clone.markingScheme.valuePoints.forEach((vp) => {
        vp.point.en = replaceVR(vp.point.en);
        vp.point.hi = replaceVR(vp.point.hi);
      });
    }
    (clone.diagrams || []).forEach((d) => {
      if (d.templateId === 'ohms-law-circuit') {
        d.params = { ...(d.params || {}), voltage: pair.v, resistance: pair.r };
      }
    });
  }

  // 2. Right Triangle Pythagoras mutation (6,8,10 -> 9,12,15 -> 5,12,13 -> 8,15,17)
  const pythTriples = [
    { h: 6, b: 8, hyp: 10 },
    { h: 9, b: 12, hyp: 15 },
    { h: 5, b: 12, hyp: 13 },
    { h: 8, b: 15, hyp: 17 }
  ];
  const hasTri = (clone.diagrams || []).some((d) => d.templateId === 'right-triangle-trig');
  if (hasTri) {
    const t = pythTriples[setIndex % pythTriples.length];
    const replaceTri = (txt) =>
      String(txt || '')
        .replace(/AB = 6\\,\\text\{cm\}/g, `AB = ${t.h}\\,\\text{cm}`)
        .replace(/BC = 8\\,\\text\{cm\}/g, `BC = ${t.b}\\,\\text{cm}`)
        .replace(/10\\,\\text\{cm\}/g, `${t.hyp}\\,\\text{cm}`)
        .replace(/6\^2 \+ 8\^2/g, `${t.h}^2 + ${t.b}^2`)
        .replace(/3\/5/g, `${t.h}/${t.hyp}`)
        .replace(/4\/5/g, `${t.b}/${t.hyp}`);
    clone.stem.en = replaceTri(clone.stem.en);
    clone.stem.hi = replaceTri(clone.stem.hi);
    if (clone.markingScheme?.answer) {
      clone.markingScheme.answer.en = replaceTri(clone.markingScheme.answer.en);
      clone.markingScheme.answer.hi = replaceTri(clone.markingScheme.answer.hi);
    }
    (clone.diagrams || []).forEach((d) => {
      if (d.templateId === 'right-triangle-trig') {
        d.params = { ...(d.params || {}), base: t.b, height: t.h };
      }
    });
  }

  // 3. Concave Mirror object position shift for Set variants
  (clone.diagrams || []).forEach((d) => {
    if (d.templateId === 'concave-mirror-ray') {
      const shiftedX = 95 + ((setIndex * 15) % 60);
      d.params = { ...(d.params || {}), objectX: shiftedX };
    }
  });

  return clone;
}

/**
 * Shuffles MCQ options A/B/C/D while updating the Marking Scheme answer key letter.
 */
function shuffleMcqOptions(q, rng) {
  if (!Array.isArray(q.options) || q.options.length < 2) return q;
  // Do not shuffle Assertion-Reason standard A/B/C/D definitions
  if (q.type === 'AssertionReason') return q;

  const ansEn = q.markingScheme?.answer?.en || '';
  const matchKey = ansEn.match(/\(([A-D])\)/);
  const oldCorrectKey = matchKey ? matchKey[1] : null;

  const keys = q.options.map((o) => o.key);
  const shuffled = deterministicShuffle(q.options, rng).map((opt, idx) => ({
    ...opt,
    oldKey: opt.key,
    key: keys[idx]
  }));

  let newCorrectKey = oldCorrectKey;
  if (oldCorrectKey) {
    const found = shuffled.find((o) => o.oldKey === oldCorrectKey);
    if (found) newCorrectKey = found.key;
  }

  const cleanedOptions = shuffled.map(({ key, text }) => ({ key, text }));
  const updated = { ...q, options: cleanedOptions };

  if (oldCorrectKey && newCorrectKey && oldCorrectKey !== newCorrectKey && updated.markingScheme?.answer) {
    const rx = new RegExp(`\\(${oldCorrectKey}\\)`, 'g');
    updated.markingScheme = structuredClone(updated.markingScheme);
    updated.markingScheme.answer.en = updated.markingScheme.answer.en.replace(rx, `(${newCorrectKey})`);
    updated.markingScheme.answer.hi = updated.markingScheme.answer.hi.replace(rx, `(${newCorrectKey})`);
  }
  return updated;
}

export function generateSetVariant(basePaper, setIndex) {
  const code = setIndexToCode(setIndex);
  if (setIndex === 0) {
    const copy = structuredClone(basePaper);
    copy.metadata.setCode = code;
    return copy;
  }

  const rng = seededRandom(104729 * (setIndex + 1) + (basePaper.sections?.length || 1) * 31);
  const variant = structuredClone(basePaper);
  variant.metadata.setCode = code;

  variant.sections = (variant.sections || []).map((sec) => {
    const mutatedQs = (sec.questions || []).map((q) => {
      const numMutated = mutateQuestionNumeralsForSet(q, setIndex);
      return shuffleMcqOptions(numMutated, rng);
    });
    const ordered = mutatedQs.length > 1 ? deterministicShuffle(mutatedQs, rng) : mutatedQs;
    return { ...sec, questions: ordered };
  });

  return variant;
}

export function buildMultiSetBundle(basePaper, setCount = 1) {
  const clamped = Math.max(1, Math.min(26, Math.round(setCount)));
  const sets = [];
  for (let i = 0; i < clamped; i++) {
    sets.push(generateSetVariant(basePaper, i));
  }
  return sets;
}
