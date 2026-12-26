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

Edit `.env` and add your API keys:

```
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
NVIDIA_API_KEY=your_nvidia_api_key_here
NVIDIA_MODEL=nvidia/nemotron-3.5-lightning-30b-a3b
ADMIN_PASSWORD=your_random_16_char_password
ADMIN_SESSION_SECRET=optional_explicit_secret
DATABASE_URL=postgresql://user:password@host/database
```

**Important**: Never commit `.env` to version control. The API keys and admin password must remain server-side only.

### 3. Get API Keys

**Google Gemini API Key:**
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Paste it into your `.env` file

**NVIDIA NIM API Key:**
1. Visit [NVIDIA NIM](https://build.nvidia.com/)
2. Create an API key
3. Paste it into your `.env` file

The app uses Google Gemini as the primary provider with NVIDIA NIM as an automatic fallback.

### 4. Database Setup (Optional but Recommended)

The app uses Neon Postgres for anonymous analytics and durable rate limiting. Without a database, the app falls back to in-memory rate limiting and skips analytics.

**To enable analytics:**

1. Go to your Vercel project → Storage → Create Database
2. Select **Neon Postgres** from the marketplace
3. Connect it to your project (Vercel automatically adds `DATABASE_URL`)
4. Redeploy your project
5. Optionally run the initialization script locally:
   ```bash
   npm run db:init
   ```

**What's stored:**
- Anonymous event counts (page views, test starts/completions, PDF downloads, shares)
- Aggregate result categories (Guna, Dosha, Raashi, Nakshatra, Gotra names only)
- Provider performance metrics (Gemini vs NVIDIA, avg duration)
- Rate limit counters (hashed IP keys, never raw IPs)

**What's NOT stored:**
- No names, ages, or personal information
- No report text or answers
- No raw IP addresses or user agents

### 5. Admin Panel Setup

The admin panel (`/admin`) is password-protected and provides:
- Real-time health checks for Gemini and NVIDIA providers
- Deployment information (environment, region, git commit)
- Application metrics (question counts, rate limits)
- Test report generation to verify both providers
- **Analytics dashboard** (visits, completions, funnel, device split, top results, hourly rate limit monitoring)

To enable the admin panel:

1. Generate a random 16-character password and add it to `.env`:
   ```
   ADMIN_PASSWORD=your_random_password
   ```

2. Optionally, add an explicit session secret (otherwise it derives from the password):
   ```
   ADMIN_SESSION_SECRET=your_secret_key
   ```

3. Access the admin panel at `/admin` and log in with your password.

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
2. Add `GEMINI_API_KEY` with your Google API key
3. Add `NVIDIA_API_KEY` with your NVIDIA API key
4. Add `ADMIN_PASSWORD` with a secure random password (16+ characters)
5. Optionally add `GEMINI_MODEL`, `NVIDIA_MODEL`, and `ADMIN_SESSION_SECRET`

**For analytics and persistent rate limiting:**

6. Go to Storage → Create Database → Select **Neon Postgres**
7. Connect it to your project (this automatically adds `DATABASE_URL`)
8. Redeploy to activate the database connection

The admin panel will be accessible at `https://your-domain.vercel.app/admin`.

### 4. Deploy to Production

```bash
vercel --prod
```

## Project Structure

```
d:\PRATIKRUTI
├── api/
│   ├── analyze.ts              # Vercel serverless handler
│   ├── track.ts                # Analytics event tracking
│   ├── admin/
│   │   ├── login.ts            # Admin authentication
│   │   ├── status.ts           # Provider health & deployment info
│   │   ├── stats.ts            # Analytics dashboard data
│   │   ├── settings.ts         # Rate limit configuration
│   │   └── test-report.ts      # Test report generation
│   └── _lib/
│       ├── analyze.ts          # Core analysis logic
│       ├── auth.ts             # Token signing & verification
│       ├── db.ts               # Neon Postgres client & queries
│       ├── prompt.ts           # Prompt builder
│       ├── schema.ts           # JSON schema for Gemini
│       └── validate.ts         # Input validation
├── server/
│   └── dev-api.ts              # Local dev server
├── src/
│   ├── components/             # React components
│   ├── lib/                    # Scoring, storage, sharing, tracking
│   ├── pages/                  # Landing, Quiz, Result, Admin, AdminAnalytics
│   ├── data/
│   │   └── questionnaire.json  # Questions + reference data
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── scripts/
│   ├── extract_questions.py    # Converts Excel to JSON
│   ├── sample-profile.json     # Test profile
│   ├── db-init.ts              # Database initialization script
│   └── test-admin.ts           # Local admin test script
├── docs/
│   ├── IMPLEMENTATION_PLAN.md  # V1 specification
│   └── PLAN_V2.md              # V2 mobile-first redesign
├── index.html
├── package.json
├── vite.config.ts
├── vercel.json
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

The API enforces rate limiting to prevent abuse:

- **Per-IP limit**: Default 10 requests/hour (configurable via admin panel)
- **Global limit**: Default 200 requests/hour (configurable via admin panel)

With a database connected, rate limits are durable across serverless function instances. Without a database, the app falls back to in-memory rate limiting (resets on cold starts).

Rate limit events are tracked anonymously (using hashed IP keys, not raw IPs) and visible in the admin analytics dashboard.

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive breakpoints: 360px (mobile), 768px (tablet), 1280px (desktop)
- Native share API supported on mobile devices

## Privacy

**Anonymous analytics only. No personal data stored.**

The app collects only:
- Anonymous event counts (page views, test starts/completions)
- Aggregate result categories (Guna/Dosha/Raashi names only, no report text)
- Device type (mobile/desktop/tablet, derived from screen width on client)
- Provider performance metrics (which AI model, response time)

The app does NOT collect:
- Names, ages, or any personal information
- Report text or questionnaire answers
- Raw IP addresses (only hashed keys for rate limiting)
- User agents or tracking cookies

## License

ISC

## Support

For issues or questions, refer to the [implementation plan](docs/IMPLEMENTATION_PLAN.md).
