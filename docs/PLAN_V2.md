# Pratikruti v2: Mobile-first redesign, branding, PDF report, tests

This plan builds on `docs/IMPLEMENTATION_PLAN.md` (v1, already implemented and live at https://pratikruti.vercel.app).
Keep everything in v1 that this plan doesn't change: the data in `src/data/questionnaire.json`, the scoring rules, the
Gemini JSON schema, `/api/analyze` and share links.

User decisions (final):
1. Two start options: **Quick test (75 Q)** and **Full test (234 Q)**.
2. Personal details: **Name and Age only**, plus the optional Raashi, Nakshatra and Gotra. Remove Designation, Function and E.No everywhere.
3. The report stays workplace/leadership focused (keep the 12 parts from the sheet's prompt).
4. Branding: our choice (below).
5. Download: a professionally designed, branded PDF.

Most users will be on **mobile**. Design for a 360–430px width first and make it scale up.

## 1. Branding
- Name: **Pratikruti**. Tagline: **"Discover your natural character signature."** Sub-line: "Ancient Ayurvedic wisdom · Modern leadership insight".
- Logo: an inline SVG lotus (5 petals) inside a thin mandala ring, in saffron→turmeric gradient petals with a leaf-green base.
  Make it a reusable `<Logo size variant="full|mark" />` component (mark = icon only, full = icon + wordmark in Cormorant Garamond).
- Keep the v1 palette (saffron #E07A1F, turmeric #E9B44C, leaf #5B7F3A, sage #8FA77A, earth #6B4226, sandal #F6EBD9, ivory #FFFBF3, ink #2E2A24).
  Add a deep accent `maroon #7A2E1F` for headings/PDF headers.
- Assets in `public/`: `favicon.svg`, `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `og-image.png` (1200×630:
  logo, name, tagline on a sandal background with a mandala). Generate the PNGs from the SVG with a small Node script
  (`scripts/gen-icons.mjs` using `sharp` as a devDependency) and commit the outputs.
- `index.html`: title, description, theme-color #E07A1F, Open Graph + Twitter tags with an absolute og:image URL
  `https://pratikruti.vercel.app/og-image.png`, and a link to `manifest.webmanifest` (name, short_name, icons, display standalone,
  background sandal). No service worker.
- Footer on every page: small logo, tagline, "© Pratikruti" and a one-line disclaimer ("For self-reflection and development;
  not medical or astrological advice.").

## 2. Personal details (remove the workplace fields)
- `PersonInfo` becomes `{ name: string; age: number; raashi?; nakshatra?; gotra? }`.
- Update `types.ts`, `Quiz.tsx`, `Result.tsx`, `api/_lib/prompt.ts` (send Name and Age) and `api/_lib/validate.ts`
  (name 1–100 chars, age an integer 10–100).
- Bump the storage key to `pratikruti:v2` so old saved progress is ignored. Old share links that contain the removed
  fields must still render (just ignore the extra fields).

## 3. Flow and the two options
- Landing → **Choose your path** screen with two large animated cards:
  - **Quick test**: "75 questions · ~8 min · for those who know their Raashi, Nakshatra & Gotra". Asks for Name, Age and
    **required** Raashi, Nakshatra and Gotra, then Q1–75.
  - **Full test**: "234 questions · ~25 min · no birth details needed". Asks for Name and Age only, then all 234 questions.
- Scoring stays as in v1: values the user declared are mapped through `reference`; the rest are assessed from answers.
- Keep progress saved in localStorage with Resume / Start over.

## 4. Mobile-first interactive quiz
- **One question per screen** on mobile (keep the section heading as a small label above it). On ≥768px, allow the
  current one-section-per-screen layout or keep one question; choose whichever is simpler, but mobile must be one question.
- Answer UI: 5 large tappable options stacked vertically (min 52px tall, full width, number badge + label, emoji-free).
  Tapping an option animates the selection (scale + fill), triggers `navigator.vibrate?.(10)`, and **auto-advances** after ~250ms.
- Swipe right = previous question (touch handlers, no library). There's also a back arrow in the header.
- Sticky header: a circular progress ring around the lotus mark showing the overall %, plus "Q 12 / 75" and the section name.
- Section transition: a short interstitial card ("Now exploring: Doshas · Vata", with an icon and one line of meaning) that slides in.
- Milestone celebration at 25/50/75%: a brief petal-burst animation and an encouraging line.
- Use `100dvh`, safe-area insets (`env(safe-area-inset-bottom)`), no horizontal scroll, and inputs ≥16px font so iOS doesn't zoom.
  Native `<select>` for Raashi/Nakshatra/Gotra on mobile.

## 5. Animations (whole site)
- Add **`motion`** (Framer Motion, `motion/react`) as the only animation dependency.
- Landing: a slowly rotating mandala background, the lotus logo blooming on load (petals stagger open), a hero text
  fade-up, the 5-lens cards revealing on scroll (stagger), and floating petal particles (a CSS-only, lightweight effect).
- Page transitions: fade + slide between routes (`AnimatePresence`).
- Loader while the report generates: an animated lotus blooming in a loop, with rotating messages and an elapsed-time progress bar.
- Results: the signature chips pop in one by one, score bars and radial gauges animate from 0, and report cards fade up on scroll.
  Use collapsible accordions on mobile for the long sections.
- Respect `prefers-reduced-motion`: turn off the non-essential motion.
- Keep performance acceptable on mid-range phones: animate only transform/opacity, and keep at most ~20 particles.

## 6. Professional PDF report
- Client-side generation with **`jspdf`** (vector text, small output), **lazy-loaded** with dynamic `import()` only when
  the user taps Download. Embed the fonts as base64 TTF subsets (Cormorant Garamond for headings, Mulish for body), or fall
  back to Helvetica/Times if embedding is too heavy. Either is fine; the text must be real text and selectable.
- A4 portrait layout:
  - **Cover page**: logo, "Pratikruti Character Report", name, age, date, the 5-chip signature and the character statement.
  - **Score summary**: Guna and Dosha horizontal bars with percentages; Raashi, Nakshatra and Gotra archetypes with
    "declared/assessed" labels and their top-3 scores.
  - **Report sections 2–12** with consistent headings, bullet lists, the growth priorities as a table
    (Area | Current | Future | Actions) and the growth formula as 3 columns.
  - On every page: a header bar with a small logo and name, and a footer with the page number "x / y", the site URL and the disclaimer.
- File name: `Pratikruti-Report-<Name>-<YYYY-MM-DD>.pdf`.
- Download is available both on the results page and when opening a share link.
- Keep the Share bar from v1 (native share, WhatsApp, copy link). Also add "Share PDF" through `navigator.share({ files })`
  where the browser supports it.

## 7. Vercel
- In `vercel.json`, keep the existing SPA rewrite and add `"functions": { "api/analyze.ts": { "maxDuration": 60 } }`.
- The default model stays `gemini-3.5-flash` (`gemini-2.5-flash` is not available to this key).

## 8. Tests
Add **vitest** (devDependency); `npm test` runs the offline suite.
- `src/lib/scoring.test.ts`, which must cover:
  - All Rajas answers = 5 and all others = 1 → primary guna Rajas; same pattern for Sattva and Tamas; same for the 3 doshas.
  - Ties → `tie: true` and the sheet order is kept.
  - Percent mapping: mean 1 → 0, 3 → 50, 5 → 100.
  - Quick path: the declared Raashi/Nakshatra/Gotra map to the right archetypes (e.g. Dhanu → Explorer, Ashlesha → Sage,
    Vishwamitra → Innovator, Kanya → Quality Champion); the quick path has exactly 75 questions and the full path 234
    (computed from the JSON).
  - Full path: when one Raashi section's answers are highest, that archetype is assessed and it's first in the top 3.
    Same check for Nakshatra and Gotra.
  - The sheet example (Rajas, Pitta, Nakshatra Sage, Raashi Explorer, Gotra Innovator) produces exactly that signature input.
- `api/_lib/validate.test.ts`: rejects a missing name, age 5 or 150, an unknown raashi, and scores out of range; accepts a valid profile.
- `src/lib/share.test.ts`: encode→decode round trip; an old v1 link containing designation/eNo still decodes.
- **Live test (opt-in):** `npm run test:live` (`scripts/live-test.ts`, run with `tsx --env-file=.env`) sends 3 contrasting
  profiles to `analyzeProfile` directly. For each, it checks that all 12 fields exist, that there are exactly 5 growth
  priorities, and that the signature mentions the primary guna and dosha. It prints a short summary. Run it **once** at the end
  and include the summary in the final report. It must not run inside `npm test`.

## 9. Done when
- `npm run build`, `npx tsc --noEmit` and `npm test` all pass.
- `npm run test:live` passes once with the real key (or the failure is reported exactly).
- Designation, Function and E.No appear nowhere in `src/` or `api/`.
- There's no horizontal scroll at 360px, and the quiz answer buttons are ≥52px tall (check by code review of the classes).
- The PDF is generated without errors in the live test or in a small node smoke test of the PDF builder if that's feasible
  (the PDF builder should be a pure function `buildReportPdf(profile, report) → jsPDF` so it can be tested in Node).
- `GEMINI_API_KEY` doesn't appear in `src/` or `dist/`, and `.env` is not committed.
- Changes are committed in logical commits on `main` and pushed to `origin main` (Vercel auto-deploys).
