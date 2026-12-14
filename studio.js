/**
 * Universal Bilingual Academic Publishing & SVG Studio — Main Controller
 * Connects:
 * - 4 Document Modes (CBSE Exam, Textbook Study Notes, Worksheet/Lab, Custom Format Builder)
 * - School/Coaching Branding & Diagonal Watermark Modal
 * - Dynamic Multi-Set Engine (Set-A up to Set-Z) + Bulk Generate + Print All Sets Bundle PDF
 * - AI Magic Paste & Multimodal OCR Dropzone (POST /api/generate-paper + smart client fallback)
 * - Web Speech Voice Dictation (en-IN / hi-IN)
 * - 12 Parametric NCERT SVG Templates + Custom SVG XSS Sanitizer
 * - 1-Click OMR Bubble Sheet Generator
 */

import { PAPER_PRESETS } from '../data/ncert/presets.js';
import { reconcilePaperMarks, validateExamPaper } from '../schemas/paperSchema.js';
import { SVG_TEMPLATES, buildSvgFromTemplate } from '../engines/svg/builders.js';
import { sanitizeSvg, validateSvgInvariants } from '../engines/svg/sanitizer.js';
import { escapeHtml } from '../engines/bilingual/formatter.js';
import { buildMultiSetBundle, setIndexToCode } from '../engines/sets/multiSet.js';
import { PRO_BOOK_PRESETS, generateSmartProBook, renderProBookHtml } from '../engines/book/proBook.js';
import { downloadTextFile } from '../engines/pdf-export/exporter.js';
import {
  DEFAULT_BRANDING,
  DEFAULT_CUSTOM_BLOCKS,
  countPaperMcqs,
  exportProjectJson,
  exportSchoolTemplateJson,
  exportStandaloneSvg,
  renderAllSetsBundleHtml,
  renderBlueprintSheetHtml,
  renderMarkingSchemeSheetHtml,
  renderOmrSheetHtml,
  renderQuestionPaperSheetHtml
} from '../engines/pdf-export/exporter.js';

const STORAGE_KEY = 'ncert_universal_studio_state_v2';

const state = {
  activeTab: 'composer', // composer | svg | marking | blueprint | omr
  docMode: 'exam', // exam | notes | worksheet | custom
  paper: structuredClone(PAPER_PRESETS[0]),
  setCount: 1, // 1 to 26 (Set-A .. Set-Z)
  activeSetIndex: 0,
  branding: structuredClone(DEFAULT_BRANDING),
  customBlocks: structuredClone(DEFAULT_CUSTOM_BLOCKS),
  omrOverrideCount: null,
  ocrImageDataUrl: '',
  ocrImageMime: 'image/jpeg',
  isDictating: false,
  historyPast: [],
  historyFuture: [],
  proBook: {
    data: structuredClone(PRO_BOOK_PRESETS[0]),
    format: 'book', // book | cheatsheet | atlas | flashcards
    langMode: 'bilingual',
    colorMode: 'textbook-color',
    aiTopic: ''
  },
  svgStudio: {
    templateId: SVG_TEMPLATES[0].id,
    params: { ...SVG_TEMPLATES[0].defaultParams },
    colorMode: 'exam-print',
    langMode: 'bilingual',
    customSvgRaw: '',
    useCustom: false
  }
};

function showToast(msg) {
  const el = document.getElementById('studio-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

function saveToLocalStorage() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        paper: state.paper,
        docMode: state.docMode,
        setCount: state.setCount,
        branding: state.branding,
        customBlocks: state.customBlocks
      })
    );
  } catch {
    // Sandboxed iframe or private storage mode — safely ignored
  }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (parsed?.paper?.metadata && Array.isArray(parsed.paper.sections)) {
      state.paper = parsed.paper;
      if (parsed.docMode) state.docMode = parsed.docMode;
      if (parsed.setCount >= 1 && parsed.setCount <= 26) state.setCount = parsed.setCount;
      if (parsed.branding) state.branding = { ...DEFAULT_BRANDING, ...parsed.branding };
      if (Array.isArray(parsed.customBlocks) && parsed.customBlocks.length) state.customBlocks = parsed.customBlocks;
      return true;
    }
  } catch {
    // Ignore storage read failure
  }
  return false;
}

function getAllGeneratedSets() {
  return buildMultiSetBundle(state.paper, state.setCount);
}

function getActiveSetPaper() {
  const sets = getAllGeneratedSets();
  const idx = Math.max(0, Math.min(sets.length - 1, state.activeSetIndex));
  return sets[idx] || state.paper;
}

function commitPaperChange(mutator, toastMessage = '') {
  state.historyPast.push(structuredClone(state.paper));
  if (state.historyPast.length > 40) state.historyPast.shift();
  state.historyFuture = [];
  mutator(state.paper);
  saveToLocalStorage();
  renderAll();
  if (toastMessage) showToast(toastMessage);
}

function undo() {
  if (state.historyPast.length === 0) return;
  state.historyFuture.push(structuredClone(state.paper));
  state.paper = state.historyPast.pop();
  saveToLocalStorage();
  renderAll();
  showToast('Undid last change');
}

function redo() {
  if (state.historyFuture.length === 0) return;
  state.historyPast.push(structuredClone(state.paper));
  state.paper = state.historyFuture.pop();
  saveToLocalStorage();
  renderAll();
  showToast('Redid change');
}

function updateHeaderStatus() {
  const validation = validateExamPaper(state.paper);
  const pillMarks = document.getElementById('pill-marks-status');
  const pillValid = document.getElementById('pill-valid-status');
  const btnUndo = document.getElementById('btn-undo');
  const btnRedo = document.getElementById('btn-redo');
  const modeSel = document.getElementById('select-doc-mode');

  if (modeSel) modeSel.value = state.docMode;
  if (btnUndo) btnUndo.disabled = state.historyPast.length === 0;
  if (btnRedo) btnRedo.disabled = state.historyFuture.length === 0;

  if (pillMarks && validation.metrics) {
    const m = validation.metrics;
    pillMarks.className = `pill ${m.isTotalReconciled ? 'pill-ok' : 'pill-err'}`;
    pillMarks.textContent = m.isTotalReconciled
      ? `Marks: ${m.computedMaxMarks}/${m.declaredMaxMarks}`
      : `Mismatch: ${m.computedMaxMarks} vs ${m.declaredMaxMarks}`;
  }

  if (pillValid) {
    pillValid.className = `pill ${validation.valid ? 'pill-ok' : 'pill-err'}`;
    pillValid.textContent = validation.valid
      ? `Valid (${validation.metrics?.totalQuestions || 0} Qs • ${state.setCount} Set${state.setCount > 1 ? 's' : ''})`
      : `${validation.errors.length} Issue(s)`;
  }

  return validation;
}

function renderMultiSetBar() {
  const bar = document.getElementById('multi-set-bar');
  if (!bar) return;

  const pills = [];
  for (let i = 0; i < state.setCount; i++) {
    const code = setIndexToCode(i);
    pills.push(
      `<button type="button" class="set-pill ${state.activeSetIndex === i ? 'active' : ''}" data-action="select-set" data-setidx="${i}">${code}</button>`
    );
  }

  bar.innerHTML = `
    <div class="set-pills-scroll">
      <span style="font-size:11.5px;font-weight:700;color:#334155;">Sets:</span>
      ${pills.join('')}
      ${state.setCount === 1 ? '<button type="button" class="btn btn-sm btn-accent" data-action="add-set">🎲 Generate Set-B</button>' : state.setCount < 26 ? '<button type="button" class="btn btn-sm btn-primary" data-action="add-set">+ Add Set</button>' : ''}
      ${state.setCount > 1 ? '<button type="button" class="btn btn-sm btn-danger" data-action="reset-sets" title="Reset back to Set-A only">Reset</button>' : ''}
    </div>
    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
      <label style="font-size:11.5px;font-weight:600;color:#334155;">Bulk Sets (1–26):
        <input type="number" id="input-bulk-sets" min="1" max="26" value="${state.setCount}" class="input" style="width:58px;display:inline-block;padding:2px 6px;" />
      </label>
      <button type="button" class="btn btn-sm" data-action="bulk-generate-sets">🎲 Generate</button>
    </div>
  `;
}

function renderCustomBlockBuilder() {
  if (state.docMode !== 'custom') return '';
  const rows = state.customBlocks
    .map(
      (b, idx) => `<div class="custom-block-row">
      <label style="display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;cursor:pointer;">
        <input type="checkbox" data-bind="custom-block-toggle" data-bidx="${idx}" ${b.enabled ? 'checked' : ''} />
        ${escapeHtml(b.label)}
      </label>
      <div style="display:flex;gap:4px;">
        <button type="button" class="btn btn-sm" data-action="move-block-up" data-bidx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn btn-sm" data-action="move-block-down" data-bidx="${idx}" ${idx === state.customBlocks.length - 1 ? 'disabled' : ''}>↓</button>
      </div>
    </div>`
    )
    .join('');

  return `<div style="background:#f5f3ff;border:1px solid #c4b5fd;border-radius:9px;padding:10px;margin-bottom:12px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
      <strong style="font-size:12.5px;color:#5b21b6;">✨ Custom Format Block Builder</strong>
      <button type="button" class="btn btn-sm btn-accent" data-action="export-school-template">Save School Template JSON</button>
    </div>
    ${rows}
  </div>`;
}

function renderComposerEditor(validation) {
  const host = document.getElementById('composer-editor-body');
  if (!host) return;
  const p = state.paper;
  const m = p.metadata;
  const s = p.settings;

  const presetOptions = PAPER_PRESETS.map(
    (pr) => `<option value="${escapeHtml(pr.id)}" ${p.id === pr.id ? 'selected' : ''}>${escapeHtml(pr.label)}</option>`
  ).join('');

  const validationHtml =
    validation.errors.length > 0
      ? `<div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:8px;padding:8px 10px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong style="color:#b91c1c;font-size:12px;">Validation Alerts (${validation.errors.length})</strong>
            <button type="button" class="btn btn-sm btn-primary" data-action="reconcile-marks">Auto-Reconcile Marks</button>
          </div>
          <ul class="validation-list">${validation.errors.map((e) => `<li class="validation-err">${escapeHtml(e.message)}</li>`).join('')}</ul>
        </div>`
      : '';

  const sectionsHtml = p.sections
    .map((sec, sIdx) => {
      const qCards = (sec.questions || [])
        .map((q, qIdx) => {
          const diagBadges = (q.diagrams || [])
            .map(
              (d, dIdx) =>
                `<span class="badge" style="display:inline-flex;align-items:center;gap:4px;margin-right:4px;">
                  SVG: ${escapeHtml(d.templateId || d.diagramId)}
                  <button type="button" class="btn btn-sm" style="padding:0 4px;border:none;background:transparent;" data-action="remove-diagram" data-sidx="${sIdx}" data-qidx="${qIdx}" data-didx="${dIdx}" aria-label="Remove diagram">×</button>
                </span>`
            )
            .join('');

          const optionsEditor =
            q.type === 'MCQ' || q.type === 'AssertionReason'
              ? `<div style="margin-top:8px;padding-top:6px;border-top:1px dashed #e2e8f0;">
                  <div class="field-label">Bilingual Options (A–D)</div>
                  ${(q.options || [])
                    .map(
                      (opt, oIdx) => `
                    <div class="form-grid-2" style="margin-bottom:5px;">
                      <input class="input" data-bind="opt-en" data-sidx="${sIdx}" data-qidx="${qIdx}" data-oidx="${oIdx}" value="${escapeHtml(opt.text?.en || '')}" placeholder="(${opt.key}) English" />
                      <input class="input" lang="hi" data-bind="opt-hi" data-sidx="${sIdx}" data-qidx="${qIdx}" data-oidx="${oIdx}" value="${escapeHtml(opt.text?.hi || '')}" placeholder="(${opt.key}) हिंदी" />
                    </div>`
                    )
                    .join('')}
                </div>`
              : '';

          return `<div class="q-editor-card">
            <div class="q-editor-head">
              <div>
                <span class="badge">${escapeHtml(q.id)}</span>
                <span class="badge" style="background:#eff6ff;color:#1d4ed8;">${escapeHtml(q.type)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <label style="font-size:11.5px;font-weight:600;">Marks:
                  <input type="number" min="1" max="20" step="0.5" class="input" style="width:60px;display:inline-block;padding:3px 6px;" data-bind="q-marks" data-sidx="${sIdx}" data-qidx="${qIdx}" value="${q.marks}" />
                </label>
                <button type="button" class="btn btn-sm" data-action="toggle-or" data-sidx="${sIdx}" data-qidx="${qIdx}">${q.internalChoice ? 'Remove OR' : '+ OR'}</button>
                <button type="button" class="btn btn-sm btn-danger" data-action="delete-question" data-sidx="${sIdx}" data-qidx="${qIdx}">Del</button>
              </div>
            </div>

            <div class="form-grid-2" style="margin-bottom:6px;">
              <div>
                <label class="field-label">NCERT Chapter</label>
                <input class="input" data-bind="q-chapter" data-sidx="${sIdx}" data-qidx="${qIdx}" value="${escapeHtml(q.ncertChapterRef || '')}" />
              </div>
              <div>
                <label class="field-label">Bloom Level</label>
                <select class="select" data-bind="q-bloom" data-sidx="${sIdx}" data-qidx="${qIdx}">
                  ${['Remembering', 'Understanding', 'Applying', 'Analyzing', 'Evaluating'].map((b) => `<option value="${b}" ${q.bloomLevel === b ? 'selected' : ''}>${b}</option>`).join('')}
                </select>
              </div>
            </div>

            <div style="margin-bottom:6px;">
              <label class="field-label">Question Stem (English — supports $LaTeX$ &amp; $\\ce{H2O}$)</label>
              <textarea class="textarea" data-bind="q-stem-en" data-sidx="${sIdx}" data-qidx="${qIdx}">${escapeHtml(q.stem?.en || '')}</textarea>
            </div>
            <div>
              <label class="field-label">प्रश्न (हिंदी देवनागरी — UTF-8)</label>
              <textarea class="textarea" lang="hi" data-bind="q-stem-hi" data-sidx="${sIdx}" data-qidx="${qIdx}">${escapeHtml(q.stem?.hi || '')}</textarea>
            </div>
            ${optionsEditor}
            ${
              q.internalChoice
                ? `<div style="margin-top:8px;padding:8px;background:#f8fafc;border-radius:6px;border:1px dashed #94a3b8;">
                    <div class="field-label">Internal Choice (OR / अथवा)</div>
                    <textarea class="textarea" style="min-height:48px;margin-bottom:5px;" data-bind="q-or-en" data-sidx="${sIdx}" data-qidx="${qIdx}" placeholder="OR Question (English)">${escapeHtml(q.internalChoice.stem?.en || '')}</textarea>
                    <textarea class="textarea" lang="hi" style="min-height:48px;" data-bind="q-or-hi" data-sidx="${sIdx}" data-qidx="${qIdx}" placeholder="अथवा प्रश्न (हिंदी)">${escapeHtml(q.internalChoice.stem?.hi || '')}</textarea>
                  </div>`
                : ''
            }
            <div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <div>${diagBadges || '<span style="font-size:11px;color:#64748b;">No SVG diagram attached</span>'}</div>
              <button type="button" class="btn btn-sm" data-action="open-svg-for-q" data-sidx="${sIdx}" data-qidx="${qIdx}">+ Attach SVG</button>
            </div>
          </div>`;
        })
        .join('');

      return `<div class="section-card">
        <div class="section-card-head">
          <div>
            <strong>Section ${escapeHtml(sec.id)}</strong>
            <span style="font-size:12px;color:#475569;">(${sec.questions.length} Qs • ${sec.totalMarks} Marks)</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-question" data-sidx="${sIdx}">+ Add Question</button>
        </div>
        ${qCards}
      </div>`;
    })
    .join('');

  host.innerHTML = `
    ${validationHtml}
    ${renderCustomBlockBuilder()}
    <div style="margin-bottom:10px;">
      <label class="field-label">Load NCERT / CBSE Sample Preset</label>
      <div style="display:flex;gap:6px;">
        <select class="select" id="select-preset">${presetOptions}</select>
        <button type="button" class="btn" id="btn-load-preset">Load</button>
      </div>
    </div>

    <div class="form-grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Bilingual Layout Mode</label>
        <select class="select" data-bind="set-layoutMode">
          <option value="stacked" ${s.layoutMode === 'stacked' ? 'selected' : ''}>Stacked (CBSE Board)</option>
          <option value="two-column-parallel" ${s.layoutMode === 'two-column-parallel' ? 'selected' : ''}>Two-Column Parallel (EN | HI)</option>
          <option value="single-en" ${s.layoutMode === 'single-en' ? 'selected' : ''}>Single — English</option>
          <option value="single-hi" ${s.layoutMode === 'single-hi' ? 'selected' : ''}>Single — Hindi</option>
        </select>
      </div>
      <div>
        <label class="field-label">Page Size &amp; Numerals</label>
        <div style="display:flex;gap:6px;">
          <select class="select" data-bind="set-paperSize">
            <option value="A4" ${s.paperSize === 'A4' ? 'selected' : ''}>A4</option>
            <option value="Legal" ${s.paperSize === 'Legal' ? 'selected' : ''}>Legal</option>
          </select>
          <select class="select" data-bind="set-numeralMode">
            <option value="western" ${s.numeralMode === 'western' ? 'selected' : ''}>0–9</option>
            <option value="devanagari" ${s.numeralMode === 'devanagari' ? 'selected' : ''}>०–९</option>
          </select>
        </div>
      </div>
    </div>

    <div class="form-grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">SVG Ink Mode</label>
        <select class="select" data-bind="set-diagramColorMode">
          <option value="exam-print" ${s.diagramColorMode === 'exam-print' ? 'selected' : ''}>Exam Print (300 DPI Monochrome)</option>
          <option value="textbook-color" ${s.diagramColorMode === 'textbook-color' ? 'selected' : ''}>Textbook Color (WCAG AA)</option>
        </select>
      </div>
      <div>
        <label class="field-label">SVG Label Language</label>
        <select class="select" data-bind="set-diagramLangMode">
          <option value="bilingual" ${s.diagramLangMode === 'bilingual' ? 'selected' : ''}>Bilingual (EN + HI)</option>
          <option value="en" ${s.diagramLangMode === 'en' ? 'selected' : ''}>English Only</option>
          <option value="hi" ${s.diagramLangMode === 'hi' ? 'selected' : ''}>Hindi Only</option>
        </select>
      </div>
    </div>

    <details style="margin-bottom:12px;border:1px solid var(--border);border-radius:8px;padding:8px 10px;background:#f8fafc;">
      <summary style="font-weight:700;font-size:12.5px;cursor:pointer;">Paper Header &amp; Metadata</summary>
      <div class="form-grid-2" style="margin-top:8px;">
        <div><label class="field-label">Paper Title (EN)</label><input class="input" data-bind="meta-title-en" value="${escapeHtml(m.title?.en || '')}" /></div>
        <div><label class="field-label">शीर्षक (HI)</label><input class="input" lang="hi" data-bind="meta-title-hi" value="${escapeHtml(m.title?.hi || '')}" /></div>
        <div><label class="field-label">Subject (EN)</label><input class="input" data-bind="meta-subject-en" value="${escapeHtml(m.subject?.en || '')}" /></div>
        <div><label class="field-label">विषय (HI)</label><input class="input" lang="hi" data-bind="meta-subject-hi" value="${escapeHtml(m.subject?.hi || '')}" /></div>
        <div><label class="field-label">Class</label><input class="input" data-bind="meta-classLevel" value="${escapeHtml(m.classLevel || '')}" /></div>
        <div><label class="field-label">Subject Code / Session</label>
          <div style="display:flex;gap:6px;">
            <input class="input" data-bind="meta-subjectCode" value="${escapeHtml(m.subjectCode || '')}" />
            <input class="input" data-bind="meta-academicSession" value="${escapeHtml(m.academicSession || '')}" />
          </div>
        </div>
        <div><label class="field-label">Max Marks</label><input type="number" class="input" data-bind="meta-maxMarks" value="${m.maxMarks}" /></div>
        <div><label class="field-label">Duration (mins)</label><input type="number" class="input" data-bind="meta-durationMinutes" value="${m.durationMinutes}" /></div>
      </div>
    </details>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="font-size:13px;">Sections &amp; Questions (Base Set-A)</strong>
      <button type="button" class="btn btn-sm" data-action="add-section">+ New Section</button>
    </div>
    ${sectionsHtml}
  `;
}

function getCurrentStudioSvg() {
  const st = state.svgStudio;
  if (st.useCustom && st.customSvgRaw.trim()) {
    const clean = sanitizeSvg(st.customSvgRaw);
    return { svg: clean.svg, sanitized: clean, invariants: validateSvgInvariants(clean.svg, false) };
  }
  const svg = buildSvgFromTemplate(st.templateId, st.params, {
    diagramId: `studio-${st.templateId}`,
    colorMode: st.colorMode,
    langMode: st.langMode
  });
  return { svg, sanitized: { safe: true, stripped: [] }, invariants: validateSvgInvariants(svg, true) };
}

function renderSvgStudio() {
  const host = document.getElementById('svg-studio-panel');
  if (!host) return;
  const st = state.svgStudio;
  const activeTpl = SVG_TEMPLATES.find((t) => t.id === st.templateId) || SVG_TEMPLATES[0];
  const result = getCurrentStudioSvg();

  const tplCards = SVG_TEMPLATES.map(
    (t) => `<button type="button" class="tpl-card ${!st.useCustom && st.templateId === t.id ? 'active' : ''}" data-action="select-svg-tpl" data-tpl="${t.id}">
      <div class="tpl-subject">${escapeHtml(t.subject)}</div>
      <div class="tpl-name">${escapeHtml(t.name.en)}</div>
      <div class="tpl-name-hi" lang="hi">${escapeHtml(t.name.hi)}</div>
    </button>`
  ).join('');

  const paramControls = (activeTpl.paramSchema || [])
    .map(
      (ps) => `<div style="margin-bottom:8px;">
        <label class="field-label">${escapeHtml(ps.label)}: <strong>${st.params[ps.key]}</strong></label>
        <input type="range" min="${ps.min}" max="${ps.max}" step="${ps.step}" value="${st.params[ps.key]}" data-bind="svg-param" data-param="${ps.key}" style="width:100%;" />
      </div>`
    )
    .join('');

  const targetQOptions = [];
  state.paper.sections.forEach((sec, sIdx) => {
    sec.questions.forEach((q, qIdx) => {
      targetQOptions.push(`<option value="${sIdx}:${qIdx}">Sec ${escapeHtml(sec.id)} — ${escapeHtml(q.id)} (${q.marks}m)</option>`);
    });
  });

  const invBadge = result.invariants.valid
    ? '<span class="pill pill-ok">Pure Vector • 5 Standard Layers • XSS Safe</span>'
    : `<span class="pill pill-err">${escapeHtml(result.invariants.issues[0])}</span>`;

  host.innerHTML = `
    <div class="split-grid">
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">NCERT &amp; GS Parametric SVG Library</h3>
          <span class="badge">${SVG_TEMPLATES.length} Templates</span>
        </div>
        <div class="panel-body">
          <div class="template-list">${tplCards}</div>

          <div class="form-grid-2" style="margin-bottom:10px;">
            <div>
              <label class="field-label">Ink Mode</label>
              <select class="select" data-bind="svg-colorMode">
                <option value="exam-print" ${st.colorMode === 'exam-print' ? 'selected' : ''}>Exam Print (Monochrome)</option>
                <option value="textbook-color" ${st.colorMode === 'textbook-color' ? 'selected' : ''}>Textbook Color</option>
              </select>
            </div>
            <div>
              <label class="field-label">Label Layer</label>
              <select class="select" data-bind="svg-langMode">
                <option value="bilingual" ${st.langMode === 'bilingual' ? 'selected' : ''}>Bilingual (EN + HI)</option>
                <option value="en" ${st.langMode === 'en' ? 'selected' : ''}>English Layer</option>
                <option value="hi" ${st.langMode === 'hi' ? 'selected' : ''}>Hindi Layer</option>
              </select>
            </div>
          </div>

          <div style="background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:12px;">
            <div class="field-label" style="margin-bottom:6px;">Live Geometry Parameters</div>
            ${paramControls}
          </div>

          <details style="border:1px solid var(--border);border-radius:8px;padding:8px 10px;">
            <summary style="font-weight:700;font-size:12.5px;cursor:pointer;">Import &amp; Sanitize Custom SVG</summary>
            <textarea class="textarea" style="margin-top:8px;font-family:monospace;font-size:11.5px;" id="custom-svg-input" placeholder="<svg xmlns=&quot;http://www.w3.org/2000/svg&quot; viewBox=&quot;0 0 300 200&quot;>...</svg>">${escapeHtml(st.customSvgRaw)}</textarea>
            <div style="display:flex;gap:6px;margin-top:6px;">
              <button type="button" class="btn btn-sm btn-primary" data-action="apply-custom-svg">Sanitize &amp; Preview</button>
              <button type="button" class="btn btn-sm" data-action="clear-custom-svg">Use Parametric Template</button>
            </div>
          </details>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Vector Canvas &amp; Export</h3>
          ${invBadge}
        </div>
        <div class="panel-body">
          <div class="svg-canvas-box">${result.svg || '<span style="color:#b91c1c;">Invalid SVG markup</span>'}</div>
          ${
            result.sanitized.stripped.length > 0
              ? `<p style="font-size:12px;color:#b45309;margin:8px 0 0;">Sanitizer stripped unsafe elements: <strong>${escapeHtml(result.sanitized.stripped.join(', '))}</strong></p>`
              : ''
          }
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <select class="select" id="attach-target-q" style="width:auto;min-width:210px;">${targetQOptions.join('')}</select>
              <button type="button" class="btn btn-primary" data-action="attach-svg-to-q">Attach to Question</button>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn" data-action="copy-svg-code">Copy SVG</button>
              <button type="button" class="btn btn-dark" data-action="download-svg">Download .SVG</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBrandingModal() {
  const body = document.getElementById('branding-modal-body');
  if (!body) return;
  const b = state.branding;
  body.innerHTML = `
    <div style="margin-bottom:10px;">
      <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
        <input type="checkbox" id="brand-enabled" ${b.enabled ? 'checked' : ''} />
        Show School / Coaching Branding Banner on A4 Sheets
      </label>
    </div>
    <div class="form-grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Institute / School Name</label>
        <input class="input" id="brand-name" value="${escapeHtml(b.instituteName)}" />
      </div>
      <div>
        <label class="field-label">Subtitle / Affiliation</label>
        <input class="input" id="brand-sub" value="${escapeHtml(b.subtitle)}" />
      </div>
    </div>
    <div style="margin-bottom:12px;padding:10px;background:#f8fafc;border:1px solid var(--border);border-radius:8px;">
      <label class="field-label">School / Institute Logo</label>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <input type="file" id="file-brand-logo" accept="image/*" />
        <label style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:5px;">
          <input type="checkbox" id="brand-show-logo" ${b.showLogo ? 'checked' : ''} /> Display Logo
        </label>
        ${b.logoDataUrl ? `<img src="${b.logoDataUrl}" alt="Logo Preview" style="height:34px;border-radius:4px;border:1px solid #cbd5e1;" />` : ''}
      </div>
    </div>
    <div style="margin-bottom:14px;padding:10px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;">
      <label style="display:flex;align-items:center;gap:8px;font-weight:700;margin-bottom:6px;cursor:pointer;">
        <input type="checkbox" id="brand-wm-enabled" ${b.watermarkEnabled ? 'checked' : ''} />
        Enable Diagonal Background Watermark on A4 Print Pages
      </label>
      <input class="input" id="brand-wm-text" value="${escapeHtml(b.watermarkText)}" placeholder="CONFIDENTIAL • SAMPLE PAPER" />
    </div>
    <div style="display:flex;justify-content:flex-end;gap:8px;">
      <button type="button" class="btn btn-primary" data-action="save-branding">Apply Branding</button>
    </div>
  `;
}


function renderProBookEditor() {
  const host = document.getElementById('probook-editor-body');
  if (!host) return;
  const pb = state.proBook;
  const b = pb.data;
  const presetOpts = PRO_BOOK_PRESETS.map(
    (pr) => `<option value="${escapeHtml(pr.id)}" ${b.id === pr.id ? 'selected' : ''}>${escapeHtml(pr.label)}</option>`
  ).join('');

  host.innerHTML = `
    <div style="background:#f5f3ff;border:1px solid #c4b5fd;border-radius:9px;padding:10px;margin-bottom:12px;">
      <label class="field-label" style="color:#5b21b6;">✨ AI Pro Book Generator (Any NCERT / Board / UPSC / PCS Topic)</label>
      <textarea class="textarea" id="input-probook-topic" style="min-height:60px;margin-bottom:6px;" placeholder="e.g., Class 10 Light Reflection & Refraction, or Indian National Movement 1857–1947...">${escapeHtml(pb.aiTopic)}</textarea>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
        <button type="button" class="btn btn-sm" data-book-sample="Class 10 Light Reflection, Concave Mirror & Prism Optics">Optics</button>
        <button type="button" class="btn btn-sm" data-book-sample="Class 10 Biology Life Processes Stomata & Digestion">Biology</button>
        <button type="button" class="btn btn-sm" data-book-sample="Class 10 Mathematics Trigonometry & 3D Cylinder">Maths</button>
        <button type="button" class="btn btn-sm" data-book-sample="Indian National Movement History 1857 to 1947">History</button>
      </div>
      <button type="button" class="btn btn-accent" style="width:100%;justify-content:center;" data-action="ai-generate-probook">✨ Generate Complete Pro Book, Notes, Cheat Sheet &amp; Charts</button>
    </div>

    <div style="margin-bottom:10px;">
      <label class="field-label">Or Load Built-in Pro Book Preset</label>
      <div style="display:flex;gap:6px;">
        <select class="select" id="select-probook-preset">${presetOpts}</select>
        <button type="button" class="btn" data-action="load-probook-preset">Load</button>
      </div>
    </div>

    <div class="form-grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Book Language</label>
        <select class="select" data-bind="book-langMode">
          <option value="bilingual" ${pb.langMode === 'bilingual' ? 'selected' : ''}>Bilingual (EN + हिंदी)</option>
          <option value="en" ${pb.langMode === 'en' ? 'selected' : ''}>English Only</option>
          <option value="hi" ${pb.langMode === 'hi' ? 'selected' : ''}>हिंदी (Hindi Only)</option>
        </select>
      </div>
      <div>
        <label class="field-label">Visual Palette</label>
        <select class="select" data-bind="book-colorMode">
          <option value="textbook-color" ${pb.colorMode === 'textbook-color' ? 'selected' : ''}>Textbook Color (Pro)</option>
          <option value="exam-print" ${pb.colorMode === 'exam-print' ? 'selected' : ''}>Exam Print (Monochrome)</option>
        </select>
      </div>
    </div>

    <div class="form-grid-2" style="margin-bottom:10px;">
      <div>
        <label class="field-label">Chapter Number</label>
        <input class="input" data-bind="book-chapterNo" value="${escapeHtml(b.chapterNo || '')}" />
      </div>
      <div>
        <label class="field-label">Class / Exam Tag</label>
        <input class="input" data-bind="book-classTag" value="${escapeHtml(b.classTag || '')}" />
      </div>
      <div>
        <label class="field-label">Book Title (English)</label>
        <input class="input" data-bind="book-title-en" value="${escapeHtml(b.title?.en || '')}" />
      </div>
      <div>
        <label class="field-label">पुस्तक शीर्षक (हिंदी)</label>
        <input class="input" lang="hi" data-bind="book-title-hi" value="${escapeHtml(b.title?.hi || '')}" />
      </div>
    </div>

    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
      <button type="button" class="btn btn-sm btn-primary" data-action="book-add-section">+ Add Concept Section</button>
      <button type="button" class="btn btn-sm" data-action="book-add-formula">+ Add Formula</button>
      <button type="button" class="btn btn-sm" data-action="book-add-flashcard">+ Add Flashcard</button>
    </div>

    <div style="border-top:1px solid var(--border);padding-top:10px;">
      <div class="field-label">Concept Sections (${(b.sections || []).length})</div>
      ${(b.sections || [])
        .map(
          (sec, idx) => `<div style="border:1px solid var(--border);border-radius:7px;padding:8px;margin-bottom:8px;background:#f8fafc;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <strong style="font-size:12px;">${escapeHtml(sec.code)} — ${escapeHtml(sec.heading?.en)}</strong>
              <button type="button" class="btn btn-sm btn-danger" data-action="book-del-section" data-bsec="${idx}">Del</button>
            </div>
            <input class="input" style="margin-bottom:4px;" data-bind="book-sec-head-en" data-bsec="${idx}" value="${escapeHtml(sec.heading?.en || '')}" placeholder="Heading (EN)" />
            <input class="input" lang="hi" style="margin-bottom:4px;" data-bind="book-sec-head-hi" data-bsec="${idx}" value="${escapeHtml(sec.heading?.hi || '')}" placeholder="शीर्षक (HI)" />
            <textarea class="textarea" style="min-height:52px;margin-bottom:4px;" data-bind="book-sec-body-en" data-bsec="${idx}">${escapeHtml(sec.body?.en || '')}</textarea>
            <textarea class="textarea" lang="hi" style="min-height:52px;" data-bind="book-sec-body-hi" data-bsec="${idx}">${escapeHtml(sec.body?.hi || '')}</textarea>
          </div>`
        )
        .join('')}
    </div>
  `;
}

function renderActiveView() {
  const validation = updateHeaderStatus();
  const views = ['composer', 'svg', 'marking', 'blueprint', 'omr', 'probook'];
  document.getElementById('switch-exam-studio')?.classList.toggle('active', state.activeTab !== 'probook');
  document.getElementById('switch-book-studio')?.classList.toggle('active', state.activeTab === 'probook');
  views.forEach((v) => {
    const sec = document.getElementById(`view-${v}`);
    if (sec) sec.classList.toggle('hidden', state.activeTab !== v);
  });
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
  });

  const activeSetPaper = getActiveSetPaper();
  const allSets = getAllGeneratedSets();

  const modeLabels = {
    exam: `Live A4 Preview — CBSE/Board Exam Paper (${activeSetPaper.metadata.setCode})`,
    notes: 'Live A4 Preview — Textbook / Study Notes Mode',
    worksheet: 'Live A4 Preview — Worksheet / Lab Manual Mode',
    custom: 'Live A4 Preview — ✨ Custom Modular Format'
  };
  const modeLabelEl = document.getElementById('preview-mode-label');
  if (modeLabelEl) modeLabelEl.textContent = modeLabels[state.docMode] || modeLabels.exam;

  if (state.activeTab === 'composer') {
    renderMultiSetBar();
    renderComposerEditor(validation);
    const preview = document.getElementById('paper-preview-stage');
    if (preview) {
      preview.innerHTML = renderQuestionPaperSheetHtml(activeSetPaper, {
        docMode: state.docMode,
        branding: state.branding,
        customBlocks: state.customBlocks,
        featuredSvgHtml: getCurrentStudioSvg().svg
      });
    }
  } else if (state.activeTab === 'svg') {
    renderSvgStudio();
  } else if (state.activeTab === 'marking') {
    const host = document.getElementById('marking-preview-stage');
    if (host) host.innerHTML = renderMarkingSchemeSheetHtml(activeSetPaper, allSets, state.branding);
  } else if (state.activeTab === 'blueprint') {
    const host = document.getElementById('blueprint-preview-stage');
    if (host) host.innerHTML = renderBlueprintSheetHtml(state.paper, state.branding);
  } else if (state.activeTab === 'omr') {
    const detected = countPaperMcqs(state.paper);
    const countInp = document.getElementById('input-omr-count');
    if (countInp && !countInp.value) countInp.value = String(state.omrOverrideCount || detected || 20);
    const host = document.getElementById('omr-preview-stage');
    if (host) {
      host.innerHTML = renderOmrSheetHtml(activeSetPaper, {
        branding: state.branding,
        overrideCount: state.omrOverrideCount || detected || 20,
        setCount: state.setCount
      });
    }
  } else if (state.activeTab === 'probook') {
    renderProBookEditor();
    document.querySelectorAll('[data-book-format]').forEach((btn) => {
      btn.classList.toggle('btn-primary', btn.dataset.bookFormat === state.proBook.format);
    });
    const stage = document.getElementById('probook-preview-stage');
    if (stage) {
      stage.innerHTML = renderProBookHtml(state.proBook.data, {
        format: state.proBook.format,
        langMode: state.proBook.langMode,
        colorMode: state.proBook.colorMode,
        numeralMode: state.paper.settings?.numeralMode || 'western',
        branding: state.branding
      });
    }
  }
}

function renderAll() {
  renderActiveView();
}

/* ================= AI MAGIC PASTE + CLIENT-SIDE SMART FALLBACK ================= */
function autoMapDiagramFromText(text) {
  const low = String(text || '').toLowerCase();

  // 1. Ohm's Law with exact V and R extraction (e.g., "12V battery and 6Ω resistor" or "24V, 8 ohm")
  if (low.includes('ohm') || low.includes('resistor') || low.includes('circuit') || low.includes('volt') || low.includes('electricity')) {
    const vMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:v|volt|volts)\b/i);
    const rMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:Ω|ohm|ohms)/i);
    const voltage = vMatch ? Math.max(3, Math.min(36, Number(vMatch[1]))) : 12;
    const resistance = rMatch ? Math.max(2, Math.min(20, Number(rMatch[1]))) : 6;
    return {
      templateId: 'ohms-law-circuit',
      params: { voltage, resistance },
      caption: { en: `Auto-Mapped: Ohm's Law Circuit (V=${voltage}V, R=${resistance}Ω)`, hi: `स्वतः निर्मित: ओम नियम परिपथ (V=${voltage}V, R=${resistance}Ω)` }
    };
  }
  if (low.includes('concave') || low.includes('mirror') || low.includes('focal')) {
    return { templateId: 'concave-mirror-ray', params: { objectX: 110, focalLength: 75 }, caption: { en: 'Auto-Mapped: Concave Mirror Ray Diagram', hi: 'अवतल दर्पण किरण आरेख' } };
  }
  if (low.includes('prism') || low.includes('refraction')) {
    return { templateId: 'prism-refraction', params: { prismAngle: 60 }, caption: { en: 'Auto-Mapped: Glass Prism Refraction', hi: 'काँच के प्रिज्म से अपवर्तन' } };
  }
  if (low.includes('cylinder') || low.includes('mensuration')) {
    const rMatch = text.match(/r\s*=\s*(\d+)|radius\s*(?:of\s*)?(\d+)/i);
    const hMatch = text.match(/h\s*=\s*(\d+)|height\s*(?:of\s*)?(\d+)/i);
    const radius = rMatch ? Math.max(3, Math.min(14, Number(rMatch[1] || rMatch[2]))) : 7;
    const height = hMatch ? Math.max(6, Math.min(24, Number(hMatch[1] || hMatch[2]))) : 14;
    return { templateId: 'cylinder-3d', params: { radius, height }, caption: { en: `Cylinder (r=${radius}cm, h=${height}cm)`, hi: `बेलन (r=${radius}cm, h=${height}cm)` } };
  }
  if (low.includes('triangle') || low.includes('trig')) {
    return { templateId: 'right-triangle-trig', params: { base: 8, height: 6 }, caption: { en: 'Right Triangle ABC', hi: 'समकोण त्रिभुज ABC' } };
  }
  if (low.includes('benzene') || low.includes('carbon')) {
    return { templateId: 'benzene-ring', params: { showCircle: 1 }, caption: { en: 'Benzene Ring (C6H6)', hi: 'बेंजीन वलय' } };
  }
  if (low.includes('stomata') || low.includes('guard cell') || low.includes('leaf')) {
    return { templateId: 'stomata-biology', params: { poreWidth: 16 }, caption: { en: 'Open Stomatal Pore', hi: 'खुला रंध्र छिद्र' } };
  }
  if (low.includes('timeline') || low.includes('history') || low.includes('1947')) {
    return { templateId: 'chronological-timeline', params: { nodeCount: 5, spanPreset: 1 }, caption: { en: 'Chronological Timeline', hi: 'कालानुक्रमिक समय-रेखा' } };
  }
  if (low.includes('bar chart') || low.includes('gdp') || low.includes('economy')) {
    return { templateId: 'horizontal-bar-chart', params: { val1: 78, val2: 64, val3: 48, val4: 35 }, caption: { en: 'Horizontal Comparative Bar Chart', hi: 'तुलनात्मक बार चार्ट' } };
  }
  if (low.includes('flowchart') || low.includes('digestive') || low.includes('process')) {
    return { templateId: 'process-flowchart-4step', params: { processPreset: 1 }, caption: { en: '4-Step Process Flowchart', hi: '4-चरणीय प्रक्रिया आरेख' } };
  }

  // Fallback Custom SVG routed through XSS-Safe Sanitizer for uncatalogued concepts
  const rawCustom = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 150" role="img"><rect x="0" y="0" width="420" height="150" fill="#ffffff"/><rect x="20" y="30" width="110" height="70" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.6"/><text x="75" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Concept / Input</text><text x="75" y="78" text-anchor="middle" font-size="10" fill="#475569">अवधारणा</text><line x1="130" y1="65" x2="165" y2="65" stroke="#111827" stroke-width="1.8"/><rect x="165" y="30" width="110" height="70" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.6"/><text x="220" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Mechanism</text><text x="220" y="78" text-anchor="middle" font-size="10" fill="#475569">क्रियाविधि</text><line x1="275" y1="65" x2="310" y2="65" stroke="#111827" stroke-width="1.8"/><rect x="310" y="30" width="90" height="70" rx="8" fill="#dcfce7" stroke="#15803d" stroke-width="1.6"/><text x="355" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Outcome</text><text x="355" y="78" text-anchor="middle" font-size="10" fill="#475569">परिणाम</text></svg>`;
  const clean = sanitizeSvg(rawCustom);
  return {
    customSvg: clean.svg,
    caption: { en: 'AI Fallback Vector Schematic (XSS-Sanitized)', hi: 'AI कस्टम वेक्टर आरेख (सुरक्षित)' }
  };
}

function buildSmartPaperFromPrompt(promptText, hasOcrImage) {
  const low = String(promptText || '').toLowerCase();
  const mappedDiag = autoMapDiagramFromText(promptText);

  if (low.includes('history') || low.includes('social') || low.includes('timeline') || low.includes('bar chart')) {
    const paper = structuredClone(PAPER_PRESETS[0]);
    paper.id = 'ai-generated-sst';
    paper.metadata.subject = { en: 'Social Science', hi: 'सामाजिक विज्ञान' };
    paper.metadata.subjectCode = '087';
    paper.metadata.title = { en: 'AI GENERATED BILINGUAL ASSESSMENT', hi: 'द्विभाषी सामाजिक विज्ञान मूल्यांकन' };
    paper.sections = [
      {
        id: 'A',
        title: { en: 'Section A — Historical Chronology & Data Analysis', hi: 'खण्ड अ — ऐतिहासिक कालक्रम एवं आँकड़ा विश्लेषण' },
        questionType: 'SA',
        totalMarks: 6,
        questions: [
          {
            id: 'q-ai-sst-01',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'History: Indian National Movement',
            bloomLevel: 'Understanding',
            stem: {
              en: 'Study the chronological timeline below and briefly explain the historical significance of the 1857 Revolt and 1947 Independence.',
              hi: 'नीचे दी गई कालानुक्रमिक समय-रेखा का अध्ययन कीजिए तथा 1857 की क्रांति और 1947 की स्वतंत्रता का ऐतिहासिक महत्व संक्षेप में लिखिए।'
            },
            diagrams: [{ diagramId: 'diag-ai-timeline', templateId: 'chronological-timeline', params: { nodeCount: 5, spanPreset: 1 }, caption: { en: 'Fig 1: Indian History Timeline', hi: 'चित्र 1: भारतीय इतिहास समय-रेखा' } }],
            markingScheme: {
              answer: { en: '1857 marked the first organized uprising; 1947 ended colonial rule.', hi: '1857 प्रथम संगठित विद्रोह था; 1947 में भारत स्वतंत्र हुआ।' },
              valuePoints: [
                { point: { en: 'Historical significance of 1857 Revolt.', hi: '1857 की क्रांति का महत्व।' }, marks: 1.5 },
                { point: { en: 'Historical significance of 1947 Independence.', hi: '1947 की स्वतंत्रता का महत्व।' }, marks: 1.5 }
              ]
            }
          },
          {
            id: 'q-ai-sst-02',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Economics: Sectors of Indian Economy',
            bloomLevel: 'Analyzing',
            stem: {
              en: 'Analyze the comparative horizontal bar chart showing sectoral GDP share and explain why the Services sector leads modern growth.',
              hi: 'क्षेत्रवार योगदान दर्शाने वाले तुलनात्मक बार चार्ट का विश्लेषण कीजिए और बताइए कि आधुनिक विकास में सेवा क्षेत्र अग्रणी क्यों है।'
            },
            diagrams: [{ diagramId: 'diag-ai-bar', templateId: 'horizontal-bar-chart', params: { val1: 78, val2: 64, val3: 48, val4: 35 }, caption: { en: 'Fig 2: Sectoral Share Comparison', hi: 'चित्र 2: क्षेत्रवार तुलनात्मक बार चार्ट' } }],
            markingScheme: {
              answer: { en: 'Services (78%) leads due to IT, banking, transport, and education expansion.', hi: 'सेवा क्षेत्र (78%) आईटी, बैंकिंग, परिवहन और शिक्षा के विस्तार के कारण अग्रणी है।' },
              valuePoints: [{ point: { en: 'Correct reading of bar values and 2 reasons for service growth.', hi: 'बार चार्ट के मानों की सही पहचान और सेवा क्षेत्र की वृद्धि के 2 कारण।' }, marks: 3 }]
            }
          }
        ]
      }
    ];
    return reconcilePaperMarks(paper);
  }

  if (low.includes('math') || low.includes('trig') || low.includes('cylinder') || low.includes('circle')) {
    const paper = structuredClone(PAPER_PRESETS[1]);
    if (mappedDiag.templateId === 'cylinder-3d') {
      state.svgStudio.templateId = 'cylinder-3d';
      state.svgStudio.params = { ...mappedDiag.params };
    }
    return paper;
  }

  const paper = structuredClone(PAPER_PRESETS[0]);
  if (hasOcrImage) {
    paper.metadata.title = {
      en: 'EXTRACTED BILINGUAL PAPER (HANDWRITTEN NOTE OCR)',
      hi: 'हस्तलिखित नोट्स से निर्मित द्विभाषी प्रश्न पत्र'
    };
  }

  // Sync extracted Ohm's Law V/R sliders directly into the paper & SVG Studio!
  if (mappedDiag.templateId === 'ohms-law-circuit') {
    const { voltage, resistance } = mappedDiag.params;
    const curr = Number((voltage / resistance).toFixed(2));
    state.svgStudio.templateId = 'ohms-law-circuit';
    state.svgStudio.params = { voltage, resistance };
    const ohmQ = paper.sections[1]?.questions?.[0];
    if (ohmQ) {
      ohmQ.stem.en = `Observe the Ohm’s Law circuit diagram. Calculate the electric current $I$ when battery voltage $V = ${voltage}\,\text{V}$ and resistance $R = ${resistance}\,\Omega$.`;
      ohmQ.stem.hi = `दिए गए ओम के नियम के परिपथ आरेख का अवलोकन कीजिए। जब बैटरी वोल्टता $V = ${voltage}\,\text{V}$ और प्रतिरोध $R = ${resistance}\,\Omega$ हो, तो विद्युत धारा $I$ की गणना कीजिए।`;
      ohmQ.diagrams = [{ diagramId: 'diag-ai-ohm', templateId: 'ohms-law-circuit', params: { voltage, resistance }, caption: mappedDiag.caption }];
      ohmQ.markingScheme = {
        answer: { en: `$I = ${curr}\,\text{A}$`, hi: `$I = ${curr}\,\text{A}$` },
        valuePoints: [
          { point: { en: 'Formula: $I = V / R$', hi: 'सूत्र: $I = V / R$' }, marks: 0.5 },
          { point: { en: `Calculation: $I = ${voltage} / ${resistance} = ${curr}$`, hi: `गणना: $I = ${voltage} / ${resistance} = ${curr}$` }, marks: 1 },
          { point: { en: `Final Answer with SI Unit: $${curr}\,\text{A}$`, hi: `अंतिम उत्तर व SI मात्रक: $${curr}\,\text{A}$` }, marks: 0.5 }
        ]
      };
    }
  } else if (mappedDiag.customSvg) {
    // Attach fallback sanitized custom SVG to a new custom question
    paper.sections[1].questions.push({
      id: `q-ai-custom-${paper.sections[1].questions.length + 1}`,
      type: 'VSA',
      marks: 2,
      ncertChapterRef: 'AI Magic Paste (Custom SVG)',
      bloomLevel: 'Understanding',
      stem: { en: promptText.slice(0, 220), hi: `${promptText.slice(0, 220)} (हिंदी अनुवाद संपादित करें)` },
      diagrams: [{ diagramId: 'diag-ai-fallback', customSvg: mappedDiag.customSvg, caption: mappedDiag.caption }],
      markingScheme: {
        answer: { en: 'Concept explanation with schematic steps.', hi: 'आरेख सहित अवधारणा की व्याख्या।' },
        valuePoints: [
          { point: { en: 'Formula / Key Concept definition.', hi: 'सूत्र / मुख्य अवधारणा की परिभाषा।' }, marks: 1 },
          { point: { en: 'Application / Final Conclusion.', hi: 'अनुप्रयोग / अंतिम निष्कर्ष।' }, marks: 1 }
        ]
      }
    });
    return reconcilePaperMarks(paper);
  }

  return reconcilePaperMarks(paper);
}

async function runAiMagicPaste() {
  const promptText = document.getElementById('ai-prompt-input')?.value?.trim() || '';
  if (!promptText && !state.ocrImageDataUrl) {
    showToast('Please paste raw text or upload a handwritten note image first.');
    return;
  }

  const btn = document.getElementById('btn-run-ai-magic');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Generating...';
  }

  let generated = null;
  const canCallApi = typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol) && !window.location.hostname.includes('localhost');

  if (canCallApi) {
    try {
      const resp = await fetch('/api/' + 'generate-paper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          imageBase64: state.ocrImageDataUrl ? state.ocrImageDataUrl.split(',')[1] : null,
          imageMime: state.ocrImageMime
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.metadata && Array.isArray(data.sections)) {
          generated = reconcilePaperMarks({ ...state.paper, ...data });
        }
      }
    } catch {
      // Clean fallback below
    }
  }

  if (!generated) {
    generated = buildSmartPaperFromPrompt(promptText, Boolean(state.ocrImageDataUrl));
  }

  commitPaperChange(() => {
    state.paper = generated;
    state.activeSetIndex = 0;
  }, '✨ Bilingual paper & matching parametric SVGs generated!');

  document.getElementById('modal-ai')?.classList.add('hidden');
  if (btn) {
    btn.disabled = false;
    btn.textContent = '✨ Generate Bilingual Paper';
  }
}

/* ================= VOICE DICTATION (WEB SPEECH API) ================= */
function triggerVoiceDictation() {
  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const btn = document.getElementById('btn-voice-dictate');
  if (!SR) {
    showToast('Voice dictation requires Chrome/Edge on HTTPS (Web Speech API).');
    return;
  }
  if (state.isDictating) return;

  const lang = document.getElementById('select-voice-lang')?.value || 'en-IN';
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  state.isDictating = true;
  if (btn) {
    btn.classList.add('btn-voice-active');
    btn.textContent = '🎙 Listening...';
  }

  rec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) {
      commitPaperChange((p) => {
        const targetSec = p.sections[0];
        if (!targetSec) return;
        const n = targetSec.questions.length + 1;
        const isHi = lang === 'hi-IN';
        targetSec.questions.push({
          id: `q-voice-${String(n).padStart(2, '0')}`,
          type: 'VSA',
          marks: 2,
          ncertChapterRef: 'Voice Dictated',
          bloomLevel: 'Understanding',
          stem: {
            en: isHi ? `${transcript} (Edit English translation)` : transcript,
            hi: isHi ? transcript : `${transcript} (हिंदी अनुवाद जोड़ें)`
          },
          diagrams: [],
          markingScheme: {
            answer: { en: 'Model answer.', hi: 'आदर्श उत्तर।' },
            valuePoints: [{ point: { en: 'Key concept step.', hi: 'मुख्य चरण।' }, marks: 2 }]
          }
        });
        state.paper = reconcilePaperMarks(p);
      }, `🎤 Appended dictated question (${lang})`);
    }
  };

  rec.onerror = () => {
    showToast('Voice dictation cancelled or microphone unavailable.');
  };

  rec.onend = () => {
    state.isDictating = false;
    if (btn) {
      btn.classList.remove('btn-voice-active');
      btn.textContent = '🎤 Dictate Question';
    }
  };

  try {
    rec.start();
  } catch {
    state.isDictating = false;
    showToast('Could not start microphone.');
  }
}

/* ================= PRINT ALL SETS BUNDLE PDF ================= */
function printAllSetsBundle() {
  const bundleEl = document.getElementById('bundle-print-container');
  if (!bundleEl) return;
  const allSets = getAllGeneratedSets();
  bundleEl.innerHTML = renderAllSetsBundleHtml(allSets, { branding: state.branding });
  document.body.classList.add('printing-bundle');
  window.print();
  setTimeout(() => {
    document.body.classList.remove('printing-bundle');
    bundleEl.innerHTML = '';
  }, 600);
}

function bindGlobalEvents() {
  // Document Mode Switcher
  document.getElementById('switch-exam-studio')?.addEventListener('click', () => {
    state.activeTab = 'composer';
    renderAll();
    showToast('Switched to Exam Paper Studio');
  });
  document.getElementById('switch-book-studio')?.addEventListener('click', () => {
    state.activeTab = 'probook';
    renderAll();
    showToast('Switched to 📚 Pro Book & Revision Studio');
  });
  document.getElementById('btn-print-probook')?.addEventListener('click', () => window.print());
  document.getElementById('btn-export-book-json')?.addEventListener('click', () => {
    downloadTextFile(`${state.proBook.data.id || 'pro-book'}.book.json`, JSON.stringify(state.proBook.data, null, 2), 'application/json');
    showToast('Exported Pro Book JSON');
  });

  document.getElementById('select-doc-mode')?.addEventListener('change', (e) => {
    state.docMode = e.target.value;
    saveToLocalStorage();
    renderAll();
    showToast(`Switched to ${e.target.options[e.target.selectedIndex].text}`);
  });

  // Modals Open / Close
  document.getElementById('btn-open-ai')?.addEventListener('click', () => {
    document.getElementById('modal-ai')?.classList.remove('hidden');
  });
  document.getElementById('btn-open-branding')?.addEventListener('click', () => {
    renderBrandingModal();
    document.getElementById('modal-branding')?.classList.remove('hidden');
  });
  document.getElementById('btn-run-ai-magic')?.addEventListener('click', runAiMagicPaste);
  document.getElementById('btn-voice-dictate')?.addEventListener('click', triggerVoiceDictation);

  // OCR Dropzone Image Upload
  const ocrZone = document.getElementById('ocr-dropzone');
  const ocrInput = document.getElementById('file-ocr-image');
  ocrZone?.addEventListener('click', () => ocrInput?.click());
  ocrInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.ocrImageMime = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = () => {
      state.ocrImageDataUrl = String(reader.result || '');
      const wrap = document.getElementById('ocr-preview-wrap');
      if (wrap) {
        wrap.innerHTML = `<img src="${state.ocrImageDataUrl}" alt="Uploaded Note" class="ocr-preview-img" /><div style="font-size:11px;color:#15803d;margin-top:4px;">Ready for OCR extraction: ${escapeHtml(file.name)}</div>`;
      }
    };
    reader.readAsDataURL(file);
  });

  // OMR Controls
  document.getElementById('input-omr-count')?.addEventListener('input', (e) => {
    const n = Math.max(1, Math.min(100, Number(e.target.value) || 20));
    state.omrOverrideCount = n;
    renderActiveView();
  });
  document.getElementById('btn-omr-auto')?.addEventListener('click', () => {
    state.omrOverrideCount = null;
    const detected = countPaperMcqs(state.paper) || 20;
    const inp = document.getElementById('input-omr-count');
    if (inp) inp.value = String(detected);
    renderActiveView();
    showToast(`OMR synced to ${detected} MCQ(s) in current paper`);
  });

  // Delegated clicks
  document.addEventListener('click', (e) => {
    const closeId = e.target.closest('[data-close-modal]')?.dataset.closeModal;
    if (closeId) {
      document.getElementById(closeId)?.classList.add('hidden');
      return;
    }

    const bookFmt = e.target.closest('[data-book-format]')?.dataset.bookFormat;
    if (bookFmt) {
      state.proBook.format = bookFmt;
      renderActiveView();
      return;
    }
    const bookSample = e.target.closest('[data-book-sample]')?.dataset.bookSample;
    if (bookSample) {
      state.proBook.aiTopic = bookSample;
      const ta = document.getElementById('input-probook-topic');
      if (ta) ta.value = bookSample;
      return;
    }
    const aiSample = e.target.closest('[data-ai-sample]')?.dataset.aiSample;
    if (aiSample) {
      const ta = document.getElementById('ai-prompt-input');
      if (ta) ta.value = aiSample;
      return;
    }

    const tabBtn = e.target.closest('.tab-btn');
    if (tabBtn && tabBtn.dataset.tab) {
      state.activeTab = tabBtn.dataset.tab;
      renderAll();
      return;
    }

    if (e.target.id === 'btn-load-preset') {
      const sel = document.getElementById('select-preset');
      const found = PAPER_PRESETS.find((p) => p.id === sel?.value);
      if (found) {
        commitPaperChange(() => {
          state.paper = structuredClone(found);
          state.activeSetIndex = 0;
        }, `Loaded preset: ${found.label}`);
      }
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const sIdx = Number(actionEl.dataset.sidx);
    const qIdx = Number(actionEl.dataset.qidx);

    if (action === 'ai-generate-probook') {
      const topic = document.getElementById('input-probook-topic')?.value?.trim() || state.proBook.aiTopic || 'Class 10 Electricity';
      state.proBook.aiTopic = topic;
      state.proBook.data = generateSmartProBook(topic);
      renderAll();
      showToast('✨ Generated complete Pro Book, Cheat Sheet, Atlas & Flashcards!');
    } else if (action === 'load-probook-preset') {
      const sel = document.getElementById('select-probook-preset')?.value;
      const found = PRO_BOOK_PRESETS.find((x) => x.id === sel);
      if (found) {
        state.proBook.data = structuredClone(found);
        renderAll();
        showToast(`Loaded Pro Book: ${found.label}`);
      }
    } else if (action === 'book-add-section') {
      const n = (state.proBook.data.sections?.length || 0) + 1;
      state.proBook.data.sections.push({
        code: `New.${n}`,
        heading: { en: `Concept Topic ${n}`, hi: `अवधारणा बिंदु ${n}` },
        body: { en: 'Write detailed bilingual explanation with $LaTeX$ formulas here.', hi: 'यहाँ विस्तृत हिंदी व्याख्या लिखें।' },
        importantFact: { en: 'High-yield exam tip.', hi: 'महत्वपूर्ण परीक्षा तथ्य।' }
      });
      renderAll();
      showToast('Added new concept section');
    } else if (action === 'book-del-section') {
      const idx = Number(actionEl.dataset.bsec);
      state.proBook.data.sections.splice(idx, 1);
      renderAll();
    } else if (action === 'book-add-formula') {
      state.proBook.data.formulas.push({ name: 'New Formula / नया सूत्र', expr: '$E = mc^2$', unit: 'SI Unit' });
      renderAll();
      showToast('Added formula to Vault & Cheat Sheet');
    } else if (action === 'book-add-flashcard') {
      state.proBook.data.flashcards.push({
        q: { en: 'New active recall question?', hi: 'नया त्वरित अभ्यास प्रश्न?' },
        a: { en: 'Concise exam answer.', hi: 'संक्षिप्त परीक्षा उत्तर।' }
      });
      state.proBook.format = 'flashcards';
      renderAll();
      showToast('Added new flashcard');
    } else if (action === 'select-set') {
      state.activeSetIndex = Number(actionEl.dataset.setidx) || 0;
      renderAll();
    } else if (action === 'add-set') {
      if (state.setCount < 26) {
        state.setCount += 1;
        state.activeSetIndex = state.setCount - 1;
        saveToLocalStorage();
        renderAll();
        showToast(`Generated ${setIndexToCode(state.activeSetIndex)} with shuffled Qs/options & synced SVGs!`);
      }
    } else if (action === 'reset-sets') {
      state.setCount = 1;
      state.activeSetIndex = 0;
      saveToLocalStorage();
      renderAll();
      showToast('Reset to Set-A only');
    } else if (action === 'bulk-generate-sets') {
      const raw = Number(document.getElementById('input-bulk-sets')?.value) || 1;
      state.setCount = Math.max(1, Math.min(26, Math.round(raw)));
      state.activeSetIndex = Math.min(state.activeSetIndex, state.setCount - 1);
      saveToLocalStorage();
      renderAll();
      showToast(`Generated ${state.setCount} deterministic sets (SET-A to ${setIndexToCode(state.setCount - 1)})!`);
    } else if (action === 'save-branding') {
      state.branding.enabled = Boolean(document.getElementById('brand-enabled')?.checked);
      state.branding.instituteName = document.getElementById('brand-name')?.value || '';
      state.branding.subtitle = document.getElementById('brand-sub')?.value || '';
      state.branding.showLogo = Boolean(document.getElementById('brand-show-logo')?.checked);
      state.branding.watermarkEnabled = Boolean(document.getElementById('brand-wm-enabled')?.checked);
      state.branding.watermarkText = document.getElementById('brand-wm-text')?.value || '';
      saveToLocalStorage();
      document.getElementById('modal-branding')?.classList.add('hidden');
      renderAll();
      showToast('Updated School Branding & Watermark');
    } else if (action === 'move-block-up' || action === 'move-block-down') {
      const bIdx = Number(actionEl.dataset.bidx);
      const swapIdx = action === 'move-block-up' ? bIdx - 1 : bIdx + 1;
      if (swapIdx >= 0 && swapIdx < state.customBlocks.length) {
        [state.customBlocks[bIdx], state.customBlocks[swapIdx]] = [state.customBlocks[swapIdx], state.customBlocks[bIdx]];
        saveToLocalStorage();
        renderAll();
      }
    } else if (action === 'export-school-template') {
      exportSchoolTemplateJson(state.branding, state.customBlocks);
      showToast('Exported reusable school-custom-template.json');
    } else if (action === 'reconcile-marks') {
      commitPaperChange(() => {
        state.paper = reconcilePaperMarks(state.paper);
      }, 'Section & Paper Max Marks reconciled!');
    } else if (action === 'add-section') {
      commitPaperChange((p) => {
        const nextChar = String.fromCharCode(65 + p.sections.length);
        p.sections.push({
          id: nextChar,
          title: { en: `Section ${nextChar} — New Section`, hi: `खण्ड ${nextChar} — नया खण्ड` },
          questionType: 'SA',
          totalMarks: 2,
          questions: [
            {
              id: `q-sec${nextChar}-01`,
              type: 'SA',
              marks: 2,
              ncertChapterRef: 'Ch. 1',
              bloomLevel: 'Understanding',
              stem: { en: 'Enter English question text here.', hi: 'यहाँ हिंदी प्रश्न लिखें।' },
              diagrams: [],
              markingScheme: {
                answer: { en: 'Expected answer.', hi: 'अपेक्षित उत्तर।' },
                valuePoints: [{ point: { en: 'Key concept step.', hi: 'मुख्य अवधारणा चरण।' }, marks: 2 }]
              }
            }
          ]
        });
        state.paper = reconcilePaperMarks(p);
      }, 'Added new section');
    } else if (action === 'add-question') {
      commitPaperChange((p) => {
        const sec = p.sections[sIdx];
        if (!sec) return;
        const n = sec.questions.length + 1;
        const defaultMarks = sec.questionType === 'MCQ' ? 1 : sec.questionType === 'LA' ? 5 : 2;
        sec.questions.push({
          id: `q-sec${sec.id}-${String(n).padStart(2, '0')}`,
          type: sec.questionType || 'SA',
          marks: defaultMarks,
          ncertChapterRef: 'NCERT Chapter',
          bloomLevel: 'Understanding',
          stem: { en: 'Write the question stem in English.', hi: 'यहाँ हिंदी में प्रश्न लिखें।' },
          options:
            sec.questionType === 'MCQ'
              ? ['A', 'B', 'C', 'D'].map((k) => ({ key: k, text: { en: `Option ${k}`, hi: `विकल्प ${k}` } }))
              : undefined,
          diagrams: [],
          markingScheme: {
            answer: { en: 'Model answer.', hi: 'आदर्श उत्तर।' },
            valuePoints: [{ point: { en: 'Correct step & final answer.', hi: 'सही चरण एवं अंतिम उत्तर।' }, marks: defaultMarks }]
          }
        });
        state.paper = reconcilePaperMarks(p);
      }, 'Added new question');
    } else if (action === 'delete-question') {
      commitPaperChange((p) => {
        p.sections[sIdx]?.questions.splice(qIdx, 1);
        state.paper = reconcilePaperMarks(p);
      }, 'Deleted question');
    } else if (action === 'toggle-or') {
      commitPaperChange((p) => {
        const q = p.sections[sIdx]?.questions[qIdx];
        if (!q) return;
        if (q.internalChoice) delete q.internalChoice;
        else {
          q.internalChoice = {
            id: `${q.id}-or`,
            marks: q.marks,
            stem: { en: 'Alternative question (OR) in English.', hi: 'वैकल्पिक प्रश्न (अथवा) हिंदी में।' }
          };
        }
      }, 'Toggled internal choice (OR / अथवा)');
    } else if (action === 'remove-diagram') {
      const dIdx = Number(actionEl.dataset.didx);
      commitPaperChange((p) => {
        p.sections[sIdx]?.questions[qIdx]?.diagrams?.splice(dIdx, 1);
      }, 'Removed SVG diagram');
    } else if (action === 'open-svg-for-q') {
      state.activeTab = 'svg';
      renderAll();
      const targetSel = document.getElementById('attach-target-q');
      if (targetSel) targetSel.value = `${sIdx}:${qIdx}`;
    } else if (action === 'select-svg-tpl') {
      const tpl = SVG_TEMPLATES.find((t) => t.id === actionEl.dataset.tpl);
      if (tpl) {
        state.svgStudio.templateId = tpl.id;
        state.svgStudio.params = { ...tpl.defaultParams };
        state.svgStudio.useCustom = false;
        renderSvgStudio();
      }
    } else if (action === 'apply-custom-svg') {
      state.svgStudio.customSvgRaw = document.getElementById('custom-svg-input')?.value || '';
      state.svgStudio.useCustom = true;
      renderSvgStudio();
      showToast('Custom SVG sanitized & previewed');
    } else if (action === 'clear-custom-svg') {
      state.svgStudio.useCustom = false;
      renderSvgStudio();
    } else if (action === 'attach-svg-to-q') {
      const target = document.getElementById('attach-target-q')?.value || '0:0';
      const [ts, tq] = target.split(':').map(Number);
      const st = state.svgStudio;
      const tpl = SVG_TEMPLATES.find((t) => t.id === st.templateId);
      commitPaperChange((p) => {
        const q = p.sections[ts]?.questions[tq];
        if (!q) return;
        if (!Array.isArray(q.diagrams)) q.diagrams = [];
        if (st.useCustom && st.customSvgRaw.trim()) {
          const clean = sanitizeSvg(st.customSvgRaw);
          if (!clean.safe) return;
          q.diagrams.push({
            diagramId: `custom-${q.id}-${q.diagrams.length + 1}`,
            customSvg: clean.svg,
            caption: { en: 'Custom Vector Diagram', hi: 'कस्टम वेक्टर चित्र' }
          });
        } else if (tpl) {
          q.diagrams.push({
            diagramId: `${tpl.id}-${q.id}-${q.diagrams.length + 1}`,
            templateId: tpl.id,
            params: { ...st.params },
            caption: { en: tpl.name.en, hi: tpl.name.hi }
          });
        }
      }, 'SVG diagram attached to question!');
      state.activeTab = 'composer';
      renderAll();
    } else if (action === 'copy-svg-code') {
      const { svg } = getCurrentStudioSvg();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(svg).then(() => showToast('SVG markup copied')).catch(() => fallbackCopy(svg));
      } else {
        fallbackCopy(svg);
      }
    } else if (action === 'download-svg') {
      const { svg } = getCurrentStudioSvg();
      try {
        exportStandaloneSvg(svg, state.svgStudio.useCustom ? 'custom-ncert-diagram' : state.svgStudio.templateId);
        showToast('Downloaded standalone .SVG');
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  // Delegated file upload for School Logo inside Branding Modal
  document.addEventListener('change', (e) => {
    if (e.target.id === 'file-brand-logo') {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.branding.logoDataUrl = String(reader.result || '');
        state.branding.showLogo = true;
        renderBrandingModal();
      };
      reader.readAsDataURL(file);
      return;
    }

    const el = e.target;
    const bind = el.dataset?.bind;
    if (!bind) return;

    if (bind === 'custom-block-toggle') {
      const bIdx = Number(el.dataset.bidx);
      if (state.customBlocks[bIdx]) {
        state.customBlocks[bIdx].enabled = Boolean(el.checked);
        saveToLocalStorage();
        renderAll();
      }
      return;
    }
    if (bind === 'book-langMode') {
      state.proBook.langMode = el.value;
      renderActiveView();
      return;
    }
    if (bind === 'book-colorMode') {
      state.proBook.colorMode = el.value;
      renderActiveView();
      return;
    }
    if (bind === 'svg-colorMode') {
      state.svgStudio.colorMode = el.value;
      renderSvgStudio();
      return;
    }
    if (bind === 'svg-langMode') {
      state.svgStudio.langMode = el.value;
      renderSvgStudio();
      return;
    }
    if (bind.startsWith('set-')) {
      const k = bind.slice(4);
      commitPaperChange((p) => {
        p.settings[k] = el.value;
      });
      return;
    }
    if (bind === 'q-marks') {
      const sIdx = Number(el.dataset.sidx);
      const qIdx = Number(el.dataset.qidx);
      commitPaperChange((p) => {
        const q = p.sections[sIdx].questions[qIdx];
        const newM = Number(el.value) || 1;
        q.marks = newM;
        if (q.internalChoice) q.internalChoice.marks = newM;
        if (q.markingScheme?.valuePoints?.length === 1) q.markingScheme.valuePoints[0].marks = newM;
        state.paper = reconcilePaperMarks(p);
      });
      return;
    }
    if (bind === 'q-bloom') {
      const sIdx = Number(el.dataset.sidx);
      const qIdx = Number(el.dataset.qidx);
      commitPaperChange((p) => {
        p.sections[sIdx].questions[qIdx].bloomLevel = el.value;
      });
    }
  });

  // Live form inputs
  document.addEventListener('input', (e) => {
    const el = e.target;
    const bind = el.dataset?.bind;
    if (!bind) return;

    if (bind.startsWith('book-')) {
      const b = state.proBook.data;
      const bsec = Number(el.dataset.bsec);
      if (bind === 'book-chapterNo') b.chapterNo = el.value;
      else if (bind === 'book-classTag') b.classTag = el.value;
      else if (bind === 'book-title-en') b.title.en = el.value;
      else if (bind === 'book-title-hi') b.title.hi = el.value;
      else if (bind === 'book-sec-head-en' && b.sections[bsec]) b.sections[bsec].heading.en = el.value;
      else if (bind === 'book-sec-head-hi' && b.sections[bsec]) b.sections[bsec].heading.hi = el.value;
      else if (bind === 'book-sec-body-en' && b.sections[bsec]) b.sections[bsec].body.en = el.value;
      else if (bind === 'book-sec-body-hi' && b.sections[bsec]) b.sections[bsec].body.hi = el.value;
      const stage = document.getElementById('probook-preview-stage');
      if (stage) {
        stage.innerHTML = renderProBookHtml(b, {
          format: state.proBook.format,
          langMode: state.proBook.langMode,
          colorMode: state.proBook.colorMode,
          numeralMode: state.paper.settings?.numeralMode || 'western',
          branding: state.branding
        });
      }
      return;
    }
    if (bind === 'svg-param') {
      state.svgStudio.params[el.dataset.param] = Number(el.value);
      state.svgStudio.useCustom = false;
      renderSvgStudio();
      return;
    }

    const sIdx = Number(el.dataset.sidx);
    const qIdx = Number(el.dataset.qidx);
    const oIdx = Number(el.dataset.oidx);

    if (bind === 'q-stem-en') state.paper.sections[sIdx].questions[qIdx].stem.en = el.value;
    else if (bind === 'q-stem-hi') state.paper.sections[sIdx].questions[qIdx].stem.hi = el.value;
    else if (bind === 'q-or-en') state.paper.sections[sIdx].questions[qIdx].internalChoice.stem.en = el.value;
    else if (bind === 'q-or-hi') state.paper.sections[sIdx].questions[qIdx].internalChoice.stem.hi = el.value;
    else if (bind === 'q-chapter') state.paper.sections[sIdx].questions[qIdx].ncertChapterRef = el.value;
    else if (bind === 'opt-en') state.paper.sections[sIdx].questions[qIdx].options[oIdx].text.en = el.value;
    else if (bind === 'opt-hi') state.paper.sections[sIdx].questions[qIdx].options[oIdx].text.hi = el.value;
    else if (bind === 'meta-title-en') state.paper.metadata.title.en = el.value;
    else if (bind === 'meta-title-hi') state.paper.metadata.title.hi = el.value;
    else if (bind === 'meta-subject-en') state.paper.metadata.subject.en = el.value;
    else if (bind === 'meta-subject-hi') state.paper.metadata.subject.hi = el.value;
    else if (bind === 'meta-classLevel') state.paper.metadata.classLevel = el.value;
    else if (bind === 'meta-subjectCode') state.paper.metadata.subjectCode = el.value;
    else if (bind === 'meta-academicSession') state.paper.metadata.academicSession = el.value;
    else if (bind === 'meta-maxMarks') state.paper.metadata.maxMarks = Number(el.value) || 0;
    else if (bind === 'meta-durationMinutes') state.paper.metadata.durationMinutes = Number(el.value) || 60;
    else return;

    saveToLocalStorage();
    updateHeaderStatus();
    const preview = document.getElementById('paper-preview-stage');
    if (preview && state.activeTab === 'composer') {
      preview.innerHTML = renderQuestionPaperSheetHtml(getActiveSetPaper(), {
        docMode: state.docMode,
        branding: state.branding,
        customBlocks: state.customBlocks,
        featuredSvgHtml: getCurrentStudioSvg().svg
      });
    }
  });

  // Top Header & Print Buttons
  document.getElementById('btn-undo')?.addEventListener('click', undo);
  document.getElementById('btn-redo')?.addEventListener('click', redo);
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    exportProjectJson(state.paper);
    showToast('Exported .ncert.json project bundle');
  });
  document.getElementById('btn-import-json')?.addEventListener('click', () => {
    document.getElementById('file-import-json')?.click();
  });
  document.getElementById('file-import-json')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.schema === 'ncert-school-template-v1') {
          if (parsed.branding) state.branding = { ...DEFAULT_BRANDING, ...parsed.branding };
          if (Array.isArray(parsed.customBlocks)) state.customBlocks = parsed.customBlocks;
          state.docMode = 'custom';
          saveToLocalStorage();
          renderAll();
          showToast('Imported School Custom Template!');
          return;
        }
        if (!parsed.metadata || !Array.isArray(parsed.sections)) {
          showToast('Invalid NCERT JSON bundle');
          return;
        }
        const check = validateExamPaper(parsed);
        commitPaperChange(() => {
          state.paper = parsed;
          state.activeSetIndex = 0;
        }, check.valid ? 'Imported valid JSON bundle!' : `Imported with ${check.errors.length} validation issues`);
      } catch {
        showToast('Failed to parse JSON file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  const handlePrintActive = () => {
    if (state.activeTab === 'svg') {
      state.activeTab = 'composer';
      renderAll();
    }
    window.print();
  };
  document.getElementById('btn-print-pdf')?.addEventListener('click', handlePrintActive);
  document.getElementById('btn-print-composer')?.addEventListener('click', handlePrintActive);
  document.getElementById('btn-print-marking')?.addEventListener('click', () => window.print());
  document.getElementById('btn-sync-marking-steps')?.addEventListener('click', () => {
    commitPaperChange((p) => {
      for (const sec of p.sections || []) {
        for (const q of sec.questions || []) {
          const m = Number(q.marks) || 1;
          if (!q.markingScheme) q.markingScheme = { answer: { en: 'Expected answer.', hi: 'अपेक्षित उत्तर।' }, valuePoints: [] };
          const vps = q.markingScheme.valuePoints || [];
          const sum = vps.reduce((a, v) => a + (Number(v.marks) || 0), 0);
          if (vps.length === 0 || Math.abs(sum - m) > 0.001) {
            if (m <= 1) {
              q.markingScheme.valuePoints = [{ point: { en: 'Correct answer / concept.', hi: 'सही उत्तर / अवधारणा।' }, marks: m }];
            } else {
              const fMarks = 0.5;
              const uMarks = 0.5;
              const cMarks = Number((m - 1).toFixed(2));
              q.markingScheme.valuePoints = [
                { point: { en: 'Formula / Principle stated correctly.', hi: 'सही सूत्र / सिद्धांत का उल्लेख।' }, marks: fMarks },
                { point: { en: 'Step-by-step calculation / explanation.', hi: 'चरणबद्ध गणना / व्याख्या।' }, marks: cMarks },
                { point: { en: 'Final Answer with proper SI Unit.', hi: 'उचित SI मात्रक सहित अंतिम उत्तर।' }, marks: uMarks }
              ];
            }
          }
        }
      }
    }, '⚡ Auto-synced step-by-step bilingual Marking Scheme breakups!');
  });

  document.getElementById('btn-print-blueprint')?.addEventListener('click', () => window.print());
  document.getElementById('btn-print-omr')?.addEventListener('click', () => window.print());
  document.getElementById('btn-print-all-sets-top')?.addEventListener('click', printAllSetsBundle);
  document.getElementById('btn-print-all-sets-marking')?.addEventListener('click', printAllSetsBundle);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast('SVG markup copied');
  } catch {
    showToast('Copy not permitted in this view');
  }
  document.body.removeChild(ta);
}

export function initStudio() {
  loadFromLocalStorage();
  bindGlobalEvents();
  renderAll();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStudio);
  } else {
    initStudio();
  }
}
