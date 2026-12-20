# Design System
## Colors (CSS variables in `app/globals.css`, light and dark)
Pure-black & blue theme. Dark mode is the default look; light mode stays clean white and soft blue-gray. Never hardcode hex/RGB colors or Tailwind palette classes (`indigo-`, `teal-`, `purple-`, `violet-`, `amber-`, `green-`, `emerald-`, etc.) in components—always use semantic CSS tokens.

**Strict color rules:**
- **Green is reserved for the heatmap only.** Green must NOT be used anywhere else in the app (not for success states, badges, progress rings, icons, or charts).
- **Blue is used for everything else**, including active sidebar items, primary buttons, focus rings, links, progress rings, charts, streak indicators, and success indicators.
- **No purple, indigo, teal, violet, or amber anywhere.**
- **Red is reserved only for errors and destructive actions.**

### Dark mode (default)
- Surfaces: pure black page `#000000` (`--background`), cards & sidebar `#0A0A0A` (`--card`, `--sidebar`), raised surfaces/popovers/dialogs/dropdowns/sheets `#111111` (`--popover`, `--secondary`, `--muted`, `--sidebar-accent`).
- Borders: white at 9% opacity (`--border`, `--sidebar-border`) and 10% for inputs (`--input`).
- Dialog & sheet overlays: `dark:bg-black/70` so modals stand out cleanly over `#000000`.
- Text: near-white `#F5F5F5` (`--foreground`, 19.26:1 on `#000000`, 18.16:1 on `#0A0A0A`, 17.32:1 on `#111111`), muted gray `#A1A1AA` (`--muted-foreground`, 8.19:1 on `#000000`, 7.72:1 on `#0A0A0A`, 7.37:1 on `#111111`).
- Primary: electric light blue `#38BDF8` (`--primary`, `--ring`, `--sidebar-primary`, `--sidebar-ring`) with `#000000` foreground (9.80:1). Used for active sidebar items, progress rings, primary buttons, focus rings, links, and primary chart highlights.
- Accent: soft blue `#60A5FA` (`--accent`) with `#000000` foreground (8.26:1).
- Semantic colors (blue family for positive/streak; red for destructive only):
  - Success: sky blue `#7DD3FC` (`--success`) with `#000000` foreground (11.87:1 on card, 9.06:1 on `/15` tint).
  - Streaks: ice blue `#BAE6FD` (`--streak`) with `#000000` foreground (14.92:1 on card, 10.84:1 on `/15` tint).
  - Error: red `#F87171` (`--destructive`, 7.16:1 on card, 5.44:1 on `/20` tint).
- Charts (single blue family): `--chart-1` `#38BDF8`, `--chart-2` `#60A5FA`, `--chart-3` `#93C5FD`, `--chart-4` `#0284C7`, `--chart-5` `#1D4ED8`.

### Light mode
- Surfaces: page `#F8FAFC` (`--background`), cards/popover/sidebar `#FFFFFF` (`--card`, `--popover`, `--sidebar`), raised/muted `#F1F5F9` (`--secondary`, `--muted`, `--sidebar-accent`).
- Borders: `#E2E8F0` (`--border`, `--input`, `--sidebar-border`).
- Text: dark navy `#0F172A` (`--foreground`, 17.85:1 on white, 16.30:1 on muted), muted slate `#475569` (`--muted-foreground`, 7.58:1 on white, 6.92:1 on muted).
- Primary: deep sky blue `#0369A1` (`--primary`, `--ring`, `--sidebar-primary`, `--sidebar-ring`) with `#FFFFFF` foreground (5.93:1 on white, 4.77:1 on `/15` tint). *(Chosen just deeper than `#0284C7`, which only reaches 4.10:1 with white text.)*
- Accent: deep electric blue `#1D4ED8` (`--accent`) with `#FFFFFF` foreground (6.70:1 on white, 5.28:1 on `/15` tint). *(Chosen just deeper than `#2563EB`, which only reaches 4.20:1 on `/15` tints.)*
- Semantic colors (blue family for positive/streak; red for destructive only):
  - Success: deep ocean blue `#075985` (`--success`) with `#FFFFFF` foreground (7.56:1 on white, 5.95:1 on `/15` tint).
  - Streaks: deep cobalt blue `#1E40AF` (`--streak`) with `#FFFFFF` foreground (8.72:1 on white, 6.75:1 on `/15` tint).
  - Error: deep red `#B91C1C` (`--destructive`, 6.47:1 on white, 4.59:1 on `/20` tint).
- Charts (single blue family): `--chart-1` `#0369A1`, `--chart-2` `#1D4ED8`, `--chart-3` `#0284C7`, `--chart-4` `#38BDF8`, `--chart-5` `#60A5FA`.

### Heatmap scale (green is reserved for the heatmap only)
Defined as CSS variables `--heat-0` through `--heat-3` in `app/globals.css` (exposed as `bg-heat-0` to `bg-heat-3` via `@theme inline`) and used **exclusively** inside `components/streaks/activity-heatmap.tsx` (both grid cells and the `Less` → `More` legend):
- Level 0 (`--heat-0`, no activity): dark `#262626`, light `#E5E7EB`
- Level 1 (`--heat-1`, lowest): `#86E58F`
- Level 2 (`--heat-2`, medium): `#2AC845`
- Level 3 (`--heat-3`, highest): `#046C1F` *(existing `HeatmapIntensity` level `4` also maps to `--heat-3`)*
- Cells use rounded corners (`rounded-[6px]`) with a small gap (`gap-1.5`).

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