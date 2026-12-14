# AGENTS.md — NCERT Bilingual Exam Paper & SVG Diagram Studio

> Authoritative operating manual for AI coding agents and contributors working on **NCERT Bilingual Exam Paper & SVG Diagram Studio**.
> Read this file completely before modifying code, schemas, SVG templates, or print stylesheets.

## 1. Project Overview & Mission

**NCERT Bilingual Exam Paper & SVG Diagram Studio** is a precision EdTech authoring and publishing platform for creating print-ready, NCERT/CBSE-aligned **bilingual (English + Hindi / Devanagari)** examination papers, marking schemes, and vector-accurate **SVG scientific and mathematical diagrams** (Classes 6–12 across Physics, Chemistry, Mathematics, Biology, and Social Science).

### Core Product Pillars

1. **Bilingual Exam Paper Composer**: Structured authoring for English and Hindi (`en` / `hi`) question banks, section blueprints, marks distribution, internal choices (`OR` / `अथवा`), and companion marking schemes.

2. **Precision SVG Diagram Studio**: Parametric and editable vector diagram engine for circuits, ray optics, Euclidean geometry, coordinate graphs, chemical structures, biological schematics, and maps—with synchronized English/Hindi label layers.

3. **Print-First PDF & Export Pipeline**: Exact A4/Legal pagination, crisp Devanagari text shaping, vector-preserving SVG output, and deterministic exports (Question Paper PDF, Answer Key PDF, Blueprint Summary, standalone `.svg`, and portable `.json` project bundles).

## 2. Agent Operating Principles

Follow these non-negotiable rules on every task:

1. **Inspect Before Editing**: Always read `package.json`, existing schemas, and neighboring modules before proposing or writing code. Never assume scripts, paths, or dependencies exist without verifying them.

2. **Minimal, Surgical Changes**: Keep diffs tightly scoped to the requested task. Do not refactor unrelated components, rename public schema keys, or alter print CSS globally unless explicitly asked.

3. **Zero Fabricated Academic or Geometric Data**: Never invent NCERT chapter numbers, CBSE marking blueprints, physical constants, chemical formulas, or unverified SVG coordinates. Validate calculations and geometry programmatically.

4. **Strict Separation of Concerns**:

   * Keep **data schemas** (`schemas/`) decoupled from UI components.

   * Keep **SVG geometry generation** decoupled from **bilingual label placement**.

   * Keep **print/pagination rules** isolated in dedicated print stylesheets and export modules.

5. **Bilingual Parity by Default**: Never add a user-facing paper field (instruction, question stem, option, diagram caption, or solution step) that supports only one language. Every paper content field must use the `BilingualText` contract.

6. **Fail Loudly on Rendering Defects**: Missing Devanagari fonts, `NaN` SVG coordinates, mismatched total marks, or overflowing print containers must surface explicit validation errors rather than degrading silently.

## 3. Repository Architecture (Reference Layout)

If the repository already defines a custom directory structure, follow the existing structure. For greenfield modules, organize code as follows:

| Path | Responsibility | 
| ----- | ----- | 
| `src/app/` | Application routes, studio workspace shells, and print-preview routes | 
| `src/components/paper-studio/` | Exam paper editor, section manager, question cards, and blueprint inspector | 
| `src/components/svg-studio/` | Interactive SVG canvas, tool palette, property panel, and bilingual label editor | 
| `src/engines/bilingual/` | Bilingual layout engine (`stacked`, `two-column-parallel`, `single`), numeral formatter, and Devanagari typography helpers | 
| `src/engines/svg/` | Parametric SVG builders (Physics, Math, Chemistry, Biology), bounding-box collision solver, and SVG sanitizer | 
| `src/engines/math/` | LaTeX / KaTeX + `mhchem` rendering pipeline and inline/display math parser | 
| `src/engines/pdf-export/` | A4/Legal pagination engine, print CSS orchestrator, and PDF/bundle exporter | 
| `src/schemas/` | Zod / JSON Schema definitions for `ExamPaper`, `Question`, `SvgDiagram`, and `MarkingScheme` | 
| `src/data/ncert/` | Structured NCERT class, subject, chapter metadata, and standard CBSE section templates | 
| `tests/` | Unit, schema-invariant, SVG-geometry, and print-layout regression tests | 

## 4. Bilingual Exam Paper Standards

### 4.1 Core Data Contracts

Every exam paper must validate cleanly against the canonical schema:

* **`BilingualText`**: `{ en: string; hi: string }` — both fields are required when `languageMode === "bilingual"`.

* **`PaperMetadata`**: Board (`CBSE` / `NCERT` / State Board), Class (`6`–`12`), Subject, Subject Code, Set Code (`Set 1` / `Set A`), Max Marks, Duration (minutes), Academic Session, and Bilingual General Instructions.

* **`SectionBlueprint`**: Section ID (`A`–`E`), bilingual title, question type (`MCQ`, `AssertionReason`, `VSA`, `SA`, `LA`, `CaseBased`), question count, marks per question, and section subtotal.

* **`QuestionItem`**:

  * Deterministic ID (e.g., `q-secA-01`).

  * `stem: BilingualText`

  * `options?: Array<{ key: "A" | "B" | "C" | "D"; text: BilingualText }>`

  * `internalChoice?: QuestionItem` (rendered with centered `OR` / `अथवा` divider).

  * `diagrams?: SvgDiagramRef[]`

  * `marks: number`, `ncertChapterRef?: string`, `bloomLevel?: string`

  * `markingScheme: { answer: BilingualText; valuePoints: Array<{ point: BilingualText; marks: number }> }`

### 4.2 Marks & Blueprint Reconciliation Invariant

* The sum of all active (non-OR) question marks in each section **must** equal `section.totalMarks`.

* The sum of all section subtotals **must** equal `paper.metadata.maxMarks`.

* The sum of `valuePoints[].marks` inside a question's `markingScheme` **must** equal `question.marks`.

* Any change to question marks must trigger immediate recalculation and validation.

### 4.3 Bilingual Layout Modes

Support three first-class rendering modes without duplicating question data:

1. **`stacked` (CBSE Board Standard)**: English question block immediately followed by its Hindi translation block, sharing a single question number and marks badge.

2. **`two-column-parallel`**: Synchronized two-column grid (Left: English, Right: Hindi) aligned at the top of each question row so students can compare both languages side by side.

3. **`single`**: Renders only `en` or only `hi` cleanly without leaving empty column gutters.

### 4.4 Devanagari Typography & Script Rules

* **Unicode Only**: All Hindi text must be valid UTF-8 Devanagari (`U+0900`–`U+097F`). Never introduce legacy non-Unicode encodings (such as Kruti Dev or Chanakya).

* **Font Stack**: Pair `Noto Sans Devanagari` or `Noto Serif Devanagari` with matching Latin fonts (`Inter`, `Source Serif 4`, or `Times New Roman` for traditional board layouts). Preload and embed font subsets before PDF export.

* **Line Height & Metrics**: Enforce `line-height >= 1.55` on Devanagari prose and `>= 1.45` inside compact tables/options so upper/lower *matras* (मात्रा) and *halant* (हलन्त) conjuncts never clip.

* **Language Attributes**: Always set explicit `lang="en"` and `lang="hi"` on language-specific containers for correct shaping, punctuation, and accessibility.

* **Numeral Policy**: Default to Western Arabic numerals (`0-9`) in Science and Mathematics (matching official NCERT Hindi-medium textbooks), with a paper-level toggle for Devanagari numerals (`०-९`) when needed for Hindi/Sanskrit/Social Science papers.

### 4.5 Mathematical & Scientific Notation

* Render all mathematical expressions through a single deterministic engine (KaTeX or MathJax SVG output) so screen preview and PDF export match identically.

* Use `mhchem` syntax (`\ce{H2SO4}`, `\ce{2H2 + O2 -> 2H2O}`) for chemical formulas and equations.

* Format SI units upright with a thin non-breaking space (`10\,\text{m s}^{-2}`, `25\,^\circ\text{C}`), never italicized as variables.

* Keep inline equations vertically aligned with surrounding Devanagari baselines.

## 5. SVG Diagram Studio Standards

### 5.1 Vector Purity & Coordinate Discipline

* Every diagram must be a self-contained, valid `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H">` with explicit numeric `viewBox` dimensions.

* Use pure vector primitives (`<path>`, `<line>`, `<circle>`, `<ellipse>`, `<rect>`, `<polygon>`, `<polyline>`, `<g>`, `<defs>`, `<marker>`). Never embed raster PNG/JPEG data URIs inside diagram templates.

* Round computed coordinates to at most 2 decimal places to keep serialized SVGs clean and diff-friendly.

* Never emit `NaN`, `Infinity`, `undefined`, or negative radii/dimensions in any attribute.

### 5.2 Strict Layer Architecture

Every generated or saved SVG diagram must separate geometry from localized text using deterministic `<g>` layer IDs:

```
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" role="img">
  <defs></defs>
  <g id="layer-grid"></g>
  <g id="layer-geometry"></g>
  <g id="layer-annotations"></g>
  <g id="layer-labels-en"></g>
  <g id="layer-labels-hi"></g>
</svg>
```

* Toggling diagram language (`en`, `hi`, or `bilingual`) must control visibility/positioning cleanly without regenerating underlying geometry.

* In `bilingual` diagram mode, render concise paired labels (e.g., `Focus (F) / फोकस (F)` or stacked `<tspan>` lines) with automatic bounding-box spacing so labels never overlap.

### 5.3 Visual, Stroke & Print-Safe Palette Rules

* **Stroke Hierarchy**:

  * Primary outlines / circuits / axes: `1.5px`–`2px`, `stroke-linecap="round"`, `stroke-linejoin="round"`.

  * Dimension lines, rays, and leader lines: `1px`–`1.25px`.

  * Hidden 3D edges, virtual rays, and construction lines: `1px`, `stroke-dasharray="4 3"`.

* **Print-Safe Color Modes**:

  * **`exam-print` (Default)**: High-contrast monochrome/grayscale ink (`#111827` primary, `#4B5563` secondary, `#E5E7EB` light fills, hatch patterns for shaded regions) so papers photocopy cleanly at 300 DPI.

  * **`textbook-color` (Optional)**: Accessible NCERT-inspired color palette with WCAG AA contrast (`>= 4.5:1` for text) and colorblind-safe pairing.

* **Label Clearance**: Maintain at least `6px` clearance between text labels and geometric lines. When a label must sit over a grid or ray, apply a subtle white halo (`paint-order: stroke; stroke: #ffffff; stroke-width: 3px`).

### 5.4 Subject-Specific Diagram Conventions

| Subject | Mandatory Conventions | 
| ----- | ----- | 
| **Physics** | Standard IEC/NCERT circuit symbols (resistor, cell/battery, ammeter/voltmeter circles, switch); directional arrowheads midway on light rays; dashed extensions for virtual images; clear vector arrows for forces and field lines. | 
| **Mathematics** | Right-angle square markers (`90°`), equal-length tick marks, curved angle arcs, labeled vertices (`A, B, C, O`), arrowheads on Cartesian axes with origin `O` and scale ticks, dashed hidden edges on 3D solids. | 
| **Chemistry** | Uniform bond lengths and standard bond angles (`120°` for trigonal planar/benzene rings, `109.5°` projections); clean lab apparatus outlines; reaction arrows with conditions positioned cleanly above/below. | 
| **Biology** | Non-crossing horizontal leader lines aligned to left/right external label columns; clean dot or fine arrow pointers terminating accurately on the target structure. | 

### 5.5 SVG Security & Sanitization

All imported, pasted, or AI-generated SVGs must pass through the sanitizer before rendering or storage:

* Strip `<script>`, `<style>` with external `@import`, `<foreignObject>` (unless explicitly whitelisted and sanitized), `<iframe>`, and all inline `on*` event attributes.

* Reject external network references (`href="http://..."`, `xlink:href="https://..."`) inside SVGs so exports remain 100% offline-safe and deterministic.

## 6. Print, Pagination & PDF Export Standards

* **Page Geometry**: Default to ISO A4 (`210mm × 297mm`) with `12mm`–`15mm` margins; support Legal (`216mm × 356mm`) via paper settings.

* **Running Headers & Footers**: Include Subject Code, Set Code, and Paper Title in the header; include `Page X of Y` and optional `[P.T.O.]` footer markers on odd pages.

* **Page-Break Hygiene**:

  * Apply `break-inside: avoid` on individual questions, MCQ option blocks, case-study tables, and SVG diagram containers.

  * Apply `break-after: avoid` on section headers (`Section A / खण्ड अ`) so headings are never orphaned at the bottom of a page.

  * Never split a question's English stem from its Hindi translation across a page break unless a long multi-part case study explicitly exceeds one page height.

* **Vector Fidelity**: Export text and SVG diagrams as true vectors in PDF (never screenshot-to-raster). Verify that Hindi conjunct characters render identically in Chrome PDF viewer, Acrobat, and standard mobile PDF readers.

## 7. Development Commands & Workflow

> **Note**: Verify exact script names in `package.json` before running commands. Update this table if repository scripts differ.

| Task | Standard Command | Purpose | 
| ----- | ----- | ----- | 
| Install dependencies | `npm install` | Install project packages | 
| Start dev server | `npm run dev` | Run local studio workspace | 
| Type check | `npm run typecheck` | Run TypeScript strict compiler check (`tsc --noEmit`) | 
| Lint & format | `npm run lint` | Run ESLint / Biome and formatting checks | 
| Unit & schema tests | `npm test` | Validate bilingual schemas, marks reconciliation, and utilities | 
| SVG invariant tests | `npm run test:svg` | Validate SVG XML, `viewBox`, coordinate bounds, and sanitization | 
| Production build | `npm run build` | Verify production bundle compiles cleanly | 

## 8. Code Style, State & Engineering Guidelines

* **TypeScript Strictness**: Keep `strict: true`, `noUncheckedIndexedAccess: true`, and `noImplicitAny: true`. Avoid `any`; use discriminated unions for question types and SVG primitives.

* **Runtime Validation**: Validate all imported `.json` exam bundles and SVG presets with Zod (or JSON Schema) at system boundaries.

* **State & History**: Studio edits (adding questions, moving SVG nodes, editing bilingual labels) must flow through a serializable command/reducer layer that supports **Undo / Redo** and local autosave.

* **Deterministic Identifiers**: Never use `Math.random()` or wall-clock timestamps inside SVG `<defs>` IDs during render (causes SSR/hydration mismatches and noisy diffs). Use deterministic slugged IDs scoped by diagram ID (e.g., `arrow-${diagramId}`).

* **Accessibility**: Studio controls must be keyboard-accessible with clear `aria-label` attributes; exported SVGs must include `<title>` and `<desc>` tags when appropriate.

## 9. Testing & Pre-Completion Verification Checklist

Before marking any task or pull request complete, agents must verify every applicable item below:

1. **Type & Lint Clean**: TypeScript compilation and linter pass with zero errors.

2. **Schema & Marks Integrity**: All sample and modified exam papers pass schema validation, and section/total marks reconcile exactly.

3. **Bilingual Parity**: Every new or updated question, instruction, and diagram label renders cleanly in `en`, `hi`, and `bilingual` (`stacked` + `two-column-parallel`) modes.

4. **Devanagari & Math Check**: No clipped Hindi *matras*, no broken conjuncts, and all LaTeX/`mhchem` equations render without syntax warnings.

5. **SVG Quality & Security**: All modified SVG diagrams have valid `viewBox`, zero `NaN` coordinates, zero overlapping labels, print-safe stroke weights, and pass XSS sanitization.

6. **Print / PDF Pagination**: A4 print preview shows zero horizontal overflow, zero orphaned section headers, and crisp vector diagrams.

## 10. Copyright & Content Integrity

* Author original, NCERT-curriculum-aligned sample questions and clean-room SVG diagrams.

* Never scrape, embed, or reproduce copyrighted question banks, watermarked diagrams, or proprietary publisher text verbatim.

* Clearly label sample/demo papers as illustrative templates.

## 11. Agent Communication & Escalation Protocol

* **Ask Before Assuming** when a request involves:

  * Destructive schema migrations that break backward compatibility with saved `.json` paper bundles.

  * Conflicting board formatting rules (e.g., CBSE vs. specific State Board blueprint conventions).

  * Adding heavy external dependencies or changing the core PDF/math rendering engine.

* **Completion Summary**: When reporting completed work, state:

  1. Files created or modified.

  2. Exact verification commands run and their outcomes.

  3. Any visual, Devanagari typography, SVG geometry, or print-layout checks still requiring manual inspection in a browser or PDF viewer.