# Hotel Star Re-Assessment – Bishoftu

A web system for city-level re-assessment of hotel star ratings against
**ES 3808-1:2014 – Hotels – Rating Requirements and Classification** (Ethiopian Standards Agency).

Inspectors register each hotel and what it has. They then run a **full assessment**
of every criterion, regardless of the star the hotel holds today. The system:

1. Scores all 12 categories (Section 1: exterior, bedrooms, bathrooms; Section 2: everything else).
2. Finds the star supported by points. The minimum percentage must be reached in **both** sections:
   5★ Deluxe ≥ 90%, 5★ ≥ 80%, 4★ ≥ 70%, 3★ ≥ 60%, 2★ ≥ 50%, 1★ ≥ 30%, otherwise Basic.
3. Caps the result by the compulsory requirements for each star (25 requirements, e.g. ≥ 10 rooms,
   rooms ≥ 15 m², business centre for 3★+, dry cleaning for 4★+).
4. Flags criteria at the "unacceptable" level → 3-month remedy period with a deadline.
5. Compares the result with the star held today:
   - **below** → what must be improved to keep the current star (missing requirements, points short, criteria to raise);
   - **same** → rating confirmed, plus the path to the next star;
   - **above** → recommend applying for the higher star.
6. Administration: create sub-cities and the woredas under each; the hotel form and dashboard
   filters then offer only the woredas of the chosen sub-city. Renames carry through to hotel records.
7. City dashboard: star held vs star assessed, hotels at risk, upgrade candidates, weakest areas.

## Deploy on Render

1. In Render: **New → Blueprint**, connect this repository. `render.yaml` creates
   - a Node web service (`hotel-star-reassessment`)
   - a PostgreSQL database (`hotel-star-db`) and sets `DATABASE_URL`.
2. When the deploy finishes, open the service → **Environment** and copy the generated
   `APP_PASSWORD`. Sign in with user `inspector` (or the `APP_USER` you set) and that password.
   Also copy `ADMIN_PASSWORD`: it unlocks the **Administration** page (sub-cities, woredas,
   settings, restore). If an existing service has no `ADMIN_PASSWORD`, add it there yourself.
3. Share the URL and password with the inspection team.

> **Database plan.** The blueprint uses Render's *free* PostgreSQL plan, which expires
> 30 days after creation (data deleted 14 days later). For real use, change
> `plan: free` under `databases` to a paid plan (e.g. `basic-256mb`) before deploying,
> or upgrade the database in the Render dashboard. Either way, use
> **Standard → Download backup** regularly. Free web services also sleep after
> 15 minutes idle and take about a minute to wake.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection (set automatically by the blueprint) |
| `APP_USER` / `APP_PASSWORD` | Sign-in for the whole site (HTTP Basic auth). Required in production. |
| `ADMIN_PASSWORD` | Unlocks the Administration page and protects area lists, settings and restore. If unset, any signed-in user can change them. |
| `CITY_NAME` | Shown in the header (default `Bishoftu`) |
| `PGSSL=disable` | Only for a local PostgreSQL without SSL |

## Run locally

```bash
npm install
npm run build      # builds public/index.html from src/
npm start          # http://localhost:3000 (no password, data in ./data/store.json)
npm test           # scoring-engine tests
```

## Code layout

- `src/standard.js` – the standard encoded as data (categories, criteria, points, compulsory requirements, thresholds). Edit here if the standard changes.
- `src/engine.js` – scoring, star decision, gap/upgrade recommendations.
- `src/app.js`, `src/shell.html` – the web interface. `npm run build` combines them into `public/index.html`.
- `server.js` – Express API (`/api/state`, `/api/:col/:id`, `/api/export`, `/api/import`) with PostgreSQL storage.

### Notes on the standard

The printed subtotal boxes do not always equal the sum of their criteria (e.g. Bedrooms shows 317,
its criteria add to 282). Percentages use the maximum actually achievable from the criteria.
Kitchen features are scored by quality tier (Tier 1 = full points, total 100).
Lifts count only for buildings of 3 floors or more.
