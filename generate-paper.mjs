/**
 * Netlify Serverless Function: POST /api/generate-paper
 * Supports OpenAI API (gpt-4o / o3-mini Structured JSON Outputs) for GeeksforGeeks x OpenAI Build with Codex,
 * with automatic fallback to Gemini API (GEMINI_API_KEY) if OPENAI_API_KEY is not set,
 * and graceful 501 signal for built-in client-side smart generator fallback when no key is configured.
 */

const SYSTEM_PROMPT = `You are an autonomous NCERT/CBSE Bilingual Academic Publishing AI.
Convert the teacher's raw notes, topic prompt, or uploaded image into a strict JSON object with:
{
  "metadata": {
    "board": "CBSE / NCERT Pattern",
    "classLevel": "Class X / कक्षा 10",
    "subject": { "en": "...", "hi": "..." },
    "subjectCode": "086",
    "setCode": "SET-A",
    "academicSession": "2026–27",
    "maxMarks": 20,
    "durationMinutes": 60,
    "title": { "en": "...", "hi": "..." },
    "instructions": [{ "en": "...", "hi": "..." }]
  },
  "sections": [
    {
      "id": "A",
      "title": { "en": "...", "hi": "..." },
      "questionType": "MCQ | VSA | SA | LA | CaseBased",
      "totalMarks": 4,
      "questions": [
        {
          "id": "q-secA-01",
          "type": "MCQ | VSA | SA | LA | CaseBased",
          "marks": 2,
          "ncertChapterRef": "Ch. 11: Electricity",
          "bloomLevel": "Remembering | Understanding | Applying | Analyzing | Evaluating",
          "stem": { "en": "...", "hi": "..." },
          "options": [{ "key": "A", "text": { "en": "...", "hi": "..." } }],
          "diagrams": [
            {
              "diagramId": "diag-1",
              "templateId": "ohms-law-circuit | concave-mirror-ray | inclined-plane-fbd | prism-refraction | right-triangle-trig | circle-tangent-chord | cartesian-parabola | cylinder-3d | benzene-ring | stomata-biology | chronological-timeline | horizontal-bar-chart | process-flowchart-4step",
              "params": { "voltage": 12, "resistance": 6 },
              "customSvg": "optional clean <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 420 240'>...</svg> ONLY if no templateId matches",
              "caption": { "en": "...", "hi": "..." }
            }
          ],
          "markingScheme": {
            "answer": { "en": "...", "hi": "..." },
            "valuePoints": [
              { "point": { "en": "Formula: ...", "hi": "सूत्र: ..." }, "marks": 0.5 },
              { "point": { "en": "Calculation: ...", "hi": "गणना: ..." }, "marks": 1 },
              { "point": { "en": "Final Answer with SI Unit: ...", "hi": "अंतिम उत्तर व SI मात्रक: ..." }, "marks": 0.5 }
            ]
          }
        }
      ]
    }
  ]
}
Rules:
1. All Hindi text must be clean UTF-8 Devanagari.
2. Use LaTeX ($...$) and mhchem ($\\ce{2FeSO4 -> Fe2O3 + SO2 + SO3}$) for formulas and chemical equations.
3. Auto-map matching parametric SVG templates and extract exact numeric values into params (e.g. 12V and 6Ω -> templateId "ohms-law-circuit", params { "voltage": 12, "resistance": 6 }).
4. If no library template matches, provide a clean, script-free vector customSvg.
5. Reconcile section totalMarks, metadata.maxMarks, and markingScheme.valuePoints sums exactly.`;

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!openaiKey && !geminiKey) {
    return new Response(
      JSON.stringify({
        fallback: true,
        message: 'No OPENAI_API_KEY or GEMINI_API_KEY configured on Netlify; using built-in smart client parser.'
      }),
      { status: 501, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await req.json();
    const promptText = String(body.prompt || '').slice(0, 6000);
    const imageBase64 = body.imageBase64 || null;
    const imageMime = body.imageMime || 'image/jpeg';
    const requestedModel = body.model === 'o3-mini' && !imageBase64 ? 'o3-mini' : 'gpt-4o';

    // Primary: OpenAI API (gpt-4o / o3-mini Structured JSON Output)
    if (openaiKey) {
      const userContent = imageBase64
        ? [
            { type: 'text', text: promptText || 'Extract all questions, equations, and diagrams from this note into bilingual NCERT JSON.' },
            { type: 'image_url', image_url: { url: `data:${imageMime};base64,${imageBase64}` } }
          ]
        : promptText;

      const payload = {
        model: requestedModel,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userContent }
        ]
      };

      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`
        },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const data = await resp.json();
        const rawJson = data?.choices?.[0]?.message?.content || '{}';
        return new Response(rawJson, {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'X-AI-Provider': `openai:${requestedModel}` }
        });
      }
    }

    // Secondary Fallback: Gemini API
    if (geminiKey) {
      const parts = [{ text: `${SYSTEM_PROMPT}\n\nTeacher Input:\n${promptText}` }];
      if (imageBase64) {
        parts.push({ inlineData: { mimeType: imageMime, data: imageBase64 } });
      }
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json' }
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        return new Response(rawJson, {
          status: 200,
          headers: { 'Content-Type': 'application/json', 'X-AI-Provider': 'gemini-2.0-flash' }
        });
      }
    }

    return new Response(JSON.stringify({ fallback: true, error: 'Upstream AI API error' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ fallback: true, error: String(err.message || err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const config = {
  path: '/api/generate-paper'
};
