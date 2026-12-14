# Universal Bilingual Academic Publishing & SVG Studio (NCERT/CBSE)

A zero-build, print-first web studio for authoring **NCERT / CBSE Bilingual (English + Hindi Devanagari)** exam papers, study notes, lab worksheets, custom templates, OMR bubble sheets, multi-set exam bundles (`Set-A` through `Set-Z`), and 13 parametric pure-vector **SVG diagrams**.

## Deploy to Netlify in 30 Seconds

### Option 1: Netlify Drop (Fastest — Zero Build Step)
1. Unzip `ncert-bilingual-studio-netlify.zip`.
2. Open **https://app.netlify.com/drop**.
3. Drag and drop the unzipped `ncert-bilingual-studio` folder onto the page.

### Option 2: GitHub → Netlify (With Optional Live AI/OCR Function)
1. Push this folder to GitHub and import into Netlify (`netlify.toml` is preconfigured with `publish = "."`).
2. *(Optional)* Add `OPENAI_API_KEY` (uses `gpt-4o` / `o3-mini` Structured JSON Outputs) or `GEMINI_API_KEY` in Netlify **Site configuration → Environment variables** to activate the live `POST /api/generate-paper` serverless function (`netlify/functions/generate-paper.mjs`) for AI Magic Paste & Handwritten Note OCR. Without an API key, the studio automatically uses its built-in client-side generator fallback.

## Local Tests (Node 18+, Zero npm Dependencies)

```bash
npm run test:all
```

## Highlights
- **4 Document Modes**: CBSE/Board Exam Paper, Textbook/Study Notes, Worksheet/Lab Manual, and Custom Format Modular Block Builder (with School Template JSON export/import).
- **School / Coaching Branding & Watermark**: Upload custom Institute Logo, set Institute Name/Subtitle, and toggle diagonal A4 print watermark.
- **Dynamic Multi-Set Engine (`Set-A` to `Set-Z`)**: `+ Add Set` or Bulk Generate 1–26 deterministic sets (shuffles questions & MCQ options, varies physics/math parameters, updates linked SVGs & Marking Scheme answers), Dynamic Master Answer Key Matrix, and **Print All Sets (Bundle PDF)**.
- **13 Parametric Bilingual SVGs**: Physics, Mathematics, Chemistry, Biology, plus Social Science & General Studies (Chronological Timeline, Horizontal Data Bar Chart, 4-Step Process Flowchart) + Custom SVG XSS Sanitizer.
- **1-Click OMR Sheet & Voice Dictation**: Auto-matched printable A4 OMR bubble sheet and browser Web Speech API (`en-IN` / `hi-IN`) question dictation.
