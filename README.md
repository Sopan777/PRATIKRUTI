# Pratikruti Web App

A responsive, Ayurveda-themed web application that maps Ayurvedic Gunas, Doshas, and Vedic archetypes (Raashi, Nakshatra, Gotra) to workplace character and leadership style.

## Features

- **Adaptive Assessment**: 75 questions if Raashi/Nakshatra/Gotra are known, otherwise 234 questions
- **AI-Powered Analysis**: Google Gemini generates personalized character reports grounded in the Pratikruti model
- **Beautiful Ayurveda Theme**: Warm color palette, custom fonts, and mandala motifs
- **Easy Sharing**: Share results via link, WhatsApp, native share, or PDF download
- **Progressive**: Auto-saves progress to localStorage

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Routing**: react-router-dom
- **Backend**: Vercel serverless functions
- **AI**: Google Gemini API (`gemini-3.5-flash-lite`)
- **Sharing**: lz-string for URL compression

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your Google Gemini API key:

```
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

**Important**: Never commit `.env` to version control. The API key must remain server-side only.

### 3. Get a Google Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Paste it into your `.env` file

## Development

### Option 1: Using Vercel CLI (Recommended)

The Vercel CLI runs both the frontend and API together:

```bash
npx vercel dev
```

Then open [http://localhost:3000](http://localhost:3000)

### Option 2: Separate Frontend + API

Run the frontend and API server separately:

```bash
# Terminal 1 - API server
npm run api:dev

# Terminal 2 - Frontend
npm run dev
```

The frontend runs on port 5173 and proxies `/api` requests to the dev server on port 8787.

## Build

Build for production:

```bash
npm run build
```

This compiles TypeScript and builds the Vite bundle to `dist/`.

## Type Checking

Run TypeScript type checking without emitting files:

```bash
npx tsc --noEmit
```

## Deployment to Vercel

### 1. Install Vercel CLI

```bash
npm install -g vercel
```

### 2. Deploy

```bash
vercel
```

Follow the prompts to link or create a Vercel project.

### 3. Set Environment Variables

In the Vercel dashboard:

1. Go to your project → Settings → Environment Variables
2. Add `GEMINI_API_KEY` with your API key
3. Optionally add `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`)

### 4. Deploy to Production

```bash
vercel --prod
```

## Project Structure

```
d:\PRATIKRUTI
├── api/
│   ├── analyze.ts              # Vercel serverless handler
│   └── _lib/
│       ├── analyze.ts          # Core analysis logic
│       ├── prompt.ts           # Prompt builder
│       ├── schema.ts           # JSON schema for Gemini
│       └── validate.ts         # Input validation
├── server/
│   └── dev-api.ts              # Local dev server
├── src/
│   ├── components/             # React components
│   ├── lib/                    # Scoring, storage, sharing
│   ├── pages/                  # Landing, Quiz, Result
│   ├── data/
│   │   └── questionnaire.json  # Questions + reference data
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── scripts/
│   └── extract_questions.py    # Converts Excel to JSON
├── docs/
│   └── IMPLEMENTATION_PLAN.md  # Full specification
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## Data Source

The questionnaire is generated from `Latest Pratikruti Questionnaire and Results.xlsx` using:

```bash
python scripts/extract_questions.py
```

**Do not hand-edit** `src/data/questionnaire.json`. Always regenerate from the Excel source.

## Assessment Paths

- **Short Path** (75 questions): If user declares Raashi, Nakshatra, and Gotra
- **Full Path** (234 questions): If any of the three are unknown

## Rate Limiting

The API enforces a basic in-memory rate limit of **10 requests per hour per IP address** to prevent abuse. This resets when the serverless function is redeployed or cold-starts.

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive breakpoints: 360px (mobile), 768px (tablet), 1280px (desktop)
- Native share API supported on mobile devices

## License

ISC

## Support

For issues or questions, refer to the [implementation plan](docs/IMPLEMENTATION_PLAN.md).
