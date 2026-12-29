---
name: legis-track-design-system
description: Design and build professional, high-legibility, responsive UI/UX for the Legis Track legislative and legal tracking application. Use whenever the user asks to design, style, build screens, create dashboards, draft UI components, define typography or font sizes, choose colors, or build responsive web or mobile interfaces for Legis Track, bill trackers, statute readers, compliance portals, or legal monitoring apps.
---

# Legis Track Design System

A professional, responsive UI/UX design system tailored for Legis Track, a legislative and regulatory tracking application. It establishes institutional visual hierarchy, strict typographic sizing, and mobile-first responsive patterns optimized for scanning dense legal metadata and reading long-form statutes.

## When to Use

- Designing or coding any screen, dashboard, or component for Legis Track.
- Building bill tracking tables, legislative progress steppers, statute readers, or amendment diff views.
- Defining CSS variables, Tailwind theme configs, font scales, or responsive breakpoints for legal, civic-tech, or compliance interfaces.
- Auditing or refactoring existing Legis Track screens for professional typography, contrast, or mobile responsiveness.

## Design Philosophy

Legal and policy professionals spend hours reviewing dense bills, timelines, and regulatory clauses. Prioritize **institutional authority, visual calm, and effortless scannability** over decorative flair.

- Use neutral archival surfaces, crisp hairline borders, and high-contrast ink tones so legislative status badges and deadlines stand out naturally.
- Avoid neon gradients, glassmorphism, heavy drop shadows, oversized rounded corners, or bouncy animations. Keep border radii restrained (`4px` for badges/inputs, `8px` for cards, `12px` for modals) and motion subtle (`150ms-200ms ease-out`).

## Color System (Semantic Tokens)

Define and use semantic CSS variables so light and dark modes stay consistent and meet WCAG AA (4.5:1 for normal text, 3:1 for large text and UI controls).

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | `#0B1120` | Primary page background |
| `--bg-surface` | `#FFFFFF` | `#111827` | Cards, tables, reading panes |
| `--bg-subtle` | `#F1F5F9` | `#1E293B` | Sidebar, table headers, muted panels |
| `--border-subtle` | `#E2E8F0` | `#1F2937` | Card borders, table row dividers |
| `--border-strong` | `#CBD5E1` | `#334155` | Input borders, active dividers |
| `--text-primary` | `#0F172A` | `#F8FAFC` | Headings, primary data, statute text |
| `--text-secondary` | `#334155` | `#CBD5E1` | Body copy, descriptions |
| `--text-muted` | `#64748B` | `#94A3B8` | Timestamps, secondary metadata |
| `--brand-primary` | `#1E3A5F` | `#3B82F6` | Primary buttons, active nav, links |
| `--brand-hover` | `#162C49` | `#2563EB` | Hover state for primary actions |
| `--accent-seal` | `#9A6B2F` | `#D4A359` | Bookmarks, official priority flags |

### Legislative Status Badges

Always pair status colors with concise text labels (and optional icons) so status is never communicated by color alone.

- **Introduced / Draft:** Background `#F1F5F9`, Text `#334155`, Border `#CBD5E1`
- **In Committee / Review:** Background `#EEF2FF`, Text `#3730A3`, Border `#C7D2FE`
- **Passed / Enacted:** Background `#ECFDF5`, Text `#065F46`, Border `#A7F3D0`
- **Amended / Action Needed:** Background `#FFFBEB`, Text `#92400E`, Border `#FDE68A`
- **Rejected / Lapsed / Urgent:** Background `#FEF2F2`, Text `#991B1B`, Border `#FECACA`

## Professional Typography System

Typography is the core of a legal tracking interface. Use a disciplined three-role font pairing with strict sizing rules.

### Font Families

- **UI and Headings (`--font-sans`):** `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- **Statute and Long-Form Reading (`--font-serif`):** `'Source Serif 4', 'Newsreader', Georgia, serif`
- **Bill IDs, Citations, and Codes (`--font-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`

Apply `font-variant-numeric: tabular-nums` to all tables, bill numbers, dates, vote counts, and deadline countdowns so vertical columns align cleanly.

### Strict Type Scale

Use exact sizes from this scale. Never invent arbitrary pixel sizes or drop below `11px`.

| Role | Desktop Size | Mobile Size | Weight | Line Height | Tracking | Font Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Display / Hero | `32px` (`2rem`) | `24px` (`1.5rem`) | `700` | `1.20` | `-0.025em` | Sans |
| H1 / Page Title | `24px` (`1.5rem`) | `20px` (`1.25rem`) | `600` | `1.25` | `-0.020em` | Sans |
| H2 / Section Title | `18px` (`1.125rem`) | `16px` (`1rem`) | `600` | `1.35` | `-0.015em` | Sans |
| H3 / Card Header | `16px` (`1rem`) | `15px` (`0.9375rem`) | `600` | `1.40` | `-0.010em` | Sans |
| Body UI (Default) | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `400` | `1.50` | `0` | Sans |
| Legal Reading Text | `16px` (`1rem`) | `15px` (`0.9375rem`) | `400` | `1.70` | `0` | Serif |
| Table Cell / Data | `13px` (`0.8125rem`) | `13px` (`0.8125rem`) | `400` / `500` | `1.40` | `0` | Sans (tabular) |
| Metadata / Badge | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `500` | `1.35` | `0.010em` | Sans |
| Table Header / Overline | `11px` (`0.6875rem`) | `11px` (`0.6875rem`) | `600` | `1.30` | `0.060em` | Sans (uppercase) |
| Citation / Bill ID | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `500` | `1.35` | `0` | Mono |

### Reading Measure Rules

- Constrain long-form statute, bill summary, and clause reading containers to `65ch` to `72ch` (`~680px` max width) to prevent eye fatigue on wide monitors.
- Keep mobile form inputs at `16px` (`1rem`) to prevent automatic viewport zooming on iOS Safari.

## Responsive Layout and Breakpoints

Design mobile-first and scale progressively across five standard breakpoints using an `8px` spacing base (`4, 8, 12, 16, 24, 32, 48px`).

| Breakpoint | Viewport Width | Grid Columns | Page Padding | Layout Behavior |
| :--- | :--- | :--- | :--- | :--- |
| `xs` (Mobile) | `0px - 639px` | 4 | `16px` | Single-column stack, bottom tab bar, card-based bill lists |
| `sm` (Large Mobile) | `640px - 767px` | 4 | `20px` | Single-column stack with 2-up KPI metric cards |
| `md` (Tablet) | `768px - 1023px` | 8 | `24px` | Collapsible drawer nav, 2-column grids, scrollable tables |
| `lg` (Desktop) | `1024px - 1279px` | 12 | `24px` | Persistent `240px` left sidebar, full data tables, split-pane views |
| `xl` (Wide Desktop) | `1280px+` | 12 | `32px` | Max container `1440px`, 3-pane workspace (Nav + List + Reader) |

### Responsive Component Adaptations

- **Navigation:** Use a persistent `240px` left sidebar on `lg+`. Collapse to a slide-over drawer with a sticky top header on `md`. Use a fixed bottom navigation bar (4 to 5 primary destinations: Dashboard, Bills, Alerts, Saved, Search) on `xs`/`sm`.
- **Bill Tracking Tables:** Display full sortable multi-column tables on `lg+`. On `md`, allow horizontal scroll with a sticky left Bill ID column. On `xs`/`sm`, transform rows into structured summary cards (Row 1: Bill ID + Status Badge; Row 2: Bill Title; Row 3: Jurisdiction, Committee, and Last Action Date).
- **Amendment Diff Views:** Show side-by-side split diffs on `lg+` and switch to a unified inline diff with clear `+` / `-` markers and subtle green/red tinting on `md` and below.
- **Touch Targets:** Enforce a minimum `44px x 44px` tap area for all interactive elements on touch viewports (`xs` through `md`) and a minimum `36px` height for desktop buttons and inputs.

## Core Legis Track Components

When building screens, include these domain-specific patterns as needed:

1. **KPI Overview Strip:** 4 concise stat cards (Tracked Bills, Active Amendments, Upcoming Deadlines, Recently Enacted) arranged `2x2` on mobile and `4x1` on desktop.
2. **Filter and Search Bar:** Global search input (by Bill ID, keyword, or section) paired with compact filter dropdowns (Jurisdiction, Session, Status, Ministry/Committee). Collapse secondary filters into a "Filters" sheet on mobile.
3. **Legislative Progress Stepper:** Horizontal 5-stage tracker (`Introduced` -> `Committee` -> `Reading` -> `Passed` -> `Enacted`) on desktop; compact current-stage progress bar with expandable step list on mobile.
4. **Statute Reader Pane:** Sticky clause Table of Contents on the left (`lg+`), `65ch-72ch` serif body in the center with numbered sections, and collapsible annotations/citations on the right.

## Implementation Steps

1. **Define Scope:** Identify the target screen(s) (e.g., Dashboard, Bill Detail, Statute Reader, Compliance Alerts) and confirm whether the output is HTML/CSS/JS, React/Tailwind, or UI specs.
2. **Emit Design Tokens First:** Always declare the CSS custom properties (colors, font stacks, spacing, radii) or Tailwind theme extension at the top of the implementation so every component stays consistent.
3. **Apply Typography Strictly:** Map every text element explicitly to a role in the Strict Type Scale. Verify `tabular-nums` on numeric/date columns and `65ch-72ch` max width on legal prose.
4. **Build Mobile-First Responsive Layout:** Implement the `xs` layout as default, then layer `md` and `lg` media queries for sidebar navigation, multi-column grids, and table/split-pane expansions.
5. **Add Complete Interactive States:** Include hover states, `2px` visible focus rings (`outline: 2px solid var(--brand-primary); outline-offset: 2px`) for keyboard navigation, empty states, and subtle loading skeletons.
6. **Run Quality Verification:** Before finishing, verify all items in the checklist below.

### Quality Verification Checklist

- [ ] No font size smaller than `11px`; body UI text is `14px` and legal reading text is `15px-16px`.
- [ ] All text and status badges meet WCAG AA contrast (`>= 4.5:1`).
- [ ] Bill IDs, dates, and table numbers use `tabular-nums` or monospace.
- [ ] Zero horizontal page overflow at `375px` mobile width.
- [ ] Tables convert cleanly to cards or sticky-column scrollers on mobile.
- [ ] All mobile buttons, links, and nav tabs meet the `44px` minimum touch target.

## Gotchas

- **Full-width legal text:** Stretching bill text across a 1200px+ container makes it exhausting to read. Always cap prose containers at `65ch-72ch`.
- **Tiny mobile fonts:** Shrinking body copy or inputs below `14px` on mobile hurts readability and triggers iOS Safari zoom on input focus (keep inputs `16px` on mobile).
- **Color-only status or diffs:** Never indicate bill status or amendment additions/deletions using color alone. Always pair color with text labels, prefixes (`+` / `-`), or icons.
- **Cramped data tables on phones:** Never squeeze 7 table columns into a `375px` screen. Switch to structured stacked bill cards on mobile viewports.