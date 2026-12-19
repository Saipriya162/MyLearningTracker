# Design System
## Colors (CSS variables in `app/globals.css`, light and dark)
Black & light-blue theme. Dark mode is the default look; light mode stays clean white and soft blue-gray. Never hardcode hex/RGB colors or Tailwind palette classes (`indigo-`, `teal-`, etc.) in components—always use semantic CSS tokens.

### Dark mode (default)
- Surfaces: page `#0A0A0F` (`--background`), cards/popover/sidebar `#12121A` (`--card`, `--popover`, `--sidebar`), raised surfaces `#1A1A24` (`--secondary`, `--muted`, `--sidebar-accent`).
- Borders: white at 9% opacity (`--border`, `--sidebar-border`) and 12% for inputs (`--input`).
- Text: near-white `#F1F5F9` (`--foreground`), slate-gray `#94A3B8` (`--muted-foreground`, ≥ 6.7:1 on all dark surfaces).
- Primary: soft light blue `#38BDF8` (`--primary`, `--ring`, `--sidebar-primary`) with `#08121B` foreground. Used for active sidebar items, progress rings, primary buttons, focus rings, links, and primary chart highlights.
- Accent: soft blue `#60A5FA` (`--accent`) with `#08121B` foreground for secondary highlights, charts, and companion accents.
- Semantic colors (softened to fit the black & blue palette):
  - Success: `#58C48B` (`--success`) with `#08121B` foreground (completed, earned, funded, saved, positive trends).
  - Streaks: `#E5B94E` (`--streak`) with `#0A0A0F` foreground (amber streak badges, coins, paused states).
  - Error: `#E56B6F` (`--destructive`).
- Charts: `--chart-1` `#38BDF8`, `--chart-2` `#60A5FA`, `--chart-3` `#93C5FD`, `--chart-4` `#E5B94E`, `--chart-5` `#64748B`.

### Light mode
- Surfaces: page `#F8FAFC` (`--background`), cards/popover/sidebar `#FFFFFF` (`--card`, `--popover`, `--sidebar`), raised/muted `#EEF2F6` (`--secondary`, `--muted`, `--sidebar-accent`).
- Borders: `#E2E8F0` (`--border`, `--input`, `--sidebar-border`).
- Text: dark navy `#0F172A` (`--foreground`), muted slate `#475569` (`--muted-foreground`, ≥ 6.7:1 on all light surfaces).
- Primary: deeper sky blue `#0369A1` (`--primary`, `--ring`, `--sidebar-primary`) with `#FFFFFF` foreground.
- Accent: deeper blue `#1D4ED8` (`--accent`) with `#FFFFFF` foreground.
- Semantic colors (tuned for ≥ 4.5:1 even on `/10`–`/15` tinted badges):
  - Success: `#166534` (`--success`) with `#FFFFFF` foreground.
  - Streaks: `#92400E` (`--streak`) with `#FFFFFF` foreground. (Use `text-streak` on `bg-streak/15` tinted badges; use `text-streak-foreground` only on solid `--streak` fills.)
  - Error: `#B91C1C` (`--destructive`).
- Charts: `--chart-1` `#0369A1`, `--chart-2` `#1D4ED8`, `--chart-3` `#38BDF8`, `--chart-4` `#92400E`, `--chart-5` `#64748B`.

### Heatmap scale
- Uses a light-blue intensity scale based on `--primary` (`0`: `bg-muted/70`, `1`: `bg-primary/20`, `2`: `bg-primary/45`, `3`: `bg-primary/70`, `4`: `bg-primary`) so cells stay legible on both near-black and white backgrounds.

### Accessibility
- All body text, muted text, links, primary buttons, and tinted badges meet WCAG AA (≥ 4.5:1) in both themes.
- Avoid new gradients; keep primary elements flat and crisp with at most a subtle glow where needed.

## Shape and spacing
- Cards: rounded-2xl (14-20px), subtle shadow, padding p-5 or p-6.
- Spacing scale: 4 / 8 / 16 / 24 px. Keep it consistent everywhere.
## Typography
- One font (Inter or Geist). Sizes: page title, section title, body, caption.
## Components and motion
- shadcn/ui first. Lucide icons only.
- Smooth hover and transition animations (150-250ms). No unnecessary gradients.
- Progress rings, GitHub-style heatmap, uncluttered dashboards.
## Responsive
- Mobile-first. Bottom nav on mobile, sidebar on desktop. Touch targets at least 44px.