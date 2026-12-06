# MindBloom

MindBloom is a Next.js 16 wellbeing prototype with server API routes that save mood check-ins, journal entries, the profile, saved books and anonymous community posts. Data is stored in Supabase (Postgres) when configured, so it survives deploys on Render, and in a local JSON file during development.

## Requirements

- Node.js 20.9+ (Node 22 recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Without Supabase variables, the backend creates `data/mindbloom.json` automatically on the first save. Notes from the earlier single-journal version are migrated into a dated note automatically. That file is intentionally ignored by Git because it contains personal journal and wellbeing data.

## Mood-driven workflow

1. On **Home**, pick how you feel. The choice is saved and restored after a reload.
2. The whole UI takes on that mood's accent colour.
3. **Books** shows only that mood's curated shelf (6 books per mood, `MOOD_BOOKS` in `lib/books.ts`).
4. **Resources** shows only the few tools chosen for that mood (`MOOD_RESOURCES` in `lib/resources.ts`); journal prompts are also mood-specific.
5. Change the mood (top bar or Home) and both tabs change completely. With no mood chosen, both tabs ask for a check-in first.

## What's included

- **Book Mood Suggestor** – 40 books tagged by mood, with mood filters, search and a saved reading list. The catalogue is bundled in `lib/books.ts`, so it always shows, with no API key or network needed.
- **Guided companion** – Bloom replies from predetermined, keyword-based responses (`lib/companion.ts`) and suggests books and resources. If `GEMINI_API_KEY` (Google AI) is set it tries Gemini first, and falls back to the guided replies on any error, including quota or "tokens exhausted" errors. Messages about self-harm always get the fixed safety reply.
- **My journal** – notes-app style. Every note keeps the date and time it was written and last edited, saves automatically, can be searched, tagged with a mood and deleted.
- **My profile** – display name, bio, avatar, colour and focus areas, plus activity stats, data download and delete-all.
- **Resources** – every card opens a full page (breathing guide, grounding, journal prompts, stress guide, helplines and more), served by the backend.

## API routes

Routes that read or write personal data need an `x-client-id` header. The browser creates a random ID and stores it in local storage. This is a lightweight demo partition, **not authentication**.

| Route | Purpose |
| --- | --- |
| `GET /api/data` | Everything saved for this browser (profile, notes, check-ins, saved items, posts) |
| `POST /api/data` | `{ "type": "mood" \| "saved" \| "post", ... }` |
| `DELETE /api/data` | Permanently delete everything stored for this browser |
| `GET /api/journal` | List notes, newest edit first |
| `POST /api/journal` | `{ "text"?, "mood"? }` creates a note; the server stamps `createdAt` |
| `PUT /api/journal/:id` | `{ "text"?, "mood"? }` edits a note and updates `updatedAt` |
| `DELETE /api/journal/:id` | Delete a note |
| `GET /api/profile` / `PUT /api/profile` | Read or save the profile |
| `GET /api/books?mood=Anxious&q=sleep` | Predetermined book catalogue (no client ID needed) |
| `GET /api/books/meta?ids=a,b` | Real cover, links, year, pages and rating for catalogue books (Google Books, then Open Library) |
| `POST /api/recommend` | `{ "text": "I feel lonely and tired", "mood"? }` returns matched books with a match % and a reason |
| `GET /api/resources?mood=Anxious` | Only the resources chosen for that mood (also `?q=&category=` to search all) |
| `GET /api/resources/:id` | Full content of one resource |
| `GET /api/health` | Health check; reports the active storage backend |
| `POST /api/chat` | `{ "messages": [...], "mood"? }` returns `{ reply, source: "ai" \| "guided", books, resource, crisis }` |

### Chat and AI keys

Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY` (free at https://aistudio.google.com/apikey) to enable Gemini replies. `GEMINI_MODEL` defaults to `gemini-2.0-flash`. Leave it empty to use only the guided companion. The key stays on the server and must never be placed in a `NEXT_PUBLIC_` variable.

## Deploy on Render (with Supabase so mood, journal and profile are kept)

1. **Supabase (free):** create a project at supabase.com. Open *SQL Editor*, paste the contents of `supabase/schema.sql` and run it. Then open *Settings -> API* and copy the **Project URL** and the **service_role** key.
2. **Render:** *New + -> Web Service* -> pick this GitHub repo (or *New + -> Blueprint* to use `render.yaml`).
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Health check path: `/api/health`
   - If `package.json` is not at the repo root, set *Root Directory* to its folder.
3. **Environment variables** (Render dashboard, never in Git): `NODE_VERSION=22`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `GEMINI_API_KEY`.
4. After deploy, open `https://<your-app>.onrender.com/api/health`. It should return `{"ok":true,"storage":"supabase"}`.

The `service_role` key bypasses Row Level Security: keep it server-side only and never put it in a `NEXT_PUBLIC_` variable. Render's free plan sleeps after inactivity, so the first request can take about a minute.

## Important deployment and privacy notes

- The JSON file store is for local development only. On Render the disk is wiped on every deploy and restart, so use Supabase. If Supabase is configured but offline (project paused, wrong URL, table missing), the app no longer breaks: it saves to the local file (or memory) and retries Supabase every 30 seconds. `/api/health` shows `storage`, `degraded` and a plain-English `problem` so you can see what to fix. Free Supabase projects pause after a week of inactivity: open the dashboard and click Restore.
- The generated browser ID is not proof of identity. Anyone who obtains it could impersonate that browser profile. Do not treat this demo as secure storage for sensitive health information.
- Community posts have no live moderation, reporting or abuse-prevention system. Keep the community demo-only until those safeguards exist.
- Bloom is a supportive wellbeing prototype, not a therapist, diagnostic service or emergency service. It must not be used as a substitute for professional care.
- Do not commit `.env.local` or `data/mindbloom.json` to source control.

## Main project structure

```text
app/
  api/                  # data, journal, profile, books, resources, chat routes
  components/           # Books, Resources, Journal, Profile, BreathingGuide views
  page.tsx              # App shell, Home, Companion, Community
  layout.tsx
  globals.css
supabase/
  schema.sql            # Run once in the Supabase SQL Editor
render.yaml             # Optional Render Blueprint
lib/
  store.ts              # Persistence: Supabase (Postgres) or local JSON file
  books.ts              # Predetermined book catalogue
  resources.ts          # Resource content
  companion.ts          # Guided (no-API) companion replies
  types.ts, server.ts, api-client.ts, format.ts
```
