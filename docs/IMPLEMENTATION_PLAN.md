# Pratikruti Web App: Implementation Plan

## 1. Goal
A responsive, Ayurveda-themed website where a user:
1. Enters their details (Name, Designation, Function, E.No) and optionally their Raashi, Nakshatra and Gotra.
2. Answers the Pratikruti questionnaire on a 1–5 Likert scale.
3. Gets an AI-generated Pratikruti character report from Google Gemini, grounded in the Pratikruti model.
4. Shares the result through a link, WhatsApp, the native share sheet or PDF.

Source of truth: `Latest Pratikruti Questionnaire and Results.xlsx`. It has already been converted into
`src/data/questionnaire.json` by `scripts/extract_questions.py`. **Do not hand-edit the questions; re-run the script.**

## 2. Stack
| Layer | Choice | Why |
|---|---|---|
| Frontend | Vite + React 18 + TypeScript | Small and fast, with no SSR needs |
| Styling | Tailwind CSS v3 | Quick responsive layout |
| Routing | `react-router-dom` (`/`, `/quiz`, `/result`) | |
| Charts | Hand-written SVG/CSS bars, no chart library | Smaller bundle |
| Sharing | `lz-string` to compress the result into the URL hash | No database needed |
| Backend | One Vercel serverless function, `api/analyze.ts` | Keeps the API key off the client |
| AI | `@google/genai` SDK, model `gemini-2.5-flash` (configurable with `GEMINI_MODEL`) | Cheap and supports JSON-schema output |

Env vars: `GEMINI_API_KEY` (required, server only), `GEMINI_MODEL` (optional). Provide `.env.example`.
**Never** prefix the key with `VITE_` or reference it from `src/`.

Local dev: `npx vercel dev` runs the frontend and `/api` together. Also add a Vite dev proxy fallback
(`server/dev-api.ts`, run with `tsx`) so `npm run dev` works without the Vercel CLI. Keep it simple: a tiny
node `http` server on port 8787 that imports the same handler logic from `api/_lib/analyze.ts`.

## 3. Data model (`src/data/questionnaire.json`, already generated)
- `scale[]`: the 1–5 labels.
- `sections[]`: `{ id, group, label, code, archetype, questions: [{ n, text }] }`, plus:
  - raashi sections: `raashi`, `western`
  - nakshatra sections: `nakshatras[]`
  - gotra sections: `gotra`
- `group` ∈ `guna` (Q1–45), `dosha` (Q46–75), `indicator` (Q76–89), `raashi` (Q90–149), `nakshatra` (Q150–194), `gotra` (Q195–234).
- `reference`: lookup maps `gunaMotivation`, `doshaStyle`, `raashiArchetype`, `raashiWestern`, `nakshatraArchetype` (each nakshatra name → archetype), `gotraArchetype`.
- `promptTemplate`: the original prompt from the sheet (the 12 report sections).

Known data quirk: the sheet's reference table calls Kanya "Perfectionist", but its questions call it
"Quality Champion". Use **Quality Champion** everywhere (the JSON already does).

## 4. Questionnaire flow (rules from the sheet)
- **Intro step**: Name (required), Designation, Function, E.No, plus three optional dropdowns for Raashi (12), Nakshatra (27,
  from `reference.nakshatraArchetype` keys) and Gotra (8). Each dropdown includes "I don't know".
- **Short path**: if **all three** of Raashi, Nakshatra and Gotra are known, ask only Q1–75 (guna + dosha).
- **Full path**: otherwise ask all 234 questions. Q76–89 (indicators) are asked only on the full path.
- Answering UI: one section per screen (heading shows group and section name, e.g. "3 Gunas · Sattva"). Each question
  is a row of 5 pill buttons (1–5 with labels; short labels on mobile). A sticky top progress bar shows
  "Section x of y · n/total answered". Back/Next buttons; Next is disabled until every question on the screen is answered.
  Number keys 1–5 answer the focused question and move to the next one.
- Save progress to `localStorage` (`pratikruti:v1`) so a refresh doesn't lose answers. Offer "Resume" / "Start over" on the landing page.

## 5. Scoring (`src/lib/scoring.ts`, pure functions)
- Section score = mean of its answers (1–5). Percent = `(mean − 1) / 4 × 100`, rounded.
- **Primary Guna** = highest of Sattva/Rajas/Tamas. **Primary Dosha** = highest of Vata/Pitta/Kapha.
  Tie-break: keep sheet order, and set `tie: true` so the prompt can mention a blended profile.
- **Raashi / Nakshatra cluster / Gotra archetypes**:
  - If the user supplied a value, map it through `reference.*` (source = `"declared"`).
  - Otherwise take the highest-scoring section in that group (source = `"assessed"`), and keep the top 3 for display.
  - The guna and dosha scores still feed the report in the declared case.
- Indicators (full path only): rank them and pass the top 3 as supporting signals. The sheet doesn't map them to an output.
- Output type `Profile`: `{ person, path: 'short'|'full', guna:{primary, scores}, dosha:{primary, scores},
  raashi:{name?, archetype, source, top3?}, nakshatra:{...}, gotra:{...}, indicators?:top3 }`.

## 6. AI report: grounded prompt (lightweight RAG)
The knowledge base is small (the model tables in the sheet), so retrieval is **context injection**, with no vector DB:
the server builds a "Pratikruti model" block from `reference` + section definitions and puts it into the prompt
with the user's computed profile. This keeps the answers grounded in the user's own model at minimal cost.

`api/_lib/prompt.ts` builds:
- **System instruction**: "You are a Pratikruti model expert. Pratikruti maps Ayurvedic Gunas, Doshas and Vedic
  archetypes (Raashi, Nakshatra cluster, Gotra) to workplace character and leadership. Use ONLY the model below.
  Be specific, warm and practical. No medical, astrological-prediction or fortune-telling claims."
- **Model context**: the guna→motivation, dosha→style, raashi→archetype, nakshatra cluster→nakshatras and
  gotra→archetype tables, plus each archetype's question statements (as trait descriptions).
- **User block**: name, designation, function, primary guna/dosha with all scores, the three archetypes (declared or
  assessed, with scores), and the indicators.
- **Task**: the sheet's `promptTemplate` with the user's actual values substituted. The template asks for these
  12 parts: signature, essence, profile, core strengths, potential challenges, leadership styles, suitable roles,
  character statement, development summary, top 5 growth priorities (current / future / actions), growth formula
  (continue / reduce / develop), and personal growth statement.

Call Gemini with `responseMimeType: "application/json"` and a `responseSchema`:
```ts
{
  signature: string,            // e.g. "Rajas · Pitta · Sage · Explorer · Innovator"
  essence: string,
  profile: string,
  coreStrengths: string[],      // 5–7
  potentialChallenges: string[],// 4–6
  leadershipStyles: string[],   // 3–5
  suitableRoles: string[],      // 5–8
  characterStatement: string,
  developmentSummary: string,
  growthPriorities: { area: string, current: string, future: string, actions: string[] }[], // exactly 5
  growthFormula: { continueDoing: string[], reduce: string[], develop: string[] },
  personalGrowthStatement: string
}
```
`temperature: 0.7`, `maxOutputTokens: 4096`. Validate the response shape on the server and return 502 if it is invalid.

### API contract: `POST /api/analyze`
- Request: `{ profile: Profile }` (the client sends computed scores, not raw answers, to keep the payload small).
- The server validates input: names ≤ 100 chars, enums checked against `reference`, scores in 0–100. Reject with 400.
- Response 200: `{ report: Report, model: string }`. Errors: `{ error: string }` with 400/500/502.
- Basic abuse limit: in-memory per-IP limit of 10 requests/hour (best effort; note in README that it resets per instance).

## 7. Results page (`/result`)
- **Hero card**: name, designation, the **Pratikruti Signature** as 5 chips (Guna, Dosha, Nakshatra, Raashi, Gotra),
  and the character statement in large serif italics.
- **Score panels**: Guna bars (3), Dosha bars (3), and the top 3 for each assessed archetype group, with "declared"/"assessed" badges.
- **Report sections** 2–12 as cards: lists as bullet chips, growth priorities as a 5-row table on desktop and
  stacked cards on mobile, and the growth formula as 3 columns (Continue / Reduce / Develop).
- Loading state: animated lotus/mandala spinner with rotating messages ("Balancing your doshas…").
  Error state with Retry.
- **Share bar**:
  - The share link is `/result#r=<lz-string compressToEncodedURIComponent(JSON.stringify({profile, report}))>`.
    Opening the link renders the stored report with no API call.
  - Buttons: Native Share (`navigator.share`, if available), WhatsApp (`https://wa.me/?text=`), Copy link,
    Download PDF (`window.print()` with a print stylesheet that hides nav/buttons and keeps the colors).
  - Open Graph/meta tags in `index.html` (title, description, theme color) for decent link previews.
- "Retake assessment" clears storage.

## 8. Visual design (Ayurveda theme)
- Palette (Tailwind theme extension): `saffron #E07A1F`, `turmeric #E9B44C`, `leaf #5B7F3A`, `sage #8FA77A`,
  `earth #6B4226`, `sandal #F6EBD9` (page background), `ivory #FFFBF3` (cards), `ink #2E2A24` (text).
- Fonts (Google Fonts): **Cormorant Garamond** for headings, **Mulish** for body text.
- Motifs: a subtle inline-SVG mandala watermark in the hero and result header, a leaf-vine divider between sections,
  rounded-2xl cards with soft warm shadows, and pills that fill saffron when selected.
- Landing page: hero ("Discover your Pratikruti, your natural character signature"), a 3-step explainer
  (Answer → Analyse → Grow), cards for the five lenses (Guna, Dosha, Raashi, Nakshatra, Gotra) and a CTA.
- Responsive breakpoints: mobile-first. At 360px wide, Likert pills wrap into a 5-column grid with numbers only and
  the label appears under the selection. Desktop uses a max width of 3xl for the quiz and 5xl for results.
- Accessibility: each Likert row is a `radiogroup` with labeled radios, visible focus rings and AA contrast.

## 9. File structure
```
d:\PRATIKRUTI
├─ api/
│  ├─ analyze.ts            # Vercel handler (thin)
│  └─ _lib/{analyze.ts, prompt.ts, schema.ts, validate.ts}
├─ server/dev-api.ts        # local fallback server for `npm run dev`
├─ scripts/extract_questions.py   # (exists)
├─ src/
│  ├─ data/questionnaire.json     # (exists)
│  ├─ lib/{scoring.ts, share.ts, storage.ts, types.ts}
│  ├─ components/{Layout, Mandala, LikertRow, ProgressBar, ScoreBar, SignatureChips, ReportSection, ShareBar, Loader}.tsx
│  ├─ pages/{Landing, Quiz, Result}.tsx
│  ├─ main.tsx, App.tsx, index.css
├─ index.html, vite.config.ts, tailwind.config.js, postcss.config.js, tsconfig*.json
├─ vercel.json (only if needed), .env.example, .gitignore (.env, node_modules, dist)
└─ README.md                # setup, env, run, deploy to Vercel
```

## 10. Implementation order
1. Scaffold Vite React TS + Tailwind + router; theme, fonts, Layout, Mandala.
2. `types.ts`, `scoring.ts`, `storage.ts`; Landing + Intro form + Quiz with both paths.
3. Server: prompt builder, schema, validation, Gemini call, dev server, Vite proxy `/api → 8787`.
4. Result page, share encode/decode, print CSS.
5. README and `.env.example`; `npm run build` must pass with zero TS errors.

## 11. Done when
- `npm run build` passes and `npx tsc --noEmit` is clean.
- Short path asks exactly 75 questions; full path asks 234 (checked from `questionnaire.json`, not hard-coded).
- With `GEMINI_API_KEY` set, completing the quiz shows all 12 report parts.
- The share link opened in a fresh browser renders the same report without calling `/api/analyze`.
- `grep -r GEMINI_API_KEY src dist` finds nothing.
- Layout works at 360px, 768px and 1280px widths (no horizontal scroll).
