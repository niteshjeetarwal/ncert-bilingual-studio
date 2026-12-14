/**
 * Universal Bilingual Academic Publishing Renderer & Exporters
 * Supports:
 * - 4 Document Modes: CBSE/Board Exam Paper, Textbook/Study Notes, Worksheet/Lab Manual, Custom Format
 * - School/Coaching Branding (Logo, Institute Name/Subtitle) & Diagonal A4 Watermark
 * - Fixed Stacked Bilingual Typography (single question number on EN, indented HI below)
 * - 1-Click OMR Bubble Sheet Generator (auto-matched to MCQ count)
 * - Dynamic Master Answer Key Matrix (Set-A through Set-Z) & Multi-Set Bundle Print
 */

import { escapeHtml, formatDurationBilingual, formatNumber, renderRichMathHtml } from '../bilingual/formatter.js';
import { buildSvgFromTemplate } from '../svg/builders.js';
import { sanitizeSvg } from '../svg/sanitizer.js';
import { computePaperMetrics, validateExamPaper } from '../../schemas/paperSchema.js';

export const DEFAULT_BRANDING = {
  enabled: true,
  instituteName: 'NCERT ACADEMIC PUBLISHING STUDIO',
  subtitle: 'Excellence in Bilingual Science, Mathematics & Humanities',
  logoDataUrl: '',
  showLogo: false,
  watermarkEnabled: false,
  watermarkText: 'CONFIDENTIAL • SAMPLE PAPER'
};

export const DEFAULT_CUSTOM_BLOCKS = [
  { id: 'header', label: 'Header & School Branding Block', enabled: true },
  { id: 'callout', label: 'Important Facts / Formula Callout Box', enabled: true },
  { id: 'questions', label: 'Bilingual Text / Question Block', enabled: true },
  { id: 'svg', label: 'Featured Parametric SVG Diagram Block', enabled: true },
  { id: 'comparison', label: 'Bilingual Comparison Table Block', enabled: true }
];

export function resolveDiagramSvg(diagRef, settings = {}) {
  const colorMode = settings.diagramColorMode || 'exam-print';
  const langMode = settings.diagramLangMode || 'bilingual';
  if (diagRef.customSvg) {
    const clean = sanitizeSvg(diagRef.customSvg);
    return clean.safe ? clean.svg : '';
  }
  if (diagRef.templateId) {
    return buildSvgFromTemplate(diagRef.templateId, diagRef.params || {}, {
      diagramId: diagRef.diagramId || diagRef.templateId,
      colorMode,
      langMode
    });
  }
  return '';
}

function renderWatermarkLayer(branding) {
  if (!branding?.watermarkEnabled || !branding?.watermarkText?.trim()) return '';
  return `<div class="sheet-watermark" aria-hidden="true">${escapeHtml(branding.watermarkText)}</div>`;
}

function renderBrandingBanner(branding) {
  if (!branding?.enabled) return '';
  const hasLogo = branding.showLogo && branding.logoDataUrl;
  return `<div class="sheet-branding-bar">
    ${hasLogo ? `<img src="${branding.logoDataUrl}" alt="Institute Logo" class="sheet-brand-logo" />` : ''}
    <div class="sheet-brand-text">
      <div class="sheet-brand-name">${escapeHtml(branding.instituteName || '')}</div>
      ${branding.subtitle ? `<div class="sheet-brand-sub">${escapeHtml(branding.subtitle)}</div>` : ''}
    </div>
  </div>`;
}

function renderDiagramBlock(diagrams, settings) {
  if (!Array.isArray(diagrams) || diagrams.length === 0) return '';
  const layoutMode = settings.layoutMode || 'stacked';
  return diagrams
    .map((d) => {
      const svg = resolveDiagramSvg(d, settings);
      if (!svg) return '';
      const capEn = d.caption?.en ? escapeHtml(d.caption.en) : '';
      const capHi = d.caption?.hi ? escapeHtml(d.caption.hi) : '';
      let capText = '';
      if (layoutMode === 'single-en') capText = capEn;
      else if (layoutMode === 'single-hi') capText = capHi;
      else capText = [capEn, capHi].filter(Boolean).join(' / ');

      return `<figure class="diagram-figure">${svg}${capText ? `<figcaption class="diagram-caption">${capText}</figcaption>` : ''}</figure>`;
    })
    .join('');
}

function renderOptions(options, lang, numeralMode) {
  if (!Array.isArray(options) || options.length === 0) return '';
  return `<div class="options-grid" lang="${lang}">${options
    .map(
      (opt) =>
        `<div><strong>(${escapeHtml(opt.key)})</strong> ${renderRichMathHtml(opt.text?.[lang] || '', lang, numeralMode)}</div>`
    )
    .join('')}</div>`;
}

function renderQuestionBlock(q, qIndex, settings) {
  const layoutMode = settings.layoutMode || 'stacked';
  const numeralMode = settings.numeralMode || 'western';
  const numEn = `${qIndex}.`;
  const numHi = `${formatNumber(qIndex, numeralMode)}.`;
  const marksBadge = `[${formatNumber(q.marks, layoutMode === 'single-hi' ? numeralMode : 'western')}]`;

  const diagramsHtml = renderDiagramBlock(q.diagrams, settings);

  if (layoutMode === 'single-en') {
    const orHtml = q.internalChoice
      ? `<div class="or-divider">— OR —</div><div lang="en">${renderRichMathHtml(q.internalChoice.stem?.en, 'en', 'western')}</div>`
      : '';
    return `<article class="q-block" data-qid="${escapeHtml(q.id)}">
      <div class="q-head-line">
        <div lang="en"><span class="q-num">${numEn}</span>${renderRichMathHtml(q.stem?.en, 'en', 'western')}</div>
        <span class="q-marks-tag">${marksBadge}</span>
      </div>
      ${renderOptions(q.options, 'en', 'western')}
      ${diagramsHtml}
      ${orHtml}
    </article>`;
  }

  if (layoutMode === 'single-hi') {
    const orHtml = q.internalChoice
      ? `<div class="or-divider">— अथवा —</div><div lang="hi">${renderRichMathHtml(q.internalChoice.stem?.hi, 'hi', numeralMode)}</div>`
      : '';
    return `<article class="q-block" data-qid="${escapeHtml(q.id)}">
      <div class="q-head-line">
        <div lang="hi"><span class="q-num">${numHi}</span>${renderRichMathHtml(q.stem?.hi, 'hi', numeralMode)}</div>
        <span class="q-marks-tag">${marksBadge}</span>
      </div>
      ${renderOptions(q.options, 'hi', numeralMode)}
      ${diagramsHtml}
      ${orHtml}
    </article>`;
  }

  if (layoutMode === 'two-column-parallel') {
    const orHtml = q.internalChoice
      ? `<div class="or-divider">— OR / अथवा —</div>
         <div class="q-row-parallel">
           <div class="q-col-en" lang="en">${renderRichMathHtml(q.internalChoice.stem?.en, 'en', 'western')}</div>
           <div lang="hi">${renderRichMathHtml(q.internalChoice.stem?.hi, 'hi', numeralMode)}</div>
         </div>`
      : '';
    return `<article class="q-block" data-qid="${escapeHtml(q.id)}">
      <div class="q-row-parallel">
        <div class="q-col-en" lang="en">
          <div class="q-head-line">
            <div><span class="q-num">${numEn}</span>${renderRichMathHtml(q.stem?.en, 'en', 'western')}</div>
            <span class="q-marks-tag">${marksBadge}</span>
          </div>
          ${renderOptions(q.options, 'en', 'western')}
        </div>
        <div lang="hi">
          <div class="q-head-line">
            <div><span class="q-num">${numHi}</span>${renderRichMathHtml(q.stem?.hi, 'hi', numeralMode)}</div>
            <span class="q-marks-tag">[${formatNumber(q.marks, numeralMode)}]</span>
          </div>
          ${renderOptions(q.options, 'hi', numeralMode)}
        </div>
      </div>
      ${diagramsHtml}
      ${orHtml}
    </article>`;
  }

  // Default: 'stacked' (CBSE Board Standard)
  // BUG FIX: Show question number ONLY on English line; indent Hindi line cleanly without duplicating "1."
  const orHtml = q.internalChoice
    ? `<div class="or-divider">— OR / अथवा —</div>
       <div lang="en">${renderRichMathHtml(q.internalChoice.stem?.en, 'en', 'western')}</div>
       <div class="q-stem-hi q-stem-hi-indent" lang="hi">${renderRichMathHtml(q.internalChoice.stem?.hi, 'hi', numeralMode)}</div>`
    : '';

  return `<article class="q-block" data-qid="${escapeHtml(q.id)}">
    <div class="q-head-line">
      <div lang="en"><span class="q-num">${numEn}</span>${renderRichMathHtml(q.stem?.en, 'en', 'western')}</div>
      <span class="q-marks-tag">${marksBadge}</span>
    </div>
    ${renderOptions(q.options, 'en', 'western')}
    <div class="q-stem-hi q-stem-hi-indent" lang="hi">${renderRichMathHtml(q.stem?.hi, 'hi', numeralMode)}</div>
    ${renderOptions(q.options, 'hi', numeralMode)}
    ${diagramsHtml}
    ${orHtml}
  </article>`;
}

/* ================= MODE B: TEXTBOOK / STUDY NOTES ================= */
function renderStudyNotesSheetHtml(paper, branding) {
  const { metadata: m, sections = [], settings = {} } = paper;
  const numeralMode = settings.numeralMode || 'western';
  const sizeClass = settings.paperSize === 'Legal' ? 'legal-size' : '';

  const notesSections = sections
    .map((sec, sIdx) => {
      const chapNum = `5.${sIdx + 1}`;
      const itemsHtml = (sec.questions || [])
        .map((q) => {
          const diag = renderDiagramBlock(q.diagrams, settings);
          const ansEn = q.markingScheme?.answer?.en || '';
          const ansHi = q.markingScheme?.answer?.hi || '';
          return `<div class="notes-topic-card">
            <div lang="en" style="font-weight:700;margin-bottom:3px;">${renderRichMathHtml(q.stem?.en, 'en', 'western')}</div>
            <div lang="hi" style="color:#334155;margin-bottom:6px;">${renderRichMathHtml(q.stem?.hi, 'hi', numeralMode)}</div>
            ${diag}
            <div class="callout-amber">
              <div class="callout-title">Important Facts / महत्वपूर्ण तथ्य — ${escapeHtml(q.ncertChapterRef || 'NCERT Core Concept')}</div>
              <div lang="en"><strong>Key Takeaway:</strong> ${renderRichMathHtml(ansEn, 'en', 'western')}</div>
              <div lang="hi"><strong>मुख्य बिंदु:</strong> ${renderRichMathHtml(ansHi, 'hi', numeralMode)}</div>
            </div>
          </div>`;
        })
        .join('');

      return `<section class="notes-section">
        <div class="notes-heading-green">
          <span class="notes-sec-badge">${chapNum}</span>
          <div>
            <div lang="en">${escapeHtml(sec.title?.en)}</div>
            <div lang="hi" style="font-size:9.5pt;color:#166534;">${escapeHtml(sec.title?.hi)}</div>
          </div>
        </div>
        ${itemsHtml}
      </section>`;
    })
    .join('');

  return `<div class="exam-sheet ${sizeClass}" id="printable-exam-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>NCERT STUDY NOTES / अध्ययन नोट्स</span>
        <span>${escapeHtml(m.classLevel)}</span>
        <span>${escapeHtml(m.academicSession)}</span>
      </div>
      <div class="sheet-title-en" lang="en">${escapeHtml(m.subject?.en)} — Comprehensive Bilingual Study Notes</div>
      <div class="sheet-title-hi" lang="hi">${escapeHtml(m.subject?.hi)} — संपूर्ण द्विभाषी अध्ययन नोट्स</div>
    </header>

    ${notesSections}

    <div class="notes-section" style="break-inside:avoid;">
      <div class="notes-heading-green">
        <span class="notes-sec-badge">5.${sections.length + 1}</span>
        <div>Quick Comparison Table / त्वरित तुलना सारणी</div>
      </div>
      <table class="clean-table">
        <thead>
          <tr><th>Topic / विषय</th><th>Key Formula / Principle (EN)</th><th>मुख्य सूत्र / सिद्धांत (HI)</th></tr>
        </thead>
        <tbody>
          <tr><td>Ohm's Law / ओम का नियम</td><td>$V = I \\times R$ (Constant $T$)</td><td lang="hi">$V = I \\times R$ (नियत ताप पर)</td></tr>
          <tr><td>Mirror Formula / दर्पण सूत्र</td><td>$\\frac{1}{f} = \\frac{1}{v} + \\frac{1}{u}$</td><td lang="hi">फोकस दूरी व प्रतिबिंब संबंध</td></tr>
          <tr><td>Stomatal Regulation / रंध्र नियंत्रण</td><td>Guard cell turgidity opens pore</td><td lang="hi">द्वार कोशिकाओं के फूलने से रंध्र खुलता है</td></tr>
        </tbody>
      </table>
    </div>

    <footer class="sheet-footer">
      <span>${escapeHtml(m.subject?.en)} • ${escapeHtml(m.classLevel)}</span>
      <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)} / ${formatNumber(1, numeralMode)}</span>
    </footer>
  </div>`;
}

/* ================= MODE C: WORKSHEET / LAB MANUAL ================= */
function renderWorksheetLabSheetHtml(paper, branding) {
  const { metadata: m, sections = [], settings = {} } = paper;
  const numeralMode = settings.numeralMode || 'western';
  const sizeClass = settings.paperSize === 'Legal' ? 'legal-size' : '';
  const allQuestions = sections.flatMap((s) => s.questions || []);
  const firstDiag = allQuestions.find((q) => q.diagrams?.length)?.diagrams || [];

  const blanksHtml = allQuestions
    .slice(0, 6)
    .map(
      (q, i) => `<div class="worksheet-blank-row">
        <div><strong>${i + 1}.</strong> <span lang="en">${renderRichMathHtml(q.stem?.en, 'en', 'western')}</span></div>
        <div class="q-stem-hi-indent" lang="hi">${renderRichMathHtml(q.stem?.hi, 'hi', numeralMode)}</div>
        <div class="blank-write-line">Ans / उत्तर: ________________________________________________________________________</div>
      </div>`
    )
    .join('');

  return `<div class="exam-sheet ${sizeClass}" id="printable-exam-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>WORKSHEET &amp; LAB MANUAL / कार्यपत्रक एवं प्रयोगशाला पुस्तिका</span>
        <span>${escapeHtml(m.classLevel)}</span>
      </div>
      <div class="sheet-title-en">${escapeHtml(m.subject?.en)} — Practical Activity &amp; Practice Sheet</div>
      <div class="sheet-sub-bar">
        <span>Student Name: ______________________</span>
        <span>Roll No: __________</span>
        <span>Date: ____/____/2026</span>
      </div>
    </header>

    <div class="lab-grid">
      <div class="lab-box">
        <strong>Aim / उद्देश्य:</strong> To verify core NCERT experimental laws and record bilingual observations for ${escapeHtml(m.subject?.en)}.
      </div>
      <div class="lab-box">
        <strong>Apparatus / उपकरण:</strong> Standard NCERT Lab Kit, Battery Eliminator, Ammeter (A), Voltmeter (V), Connecting Wires, Graph Sheet.
      </div>
    </div>

    ${renderDiagramBlock(firstDiag, settings)}

    <h4 style="margin:10px 0 4px;">Observation Table / प्रेक्षण सारणी</h4>
    <table class="clean-table">
      <thead>
        <tr><th style="width:55px;">S.No.</th><th>Trial Input / मापित मान 1</th><th>Observed Output / प्रेक्षित मान 2</th><th>Calculated Result / परिणाम</th><th>Remarks / टिप्पणी</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td></td><td></td><td></td><td></td></tr>
        <tr><td>2</td><td></td><td></td><td></td><td></td></tr>
        <tr><td>3</td><td></td><td></td><td></td><td></td></tr>
      </tbody>
    </table>

    <h4 style="margin:14px 0 6px;">Fill-in-the-Blanks &amp; Short Practice / रिक्त स्थान एवं अभ्यास</h4>
    ${blanksHtml}

    <footer class="sheet-footer">
      <span>Teacher Signature / शिक्षक हस्ताक्षर: ______________</span>
      <span>Grade / ग्रेड: ________</span>
    </footer>
  </div>`;
}

/* ================= MODE D: CUSTOM FORMAT MODULAR BLOCKS ================= */
function renderCustomFormatSheetHtml(paper, branding, customBlocks = DEFAULT_CUSTOM_BLOCKS, featuredSvgHtml = '') {
  const { metadata: m, sections = [], settings = {} } = paper;
  const numeralMode = settings.numeralMode || 'western';
  const sizeClass = settings.paperSize === 'Legal' ? 'legal-size' : '';

  const renderedBlocks = customBlocks
    .filter((b) => b.enabled)
    .map((b) => {
      if (b.id === 'header') {
        return `<header class="sheet-header">
          <div class="sheet-meta-bar">
            <span>CUSTOM ACADEMIC FORMAT</span>
            <span>${escapeHtml(m.classLevel)}</span>
            <span>${escapeHtml(m.setCode)}</span>
          </div>
          <div class="sheet-title-en">${escapeHtml(m.title?.en)} — ${escapeHtml(m.subject?.en)}</div>
          <div class="sheet-title-hi" lang="hi">${escapeHtml(m.title?.hi)} — ${escapeHtml(m.subject?.hi)}</div>
        </header>`;
      }
      if (b.id === 'callout') {
        return `<div class="callout-amber" style="margin:10px 0;">
          <div class="callout-title">Key Formula &amp; Important Facts / प्रमुख सूत्र एवं महत्वपूर्ण तथ्य</div>
          <div lang="en">• Review SI units and draw clean vector diagrams before solving numericals.</div>
          <div lang="hi">• आंकिक प्रश्नों को हल करने से पहले SI मात्रक और स्वच्छ चित्र अवश्य बनाएँ।</div>
        </div>`;
      }
      if (b.id === 'svg') {
        const fallbackSvg = featuredSvgHtml || buildSvgFromTemplate('chronological-timeline', {}, { diagramId: 'custom-feat', colorMode: settings.diagramColorMode, langMode: settings.diagramLangMode });
        return `<figure class="diagram-figure">${fallbackSvg}<figcaption class="diagram-caption">Featured Vector Diagram / प्रमुख वेक्टर आरेख</figcaption></figure>`;
      }
      if (b.id === 'comparison') {
        return `<div style="margin:10px 0;break-inside:avoid;">
          <h4 style="margin:0 0 4px;">Comparison Table / तुलना सारणी</h4>
          <table class="clean-table">
            <thead><tr><th>Parameter / मानदंड</th><th>Concept A / अवधारणा A</th><th>Concept B / अवधारणा B</th></tr></thead>
            <tbody>
              <tr><td>Definition / परिभाषा</td><td>Series Circuit (श्रेणीक्रम)</td><td>Parallel Circuit (पार्श्वक्रम)</td></tr>
              <tr><td>Formula / सूत्र</td><td>$R_s = R_1 + R_2$</td><td>$\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}$</td></tr>
            </tbody>
          </table>
        </div>`;
      }
      if (b.id === 'questions') {
        let qNum = 0;
        return sections
          .map((sec) => {
            const qs = (sec.questions || [])
              .map((q) => {
                qNum += 1;
                return renderQuestionBlock(q, qNum, settings);
              })
              .join('');
            return `<div class="sheet-section-header"><div>${escapeHtml(sec.title?.en)} | <span lang="hi">${escapeHtml(sec.title?.hi)}</span></div><div>${sec.totalMarks} Marks</div></div>${qs}`;
          })
          .join('');
      }
      return '';
    })
    .join('');

  return `<div class="exam-sheet ${sizeClass}" id="printable-exam-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    ${renderedBlocks}
    <footer class="sheet-footer">
      <span>Custom School Template • ${escapeHtml(m.subjectCode)}</span>
      <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)}</span>
    </footer>
  </div>`;
}

/* ================= MODE A: CBSE/BOARD EXAM PAPER ================= */
export function renderQuestionPaperSheetHtml(paper, opts = {}) {
  const docMode = opts.docMode || 'exam';
  const branding = opts.branding || DEFAULT_BRANDING;

  if (docMode === 'notes') return renderStudyNotesSheetHtml(paper, branding);
  if (docMode === 'worksheet') return renderWorksheetLabSheetHtml(paper, branding);
  if (docMode === 'custom') return renderCustomFormatSheetHtml(paper, branding, opts.customBlocks, opts.featuredSvgHtml);

  const { metadata: m, sections = [], settings = {} } = paper;
  const layoutMode = settings.layoutMode || 'stacked';
  const numeralMode = settings.numeralMode || 'western';
  const dur = formatDurationBilingual(Number(m.durationMinutes) || 60, numeralMode);
  const sizeClass = settings.paperSize === 'Legal' ? 'legal-size' : '';

  const showEn = layoutMode !== 'single-hi';
  const showHi = layoutMode !== 'single-en';

  const instructionsHtml = Array.isArray(m.instructions) && m.instructions.length > 0
    ? `<section class="instructions-box">
        <strong>${showEn && showHi ? 'General Instructions / सामान्य निर्देश:' : showEn ? 'General Instructions:' : 'सामान्य निर्देश:'}</strong>
        <ul>
          ${m.instructions
            .map((inst) => {
              const parts = [];
              if (showEn) parts.push(`<span lang="en">${renderRichMathHtml(inst.en, 'en', 'western')}</span>`);
              if (showHi) parts.push(`<span lang="hi">${renderRichMathHtml(inst.hi, 'hi', numeralMode)}</span>`);
              return `<li>${parts.join('<br>')}</li>`;
            })
            .join('')}
        </ul>
      </section>`
    : '';

  let qCounter = 0;
  const sectionsHtml = sections
    .map((sec) => {
      const titleParts = [];
      if (showEn) titleParts.push(`<span lang="en">${escapeHtml(sec.title?.en)}</span>`);
      if (showHi) titleParts.push(`<span lang="hi">${escapeHtml(sec.title?.hi)}</span>`);
      const qHtml = (sec.questions || [])
        .map((q) => {
          qCounter += 1;
          return renderQuestionBlock(q, qCounter, settings);
        })
        .join('');
      return `
        <div class="sheet-section-header">
          <div>${titleParts.join(' &nbsp;|&nbsp; ')}</div>
          <div>${formatNumber(sec.totalMarks, layoutMode === 'single-hi' ? numeralMode : 'western')} Marks</div>
        </div>
        ${qHtml}
      `;
    })
    .join('');

  const pageBreakClass = opts.pageBreakBefore ? 'print-page-break-before' : '';

  return `<div class="exam-sheet ${sizeClass} ${pageBreakClass}" ${opts.isBundleItem ? '' : 'id="printable-exam-sheet"'}>
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>Code: ${escapeHtml(m.subjectCode)}</span>
        <span>${escapeHtml(m.board)} (${escapeHtml(m.academicSession)})</span>
        <span>${escapeHtml(m.setCode)}</span>
      </div>
      ${showEn ? `<div class="sheet-title-en" lang="en">${escapeHtml(m.title?.en)} — ${escapeHtml(m.subject?.en)}</div>` : ''}
      ${showHi ? `<div class="sheet-title-hi" lang="hi">${escapeHtml(m.title?.hi)} — ${escapeHtml(m.subject?.hi)}</div>` : ''}
      <div class="sheet-sub-bar">
        <span>${escapeHtml(m.classLevel)}</span>
        <span>${showEn ? `Time: ${dur.en}` : ''}${showEn && showHi ? ' / ' : ''}${showHi ? `समय: ${dur.hi}` : ''}</span>
        <span>${showEn ? `Max Marks: ${m.maxMarks}` : ''}${showEn && showHi ? ' / ' : ''}${showHi ? `अधिकतम अंक: ${formatNumber(m.maxMarks, numeralMode)}` : ''}</span>
      </div>
    </header>
    ${instructionsHtml}
    ${sectionsHtml}
    <footer class="sheet-footer">
      <span>${escapeHtml(m.subjectCode)} • ${escapeHtml(m.setCode)}</span>
      <span>${settings.showPtoFooter ? '[P.T.O. / कृपया पृष्ठ उलटिए]' : 'End of Question Paper'}</span>
    </footer>
  </div>`;
}

/* ================= DYNAMIC MASTER ANSWER KEY MATRIX & MARKING SCHEME ================= */
export function renderMarkingSchemeSheetHtml(activePaper, allSets = [], branding = DEFAULT_BRANDING) {
  const { metadata: m, sections = [], settings = {} } = activePaper;
  const numeralMode = settings.numeralMode || 'western';
  const setsList = allSets.length > 0 ? allSets : [activePaper];

  // Build Dynamic Master Answer Key Matrix across ALL generated sets (Set-A .. Set-Z)
  const maxQCount = Math.max(...setsList.map((sp) => (sp.sections || []).reduce((a, s) => a + (s.questions?.length || 0), 0)), 0);
  const flatBySet = setsList.map((sp) => (sp.sections || []).flatMap((s) => s.questions || []));

  const matrixHeaders = setsList.map((sp) => `<th class="num" style="text-align:center;">${escapeHtml(sp.metadata?.setCode || 'SET')}</th>`).join('');
  const matrixRows = [];
  for (let i = 0; i < maxQCount; i++) {
    const cells = flatBySet
      .map((qs) => {
        const q = qs[i];
        if (!q) return '<td style="text-align:center;">—</td>';
        const ans = q.markingScheme?.answer?.en || '';
        const optMatch = ans.match(/\(([A-D])\)/);
        const shortAns = optMatch ? `(${optMatch[1]})` : ans.length > 26 ? `${ans.slice(0, 24)}…` : ans || `${q.marks}m`;
        return `<td style="text-align:center;font-weight:600;">${renderRichMathHtml(shortAns, 'en', 'western')}</td>`;
      })
      .join('');
    matrixRows.push(`<tr><td style="font-weight:700;">Q${i + 1}</td>${cells}</tr>`);
  }

  let qCounter = 0;
  const rows = [];
  for (const sec of sections) {
    for (const q of sec.questions || []) {
      qCounter += 1;
      const vps = q.markingScheme?.valuePoints || [];
      const vpList = vps.length
        ? vps
            .map(
              (vp) =>
                `<div style="margin-bottom:4px;">• <span lang="en">${renderRichMathHtml(vp.point?.en, 'en', 'western')}</span><br><span lang="hi" style="color:#475569;">${renderRichMathHtml(vp.point?.hi, 'hi', numeralMode)}</span> <strong>(${vp.marks})</strong></div>`
            )
            .join('')
        : '<em>No itemized value points defined.</em>';

      rows.push(`<tr>
        <td><strong>Q${qCounter}</strong><br><span style="font-size:8.5pt;color:#64748b;">Sec ${escapeHtml(sec.id)}</span></td>
        <td>
          <div lang="en"><strong>Ans:</strong> ${renderRichMathHtml(q.markingScheme?.answer?.en || '', 'en', 'western')}</div>
          <div lang="hi" style="color:#334155;"><strong>उत्तर:</strong> ${renderRichMathHtml(q.markingScheme?.answer?.hi || '', 'hi', numeralMode)}</div>
        </td>
        <td>${vpList}</td>
        <td class="num"><strong>${q.marks}</strong></td>
      </tr>`);
    }
  }

  return `<div class="exam-sheet" id="printable-marking-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>Code: ${escapeHtml(m.subjectCode)}</span>
        <span>MARKING SCHEME / अंक योजना</span>
        <span>Active: ${escapeHtml(m.setCode)} (${setsList.length} Set${setsList.length > 1 ? 's' : ''})</span>
      </div>
      <div class="sheet-title-en">${escapeHtml(m.subject?.en)} (${escapeHtml(m.classLevel)}) — Master Key &amp; Value Points</div>
      <div class="sheet-title-hi" lang="hi">${escapeHtml(m.subject?.hi)} — आदर्श उत्तर कुंजी एवं मूल्य बिंदु (कुल अंक: ${formatNumber(m.maxMarks, numeralMode)})</div>
    </header>

    <h4 style="margin:8px 0 4px;">1. Dynamic Master Answer Key Matrix (${setsList.length} Generated Set${setsList.length > 1 ? 's' : ''})</h4>
    <div class="matrix-scroll-wrap">
      <table class="clean-table matrix-table">
        <thead><tr><th style="width:52px;">Q.No</th>${matrixHeaders}</tr></thead>
        <tbody>${matrixRows.join('')}</tbody>
      </table>
    </div>

    <h4 style="margin:14px 0 4px;">2. Step-by-Step Marking Scheme (${escapeHtml(m.setCode)})</h4>
    <table class="clean-table">
      <thead>
        <tr>
          <th style="width:65px;">Q.No</th>
          <th style="width:28%;">Expected Answer / उत्तर</th>
          <th>Value Points &amp; Step Marking / मूल्य बिंदु</th>
          <th class="num" style="width:60px;">Marks</th>
        </tr>
      </thead>
      <tbody>${rows.join('')}</tbody>
    </table>
  </div>`;
}

/* ================= BLUEPRINT & RECONCILIATION ================= */

function buildBlueprintMiniBarChartSvg(title, entries, totalMarks, accentColor = '#1d4ed8') {
  if (!entries.length) return '';
  const rowH = 26;
  const h = Math.max(70, 34 + entries.length * rowH + 10);
  const maxW = 210;
  const x0 = 155;
  const bars = entries
    .map(([label, val], idx) => {
      const y = 32 + idx * rowH;
      const pct = totalMarks > 0 ? Math.round((val / totalMarks) * 100) : 0;
      const w = Math.max(4, Number(((pct / 100) * maxW).toFixed(1)));
      const shortLbl = label.length > 22 ? `${label.slice(0, 20)}…` : label;
      return `<text x="${x0 - 8}" y="${y + 13}" text-anchor="end" font-size="10" fill="#1e293b" font-family="Inter, sans-serif">${escapeHtml(shortLbl)}</text>
        <rect x="${x0}" y="${y + 2}" width="${maxW}" height="14" rx="3" fill="#f1f5f9" />
        <rect x="${x0}" y="${y + 2}" width="${w}" height="14" rx="3" fill="${accentColor}" />
        <text x="${x0 + maxW + 6}" y="${y + 13}" font-size="10" font-weight="700" fill="#0f172a" font-family="Inter, sans-serif">${val}m (${pct}%)</text>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 435 ${h}" style="width:100%;height:auto;border:1px solid #e2e8f0;border-radius:6px;background:#fff;">
    <text x="12" y="20" font-size="11" font-weight="700" fill="#0f172a" font-family="Inter, sans-serif">${escapeHtml(title)}</text>
    ${bars}
  </svg>`;
}

export function renderBlueprintSheetHtml(paper, branding = DEFAULT_BRANDING) {
  const validation = validateExamPaper(paper);
  const metrics = validation.metrics || computePaperMetrics(paper);

  const secRows = metrics.sectionSummaries
    .map(
      (s) => `<tr>
      <td><strong>Section ${escapeHtml(s.id)}</strong> — ${escapeHtml(s.title?.en)}</td>
      <td>${escapeHtml(s.questionType)}</td>
      <td class="num">${s.questionCount}</td>
      <td class="num">${s.computedMarks}</td>
      <td>${s.isReconciled ? '<span class="pill pill-ok">Matched</span>' : `<span class="pill pill-err">Declared ${s.declaredMarks}</span>`}</td>
    </tr>`
    )
    .join('');

  const chRows = Object.entries(metrics.chapterBreakdown)
    .map(([ch, mk]) => `<tr><td>${escapeHtml(ch)}</td><td class="num">${mk}</td><td class="num">${metrics.computedMaxMarks ? ((mk / metrics.computedMaxMarks) * 100).toFixed(1) : '0.0'}%</td></tr>`)
    .join('');

  const bloomRows = Object.entries(metrics.bloomBreakdown)
    .map(([bl, mk]) => `<tr><td>${escapeHtml(bl)}</td><td class="num">${mk}</td><td class="num">${metrics.computedMaxMarks ? ((mk / metrics.computedMaxMarks) * 100).toFixed(1) : '0.0'}%</td></tr>`)
    .join('');

  return `<div class="exam-sheet" id="printable-blueprint-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>Code: ${escapeHtml(paper.metadata?.subjectCode)}</span>
        <span>EXAM BLUEPRINT / प्रश्न पत्र रूपरेखा</span>
        <span>${escapeHtml(paper.metadata?.setCode)}</span>
      </div>
      <div class="sheet-title-en">${escapeHtml(paper.metadata?.subject?.en)} — Blueprint &amp; Weightage Summary</div>
      <div class="sheet-sub-bar">
        <span>Total Questions: ${metrics.totalQuestions}</span>
        <span>Computed Marks: ${metrics.computedMaxMarks}</span>
        <span>Declared Max Marks: ${metrics.declaredMaxMarks}</span>
      </div>
    </header>

    <h4 style="margin:12px 0 4px;">1. Section-Wise Distribution</h4>
    <table class="clean-table">
      <thead><tr><th>Section</th><th>Type</th><th class="num">Questions</th><th class="num">Marks</th><th>Status</th></tr></thead>
      <tbody>${secRows}</tbody>
    </table>

    <h4 style="margin:14px 0 4px;">2. NCERT Chapter Weightage</h4>
    <table class="clean-table">
      <thead><tr><th>NCERT Chapter</th><th class="num">Marks</th><th class="num">Weightage %</th></tr></thead>
      <tbody>${chRows}</tbody>
    </table>

    <h4 style="margin:14px 0 4px;">3. Cognitive (Bloom's Taxonomy) Weightage</h4>
    <table class="clean-table">
      <thead><tr><th>Cognitive Level</th><th class="num">Marks</th><th class="num">Weightage %</th></tr></thead>
      <tbody>${bloomRows}</tbody>
    </table>

    <h4 style="margin:14px 0 6px;">4. Visual Weightage Charts (Live Auto-Synced)</h4>
    <div class="form-grid-2" style="break-inside:avoid;">
      <div>${buildBlueprintMiniBarChartSvg('Chapter-Wise Weightage', Object.entries(metrics.chapterBreakdown), metrics.computedMaxMarks, '#1d4ed8')}</div>
      <div>${buildBlueprintMiniBarChartSvg("Bloom's Taxonomy Distribution", Object.entries(metrics.bloomBreakdown), metrics.computedMaxMarks, '#15803d')}</div>
    </div>
  </div>`;
}

/* ================= 1-CLICK OMR BUBBLE SHEET GENERATOR ================= */
export function countPaperMcqs(paper) {
  let count = 0;
  for (const sec of paper?.sections || []) {
    for (const q of sec.questions || []) {
      if (q.type === 'MCQ' || q.type === 'AssertionReason' || (Array.isArray(q.options) && q.options.length >= 2)) {
        count += 1;
      }
    }
  }
  return count;
}

export function renderOmrSheetHtml(paper, opts = {}) {
  const branding = opts.branding || DEFAULT_BRANDING;
  const detectedMcqs = countPaperMcqs(paper);
  const totalBubbles = Math.max(1, Number(opts.overrideCount) || detectedMcqs || 20);
  const setCount = Math.max(5, Math.min(26, Number(opts.setCount) || 5));
  const setLetters = Array.from({ length: Math.min(setCount, 8) }, (_, i) => String.fromCharCode(65 + i));

  const rollCols = Array.from({ length: 6 }, (_, c) => {
    const digits = Array.from({ length: 10 }, (__, d) => `<span class="omr-bubble omr-bubble-sm">${d}</span>`).join('');
    return `<div class="omr-roll-col"><div class="omr-roll-box"></div>${digits}</div>`;
  }).join('');

  const qRows = Array.from({ length: totalBubbles }, (_, idx) => {
    const n = idx + 1;
    return `<div class="omr-q-row">
      <span class="omr-q-num">${String(n).padStart(2, '0')}</span>
      <span class="omr-bubble">A</span>
      <span class="omr-bubble">B</span>
      <span class="omr-bubble">C</span>
      <span class="omr-bubble">D</span>
    </div>`;
  }).join('');

  return `<div class="exam-sheet" id="printable-omr-sheet">
    ${renderWatermarkLayer(branding)}
    ${renderBrandingBanner(branding)}
    <header class="sheet-header">
      <div class="sheet-meta-bar">
        <span>OMR ANSWER SHEET / ओएमआर उत्तर पत्रक</span>
        <span>${escapeHtml(paper.metadata?.subject?.en)} (${escapeHtml(paper.metadata?.subjectCode)})</span>
        <span>MCQs: ${totalBubbles}</span>
      </div>
      <div class="sheet-title-en">OPTICAL MARK RECOGNITION (OMR) RESPONSE SHEET</div>
      <div style="font-size:8.5pt;color:#374151;">Use Blue/Black Ballpoint Pen only. Darken the circle completely. / केवल नीले या काले बॉल पेन से गोले को पूरा भरें।</div>
    </header>

    <div class="omr-top-grid">
      <div class="omr-meta-box">
        <div class="omr-field-line"><strong>Student Name / विद्यार्थी का नाम:</strong> ___________________________</div>
        <div class="omr-field-line"><strong>Class &amp; Section / कक्षा:</strong> ${escapeHtml(paper.metadata?.classLevel)} &nbsp;&nbsp; <strong>Date:</strong> ____/____/2026</div>
        <div class="omr-field-line" style="margin-top:8px;">
          <strong>Question Paper Set / प्रश्न पत्र सेट:</strong>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:5px;">
            ${setLetters.map((ltr) => `<span class="omr-bubble">${ltr}</span>`).join('')}
          </div>
        </div>
        <div class="omr-field-line" style="margin-top:14px;display:flex;justify-content:space-between;">
          <span>Candidate Sign: ____________</span>
          <span>Invigilator Sign: ____________</span>
        </div>
      </div>

      <div class="omr-roll-box-wrap">
        <div style="font-size:8.5pt;font-weight:700;text-align:center;margin-bottom:4px;">ROLL NUMBER / अनुक्रमांक</div>
        <div class="omr-roll-grid">${rollCols}</div>
      </div>
    </div>

    <div class="omr-section-title">RESPONSE GRID / उत्तर खण्ड (Q1 – Q${totalBubbles})</div>
    <div class="omr-responses-grid">${qRows}</div>
  </div>`;
}

export function renderAllSetsBundleHtml(allSets, opts = {}) {
  return allSets
    .map((sp, idx) =>
      renderQuestionPaperSheetHtml(sp, {
        ...opts,
        docMode: 'exam',
        isBundleItem: true,
        pageBreakBefore: idx > 0
      })
    )
    .join('');
}

export function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function exportProjectJson(paper) {
  const safeName = (paper.metadata?.subject?.en || 'exam-paper').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadTextFile(`${safeName}-${paper.metadata?.setCode || 'setA'}.ncert.json`, JSON.stringify(paper, null, 2), 'application/json');
}

export function exportSchoolTemplateJson(branding, customBlocks) {
  const payload = {
    schema: 'ncert-school-template-v1',
    branding,
    customBlocks
  };
  downloadTextFile('school-custom-template.json', JSON.stringify(payload, null, 2), 'application/json');
}

export function exportStandaloneSvg(svgMarkup, baseName = 'ncert-diagram') {
  const clean = sanitizeSvg(svgMarkup);
  if (!clean.safe) throw new Error('SVG failed sanitization check.');
  downloadTextFile(`${baseName}.svg`, clean.svg, 'image/svg+xml;charset=utf-8');
}
