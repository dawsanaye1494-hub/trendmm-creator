# TrendMM Creator

A GitHub-ready starter application for Myanmar and English content creators. TrendMM Creator is designed to help YouTube, Facebook, TikTok and Instagram creators explore topics, plan content and understand their own authorized account analytics.

> **Current status:** The frontend now includes a usable local-first creator workspace. Topics, content ideas, script drafts, the publishing plan and creator profile are saved in the current browser and can be exported/imported. Trend Explorer can load YouTube's public most-popular video chart for Myanmar when a restricted YouTube Data API key is configured. Private social-account analytics, cross-device sync, social OAuth, AI-model generation and automatic publishing are not yet implemented.

## Features available now

- Responsive React + TypeScript + Vite creator workspace
- Local browser persistence for tracked topics, ideas, script drafts, calendar entries and creator profile
- Template-based idea starters and editable Myanmar, English and bilingual script outlines
- Content status management and publishing plan calendar
- JSON export/import for workspace backups
- Live public YouTube most-popular videos for region MM through the YouTube Data API v3 (requires your API key)
- Empty/connection states instead of fabricated account analytics
- Supabase client/schema starter for a later authenticated, multi-device version
- GitHub Actions build and GitHub Pages deployment workflows

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind-ready component structure (starter styling is in `src/styles.css`)
- Recharts
- Lucide icons
- Supabase JS client
- Supabase PostgreSQL, Auth and Edge Functions (configuration required)

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open the local URL printed by Vite. The local-first workspace works without Supabase credentials. Data is stored in your browser's local storage, so it stays on that browser and is not automatically synced to another device. Use **Settings → Export workspace JSON** to back it up.

To create a production build:

```bash
npm run typecheck
npm run lint
npm run build
```

## Connect Supabase

1. Create a Supabase project.
2. Copy the project URL and anon/public key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Apply `supabase/migrations/202612030001_initial_schema.sql` using the Supabase CLI or SQL editor.
4. Enable the authentication providers you intend to support.
5. Review and test every RLS policy before importing real user data.

The app does not yet use Supabase for login, cloud persistence or workspace synchronization. The current workspace store is browser-local. Supabase is a future step for accounts, multi-device sync and server-side provider secrets.


## Enable live public YouTube research

1. Open the Google Cloud Console and create or select a project.
2. Enable **YouTube Data API v3** for the project.
3. Create an API key under **APIs & Services → Credentials**.
4. Restrict the key to the YouTube Data API and to your website referrer:
   `https://dawsanaye1494-hub.github.io/*`
5. In TrendMM Creator, open **Settings → YouTube public research**, paste the key and save it for the current browser tab session.
6. Open **Trend Explorer** and select **Load Myanmar popular videos**.

The API key is used by the browser for public video metadata and is visible to browser users, so it must be restricted. Do not put an unrestricted key into the app. The chart is YouTube's public popularity list for region MM; it is not a complete list of Myanmar trends and does not provide private channel analytics. Results depend on YouTube chart availability for the selected region.

## Current product limitations

- Browser-local data is not login-protected or synced across devices. Export a JSON backup before clearing site data or changing browsers.
- Idea and script starters use fixed templates. They are editable, but no AI model is called yet.
- YouTube public popularity research is the only live provider source. A YouTube API key does not grant access to private channel analytics.
- Facebook, TikTok and Instagram account connections need approved OAuth scopes, server-side token handling and provider review.
- The calendar is a planning tool only. It does not publish or schedule posts on social networks.
- Analytics and audience sections stay empty until authorized platform data is connected; the application intentionally avoids fabricated metrics.

## Edge Functions

The repository contains placeholders:

- `integration-status`: reports whether server-side provider credentials are present; it does not mean OAuth or provider approval is complete.
- `generate-content`: returns a clear not-configured/not-implemented response until a provider adapter is added.

Deploy functions with the Supabase CLI after linking your project. Store provider secrets with Supabase Edge Function secrets. Never add private keys or access tokens to `.env.local`, `VITE_` variables, frontend source, or GitHub commits.

Example secret names are documented in `.env.example`; configure actual values only in the protected server-side secret store.

## Social platform integration plan

| Platform | Intended integration | Scope of initial implementation |
|---|---|---|
| YouTube | YouTube Data API v3 and YouTube Analytics API | First real connector; owner-authorized channel analytics and supported public discovery |
| Facebook | Meta Graph API | Authorized Pages and available Page insights |
| Instagram | Instagram API with Instagram Login | Eligible professional accounts and available media insights |
| TikTok | TikTok Display API | Authorized creator profile and available recent video fields |

Provider permissions, app review, region eligibility, quotas and API capabilities vary. Do not scrape social networks or assume access to all public posts. Build each integration behind a separate server-side connector and report actual coverage.

## Myanmar language support

Preserve original text separately from normalized text. Support Myanmar Unicode, mixed Myanmar/English writing, hashtags and common informal spelling. Zawgyi detection/conversion should be treated cautiously and tested with reviewed examples; never silently overwrite source text.

## GitHub setup

1. Create an empty repository on GitHub named `trendmm-creator`.
2. Extract this project archive.
3. From the extracted project directory, run:

```bash
git init
git add .
git commit -m "Initial TrendMM Creator starter"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/trendmm-creator.git
git push -u origin main
```

4. Replace `YOUR_USERNAME` with your GitHub username.
5. Check the **Actions** tab. The included CI workflow runs type checking, linting and a production build on pushes and pull requests.

Do not commit `.env.local` or provider credentials. GitHub Actions currently validates the frontend build only; it does not prove that social APIs or Supabase deployment are configured.

## Suggested build sequence

1. Implement Supabase Auth, workspace onboarding and profile CRUD.
2. Apply migrations and verify RLS with two separate test users.
3. Implement YouTube OAuth and owner-authorized analytics first.
4. Add the Meta and TikTok/Instagram connectors after approvals and scopes are available.
5. Implement scheduled sync, metric snapshots, deduplication and source coverage metadata.
6. Implement Myanmar/English normalization and evaluated sentiment/topic models.
7. Connect a server-side AI provider for ideas, scripts and summaries.
8. Add persistent content ideas, script drafts, calendar CRUD, exports and notifications.
9. Add end-to-end tests and production monitoring.

## Security notes

- Never place Supabase service-role keys or social provider secrets in frontend variables.
- OAuth access and refresh tokens must not be exposed to the browser or stored in client-readable rows.
- Keep RLS enabled and test workspace isolation before production.
- Collect only data the connected account is authorized to access.
- Provide account disconnect, deletion and data retention controls.

## License

No license has been selected. Add a license before distributing the project publicly.
