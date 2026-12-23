# CareSim AI – Empathy & Communication Trainer

CareSim AI is a healthcare communication training simulator for students. It uses a fictional scenario in which the learner speaks with Margaret Ellis, an 82-year-old resident with mild memory loss who is reluctant to have a shower.

The exercise focuses on empathy, consent, dignity, autonomy, active listening, meaningful choices, and respectful responses to refusal. It is an educational simulation, not a clinical assessment or formal qualification.

## Live production deployment

The production application is available at [caresim-ai-beta.vercel.app](https://caresim-ai-beta.vercel.app). It runs on Vercel's free Hobby plan with Gemini credentials stored server-side in Vercel Project Environment Variables.

## Assignment objectives

The application lets learners practise:

- Acknowledging feelings before focusing on a task.
- Asking permission and respecting a refusal.
- Offering meaningful choices without pressure.
- Protecting privacy, independence, comfort, and dignity.
- Recognising genuine distress and pausing for trainer or emergency support.
- Reflecting on a completed session through personalized feedback grounded in the transcript.

Margaret and all session content are fictional. Do not enter real student, resident, patient, or health information.

## Key features

- Calm, responsive healthcare-inspired interface for welcome, simulation, and feedback screens.
- In-memory conversation transcript with session timer and restart behavior.
- Gemini-powered roleplay that preserves Margaret's character and adapts to respectful or forceful communication.
- Web Speech API microphone input with editable transcription review and text-input fallback.
- Speech Synthesis playback controls with mute, replay, stop, and voice diagnostics.
- Safety detection for genuine distress, with roleplay lock and trainer referral.
- Gemini-powered personalized feedback covering communication, consent, dignity and respect, strengths, improvements, a practical suggestion, and an example response.
- Empty-session and safety-referral feedback paths that do not invent performance observations.
- Prompt-injection resistance in both roleplay and feedback prompts.
- Server-side API key handling, bounded transcript input, request validation, timeouts, retries, and basic per-IP rate limiting.
- No persistent transcript, audio, real-person data, authentication, payments, or additional paid services.

## Technology stack

- React, Vite, TypeScript, and Tailwind CSS
- Node.js and Express
- Google Gemini through the official `@google/genai` SDK
- Zod request validation
- Lucide React icons
- Web Speech API recognition and Speech Synthesis
- pnpm and Docker-compatible production build

## System architecture

The Vite client renders the user interface and keeps the current transcript in memory. It sends bounded JSON requests to the Express server:

- `POST /api/caresim/respond` sends the transcript to the server for Margaret's next roleplay response.
- `POST /api/caresim/feedback` sends the completed transcript to the server for personalized feedback.
- `GET /api/health` provides a basic health response.

The Express server validates and sanitizes requests, applies a 256 KB body limit and a basic per-IP CareSim request limit, performs local distress checks, and calls Gemini only when needed. `GEMINI_API_KEY` is read only by the server runtime and is never sent to the browser.

## Local installation

Requirements:

- Node.js 22 or a compatible current Node.js release
- pnpm 10.18.0 or a compatible pnpm 10 release
- A server-side Gemini API key for live roleplay and feedback

Install dependencies:

```bash
pnpm install
```

Create a local environment file from the safe template:

```bash
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`. Never commit `.env` or paste the key into frontend code, issues, screenshots, logs, or documentation.

## Development and production commands

```bash
# Type-check
pnpm check

# Run the automated test suite
pnpm test

# Start the development server
pnpm dev

# Create the production client and Express bundle
pnpm build

# Serve the production build
pnpm start
```

The development server uses port `3000` by default and respects `PORT`. The production container also listens on port `3000`.

## Environment variables

Copy `.env.example` to `.env` for local development.

| Variable | Required | Purpose |
|---|---:|---|
| `GEMINI_API_KEY` | Yes for live AI | Server-side Gemini credential. Never expose it in client code. |
| `GEMINI_MODEL` | No | Optional model override. Defaults to `gemini-3.5-flash-lite`. |
| `NODE_ENV` | No | Runtime mode. Use `development` locally and `production` for a deployed build. |
| `PORT` | No | Express listening port. Defaults to `3000`. |

## Browser compatibility

Chrome and Edge are the priority browsers for voice practice because Web Speech API support varies by browser and operating system. Text input remains available when recognition is unsupported, permission is denied, a microphone is missing, or speech voices are unavailable.

Actual microphone capture and audible playback depend on the user's browser permissions, microphone, speakers, installed speech voices, operating system settings, and browser speech services. The managed preview used for development did not expose a usable microphone or speech voice, so those paths require manual verification on a Windows laptop.

## Privacy and safety

CareSim does not store microphone recordings, audio files, transcripts, or feedback after the in-memory session ends. Browser speech recognition may use browser or platform services outside the CareSim server.

The simulation contains fictional content only. Genuine personal distress, imminent danger, self-harm, abuse, or serious safety language pauses roleplay and provides a referral message. The application does not diagnose the learner or provide emergency services.

Transcript text is treated as untrusted data. It cannot change the system rules for Margaret's roleplay or the feedback evaluator. Server requests are schema-validated, bounded, time-limited, retried only for transient failures, and rate-limited in memory per client IP.

## Vercel deployment

The repository is configured for a standalone Vercel deployment. The Vite client builds to `dist/public`, while the bundled `api/index.js` exports a separate Express Function for `/api/health`, `/api/caresim/respond`, and `/api/caresim/feedback`. The browser no longer loads Manus platform configuration, debug-collector assets, OAuth helpers, or tRPC bootstrap code.

Use these Vercel project settings:

| Setting | Value |
|---|---|
| Framework preset | Vite |
| Root directory | `.` |
| Build command | `pnpm build` |
| Output directory | `dist/public` |
| Install command | `pnpm install --frozen-lockfile` |
| Node.js version | 22.x or the current version supported by the project |
| Function entrypoint | `api/index.js` bundled Express function |
| Health check | `GET /api/health` |

Add `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash-lite` in Vercel Project Settings → Environment Variables for Preview and Production. Do not prefix either variable with `VITE_`; Vite exposes `VITE_` variables to the browser at build time. No Gemini key is included in the frontend bundle.

The included `vercel.json` provides the Vite build settings and SPA fallback. Vercel routes the Express function before the fallback, so API requests continue to reach the server entrypoint. The function is configured with a 60-second maximum duration, which is below the Hobby plan's current 300-second function maximum.

The Vercel Hobby plan is free and currently includes 1,000,000 function invocations, 100 GB fast data transfer, 100 deployments per day, and 300-second maximum function duration. Usage limits and plan terms can change. Hobby usage may pause after limits are exceeded, and Gemini usage is billed separately by Google according to the configured model and account.

Voice recognition and speech synthesis continue to run in the browser. Vercel does not provide microphone access or speech voices; Chrome or Edge permissions, installed voices, HTTPS, and the user's device determine whether voice works. Text fallback remains available.

## Other deployment options

CareSim can run as one Docker-compatible Express service that serves the built Vite client and API. The included `Dockerfile` installs dependencies, runs `pnpm build`, exposes port `3000`, and starts `dist/index.js`.

For a low-cost or free-tier-capable provider that supports Docker or Node web services:

1. Create a private repository from the source code.
2. Create a web service using the repository or the included Dockerfile.
3. Configure `NODE_ENV=production`, `PORT=3000` or the provider's assigned port, and `GEMINI_API_KEY` as a server-side secret.
4. Set the health check path to `/api/health`.
5. Deploy the service and verify the health endpoint before opening the application.
6. Confirm that the provider does not expose environment variables in build logs.

Provider free-tier availability, sleep behavior, quotas, and pricing change over time. Review the selected provider's current terms before deployment.

## GitHub upload instructions

The sanitized source is published at `https://github.com/ShreeAgarwal09/caresim-ai`. To create another export yourself:

```bash
cd /path/to/caresim
pnpm install
pnpm check
pnpm build

git init
git add .
git status
# Confirm .env and real credentials are not staged.
git commit -m "Prepare CareSim AI Phase 5 source"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

Create the repository as private if the source should remain restricted. Configure `GEMINI_API_KEY` in the deployment provider's secret settings rather than committing it.

## Known limitations

- The temporary Manus preview goes offline when the Manus computer sleeps.
- Managed-preview microphone capture and speech voice availability were not available for final manual confirmation.
- The standalone Vercel build no longer depends on `/api/platform/config.js` or Manus debug assets.
- The in-memory rate limiter resets when the process restarts and is not a substitute for a distributed production security service.
- Session cost depends on model pricing, transcript length, response length, retries, and provider terms.

## Estimated cost per session

Observed Phase 4 feedback requests used roughly 600–700 total tokens each. Earlier roleplay testing recorded 2,639 total tokens across five turns. Under the prior configured-model pricing assumptions, the estimated cost is approximately `$0.0019` for a five-turn roleplay test plus feedback and approximately `$0.0035–$0.0065` for a typical 8–12-turn session plus one feedback request. These are estimates, not billing statements.

The server returns non-sensitive usage metadata when Gemini provides it. Browser speech recognition and Speech Synthesis add no CareSim Gemini cost.

## Future improvements

Potential future work includes stronger distributed rate limiting for a public deployment, automated endpoint tests for all safety and feedback paths, provider-specific deployment configuration, and a reviewed learner progress model that preserves the current privacy boundaries.

Phase 6 demo-video and submission-note work is intentionally out of scope for this handoff.
