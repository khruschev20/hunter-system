# Hunter System — RPG Daily Planner

A mobile-friendly, Solo Leveling-inspired personal RPG planner. Real-world activities become daily quests; completing quests awards XP, gold and character stats. The weekly boss is fought manually in a turn-based encounter.

## Features in this starter project

- **Daily quests:** strength/physique training, language learning, focused study, guitar practice, and mobility/recovery. Timed targets track minutes and only award rewards after the target is reached.
- **Hunter rankings:** E, D, C, B, A, S, SS, SSS, Mythic and Ascendant.
- **500 original bosses:** 50 bosses per rank across five monster archetypes per rank, generated in the database seed section of the migration. Boss HP, damage and defence scale by rank.
- **Turn-based combat:** Attack, Defend, Parry, Heavy Attack (stamina cost), unlocked Special Skills, and consumable Spell Scrolls. The boss telegraphs its next action.
- **Shop and inventory:** weapons, armour, accessories and scrolls, including rarity, price, stat modifiers and equip slots.
- **Character sheet:** Strength, Vitality, Agility, Intelligence, Focus, Discipline and Dexterity.
- **Skill tree and side quests:** permanent and active abilities, milestone challenges and skill rewards.
- **Training journal:** barbell, dumbbell, ab-roller and bodyweight entries, including sets, reps, load and notes.
- **Demo mode:** preview the UI without a Supabase project. Demo changes stay in browser memory and are not saved.
- **Installable PWA:** add the app to a supported phone or desktop; the static app shell can launch offline after its first successful load, while private Supabase data still requires internet.
- **Supabase-backed mode:** email/password authentication, private user data, RLS and transactional database functions for rewards, shop purchases, equipment and combat.

## Stack

- React + TypeScript + Vite
- Supabase Auth + PostgreSQL
- GitHub Pages + GitHub Actions
- Lucide icons and custom CSS

## Quick start

1. Install Node.js 22 or later.
2. Copy `.env.example` to `.env.local` and add your Supabase URL and publishable key. Leave the values blank to open preview mode.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite.

For the full backend and GitHub Pages deployment steps, read [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## Supabase setup

Apply the SQL migration in `supabase/migrations/202612300001_hunter_system.sql` to a new Supabase project using the SQL Editor. It creates the tables, seeds the 500 bosses and starter catalogue, configures RLS, and creates the RPC functions used by the frontend.

## Important security notes

- Only the Supabase **publishable** key belongs in `.env.local` or GitHub Actions secrets. It is expected to be present in the browser bundle; Row Level Security is the protection boundary.
- Never place a Supabase `service_role` or secret key in this frontend, a GitHub repository, GitHub Pages, or a `VITE_` variable.
- User rewards, purchases, equipment and combat turns are handled by SQL functions that verify `auth.uid()`.
- Keep RLS enabled. Do not add broad anonymous read/write policies to the user tables.
- GitHub Pages is static hosting; Supabase supplies the database and authentication.

## Current game rules and tuning

- XP and gold are awarded once when a daily quest is completed.
- Rank points rise from quest completion and boss victories. Rank thresholds are defined in the SQL function `public.rank_for_points` and mirrored in `src/App.tsx`.
- One boss is assigned per hunter per South African calendar week. A victory closes the weekly encounter successfully. A hunter defeat ends the battle; if the boss has not been beaten by the weekly deadline, the rank-point/stat penalty is applied once at the reset.
- Weekly evaluation uses `Africa/Johannesburg` for week boundaries. The optional Supabase Cron job is scheduled at 22:05 UTC on Sunday, which is 00:05 Monday in South Africa. The app also has a per-user fallback when it loads the following week.
- The exact economy, damage formula, boss health and skill requirements are starter-balance values. They are designed to be adjusted after playtesting.

## Project layout

```text
hunter-system/
├── .github/workflows/deploy.yml
├── src/
│   ├── lib/supabase.ts
│   ├── lib/types.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── supabase/migrations/202612300001_hunter_system.sql
├── .env.example
├── DEPLOYMENT.md
├── package.json
└── vite.config.ts
```

## Known starter limitations

- The application currently uses a single hunter profile per Supabase account. It is designed as a personal single-player experience.
- The 500 boss entries are original database-generated variants across ten rank bands. A later content pass can add bespoke art, more unique attack patterns, and handcrafted lore to selected bosses.
- The workout plan is a suggested template, not an individualised medical or coaching prescription. Adjust exercises, load and recovery to your abilities.
- Demo mode is for UI exploration only. Its state is temporary and some progression checks are simplified. Use a connected Supabase account for authoritative game rules and persistence.
