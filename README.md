# My Learning Tracker

Plan your learning, stay focused, and grow a virtual companion that cheers you on.

**Live demo:** https://my-learning-tracker-cyan.vercel.app

## Features

- **Learning companion** with moods, coins and XP that grows as you study
- **Focus timer** with focus, short break and sleep break modes
- **Daily planner**, topics, learning paths, goals and milestones
- **Streaks, heatmap, analytics and achievements**
- **Dark and light mode**, fully responsive
- **Installable PWA** for mobile and desktop

## Tech stack

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Supabase (Auth and PostgreSQL), Vercel

## Run locally

```bash
git clone https://github.com/Saipriya162/MyLearningTracker.git
cd MyLearningTracker
npm install
```

Create `.env.local` with your Supabase values:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Run the SQL files in `supabase/migrations/` in the Supabase SQL Editor (oldest first), then:

```bash
npm run dev
```

Open http://localhost:3000.

