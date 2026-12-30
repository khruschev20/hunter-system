# Step-by-step deployment: GitHub Pages + Supabase

This guide assumes a Windows PC and the GitHub website or GitHub Desktop. No paid hosting server is needed for the frontend. Supabase hosts the database and authentication. The app also includes an installable Progressive Web App (PWA) shell for supported phones and desktop browsers.

## Part A — Create the Supabase backend

### 1. Create a Supabase project

1. Open [Supabase](https://supabase.com/) and sign in or create an account.
2. Select **New project**.
3. Choose an organisation, enter a project name such as `hunter-system`, create a strong database password and choose a region close to South Africa if available.
4. Wait for the project to finish provisioning.
5. Open **Project Settings → API** (or the **Connect** panel) and copy:
   - Project URL
   - Publishable key (often labelled `sb_publishable_...`).
6. Keep the database password private. Do not put it in the frontend.

### 2. Create the database tables and game systems

1. In the Supabase project, open **SQL Editor**.
2. Choose **New query**.
3. Open this project file on your computer:
   `supabase/migrations/202612300001_hunter_system.sql`
4. Copy the entire file into the SQL Editor.
5. Click **Run**.
6. Confirm the query completes without an error.

The migration creates the profile and stat tables, daily quests, training journal, 500 original bosses, weekly encounters, battle logs, shop catalogue, inventory, skills, side quests, RLS policies and the secure game RPC functions.

After it completes, you can verify the boss catalogue in SQL Editor with:

```sql
select rank_code, count(*) as boss_count
from public.bosses
group by rank_code
order by min(rank_order);
```

You should see 50 bosses for each of the 10 ranks (500 total). The 500 entries are procedurally generated original variants; individual illustrations and bespoke attack scripts can be added in a later content pass.

If the SQL Editor reports an error, do not continue to deploy the app yet. Copy the complete error message and inspect the indicated SQL statement first.

### 3. Enable email/password authentication

1. Open **Authentication → Sign In / Providers**.
2. Ensure **Email** is enabled.
3. For the simplest first test, you can temporarily disable email confirmation while creating your own account. Re-enable it before inviting other users if you want email verification.
4. Open **Authentication → URL Configuration**.
5. You will add the deployed GitHub Pages URL to the allowed redirect URLs after Part C. The app currently uses email/password sign-in and does not require an OAuth callback.

### 4. Configure weekly boss evaluation

The migration contains a fallback that evaluates a user's previous boss when they next open the app. For a true scheduled reset even when the app is not opened, configure Supabase Cron:

1. In Supabase, open **Integrations → Cron** (the exact menu label may appear as **Database → Cron** depending on the Dashboard layout).
2. Enable the `pg_cron` extension if prompted.
3. Open **SQL Editor** and run:

   ```sql
   select cron.schedule(
     'hunter-weekly-boss-evaluation',
     '5 22 * * 0',
     $$select public.evaluate_expired_bosses();$$
   );
   ```

4. This runs at 22:05 UTC every Sunday, which is 00:05 on Monday in South Africa (SAST). The application calculates weekly boundaries in `Africa/Johannesburg`.
5. In the Cron dashboard, confirm the job exists. You can inspect run history there after its first scheduled execution.

If you do not enable Cron, the app's per-user fallback applies the penalty the next time that user opens the app after the weekly boundary. Cron is recommended so missed-boss penalties are applied on schedule.

## Part B — Run the project locally

### 5. Install Node.js

1. Install Node.js 22 LTS or later from [nodejs.org](https://nodejs.org/).
2. Open PowerShell or Windows Terminal.
3. Check that both commands work:

   ```powershell
   node --version
   npm --version
   ```

### 6. Add your Supabase connection details

1. Open the downloaded `hunter-system` project folder.
2. Copy `.env.example` and rename the copy to `.env.local`.
3. Open `.env.local` and enter your values:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

4. Save the file.

Use the publishable key only. Never use the Supabase secret/service-role key here. The frontend build is public, and any `VITE_` variable is compiled into the browser assets.

### 7. Install packages and start the app

In PowerShell, change directory to the project folder, for example:

```powershell
cd C:\Users\YOUR_NAME\Downloads\hunter-system
npm install
npm run dev
```

Open the localhost URL printed in the terminal (usually `http://localhost:5173`). Sign up with your email and password. Your profile and character stats are automatically created by the Supabase Auth trigger.

If the connection variables are blank, the app opens in **Preview mode**. Preview-mode activity is not saved to Supabase.

### 8. Test the core features before publishing

After signing in, check the following:

1. The dashboard loads your hunter profile, gold, rank and daily quests.
2. Log partial minutes for a language/study/guitar target, then reach the target and claim the quest. Confirm XP and gold increase only once.
3. Open **Weekly Boss**. Confirm a boss is assigned at your rank.
4. Try Attack, Defend and Parry. Confirm the turn number and combat log update.
5. Visit **Hunter Shop** and buy an item.
6. Open **Inventory** and equip/unequip the item.
7. Open **Skill Tree** and verify the level/skill-point requirements.
8. Save one training entry in **Training Journal**.
9. Open Supabase **Table Editor** and confirm your records appear in the user-owned tables.

## Part C — Publish to GitHub Pages

### 9. Create a GitHub repository

1. Sign in at [GitHub](https://github.com/).
2. Select **New repository**.
3. Name it `hunter-system` (or another name you prefer).
4. Choose **Public** or **Private**. GitHub Pages availability for private repositories depends on your GitHub plan; a public repository works with GitHub Free.
5. Do not initialise the repository with a README if you plan to upload this complete project folder as-is.
6. Create the repository.

### 10. Upload the project source

You can use GitHub Desktop or Git from PowerShell.

**GitHub Desktop method:**

1. Install and open [GitHub Desktop](https://desktop.github.com/).
2. Choose **File → Add Local Repository** and select your `hunter-system` folder. If it is not a repository yet, choose **Create a Repository** and use the same folder.
3. Commit all project files with a message such as `Initial Hunter System application`.
4. Select **Publish repository** and choose the repository you created in Step 9.
5. Push/publish the `main` branch.

**Git command-line method:**

```powershell
cd C:\path\to\hunter-system
git init
git add .
git commit -m "Initial Hunter System application"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/hunter-system.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` and the repository name with your actual values.

### 11. Add GitHub Actions secrets

The included workflow builds the app and deploys it whenever you push to `main`.

1. Open your GitHub repository.
2. Go to **Settings → Secrets and variables → Actions**.
3. Select **New repository secret**.
4. Add these two secrets exactly:

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Your Supabase Project URL |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key |

5. Do not add your database password or Supabase service-role/secret key.

### 12. Enable GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Save if a Save button appears.
4. Open the **Actions** tab. The workflow named **Deploy Hunter System to GitHub Pages** should run after your push.
5. Wait for the workflow to complete successfully. If it fails, open the run and read the first failed build/deploy step.
6. Return to **Settings → Pages**. GitHub will display the published URL.

The Vite configuration detects the GitHub repository name automatically, so a project site such as `https://YOUR_USERNAME.github.io/hunter-system/` receives the correct asset path.

### 13. Add the deployed URL to Supabase Auth

1. Copy the GitHub Pages URL from **Settings → Pages**.
2. In Supabase, open **Authentication → URL Configuration**.
3. Set **Site URL** to the GitHub Pages URL, for example:

   `https://YOUR_USERNAME.github.io/hunter-system/`

4. Add the same URL under **Redirect URLs** if you later enable email links or OAuth.
5. Save the changes.

### 14. Install it on your phone (optional PWA)

1. Open the deployed GitHub Pages URL in Chrome on Android or another browser that supports PWA installation.
2. Open the browser menu and choose **Install app** or **Add to Home screen** (the wording varies by browser).
3. Confirm the installation. Hunter System should appear as an app icon and open in a standalone window.
4. The service worker caches the static app shell for a basic offline launch after the first successful visit. Your private Supabase account data, quests, purchases and battles still require an internet connection; API responses are deliberately not stored in the offline cache.

### 15. Verify the live application

1. Open your published GitHub Pages URL in a private/incognito browser window.
2. Sign up or sign in.
3. Complete a daily quest and refresh the page. XP and gold should remain.
4. Buy and equip an item, refresh, and confirm your inventory remains.
5. Start a boss encounter and test an action.
6. Check Supabase Table Editor for the matching records.

## Updating the application later

1. Edit the source files on your computer.
2. Run `npm run build` locally to catch TypeScript/build errors.
3. Commit and push your changes to the `main` branch.
4. GitHub Actions automatically rebuilds and republishes the site.

If you change the database schema, add a new migration under `supabase/migrations/` and apply that SQL to the Supabase project before or alongside the frontend change.

## Troubleshooting

| Problem | What to check |
|---|---|
| App says Supabase is not configured | Check `.env.local` locally and the two GitHub Actions secrets for exact names. Rebuild/redeploy after changing secrets. |
| `Invalid API key` | Use the project's publishable key, not its database password or a service-role key. |
| Login works but dashboard fails | Confirm the SQL migration ran completely and that the Data API is enabled for the project. |
| New account has no profile | Check Supabase Auth logs and confirm the `on_auth_user_created` trigger exists. |
| Quest completion is denied | Confirm the user is signed in and the SQL RPC grant/policies from the migration are present. |
| Shop purchase fails | Confirm the account has enough gold and the `buy_shop_item` RPC exists. |
| GitHub Pages shows a blank page | Inspect the Actions build log and confirm Pages source is **GitHub Actions**. Do not manually set Vite's base path unless you intentionally change the deployment structure. |
| PWA install option does not appear | Open the live HTTPS GitHub Pages URL in a supported browser, refresh once so the service worker can install, and check that `manifest.webmanifest` and both PNG icons load. |
| Boss penalties seem delayed | Enable and inspect the Supabase Cron job. Without Cron, the fallback runs when that user next loads the app. |

## Official reference pages

- [Supabase React quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Cron](https://supabase.com/docs/guides/cron)
- [Vite: deploy a static site to GitHub Pages](https://vite.dev/guide/static-deploy)
- [GitHub Pages with GitHub Actions](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
