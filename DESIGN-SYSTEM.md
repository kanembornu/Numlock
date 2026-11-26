# NUMLOCK Visual Design System — Production @838

**Baseline**: Git commit `034bc81` | Deployment `AKfycbxyll_HUHO9_YmUL6QuJ93ZeIgO8Asy_LcsqTaK2C2dK8nesZXAzPkkSEhbwZKxkX6q` @838

This document captures the **actual implemented** visual design tokens and component standards from the production deployment. It is the mandatory visual reference for all future UI changes. See `AGENTS.md` for enforcement requirements.

---

## 1. Global Design Tokens

All tokens are defined as CSS custom properties (`--token-name`) in `:root` within `190.View.Index.html`. Tokens are the single source of truth; no arbitrary hardcoded colors should appear in component CSS.

### 1.1 Color Palette (Warm Executive Palette — preserved intact)

| Token | Value | Usage |
|-------|-------|-------|
| `--sidebar` | `#0B1631` | Primary navigation sidebar |
| `--canvas` | `#F5F3EE` | Page background |
| `--surface-1` | `#FFFFFF` | Card/surface background |
| `--surface-soft` | `#FFF0E3` | Soft cream accent |
| `--text-primary` | `#1B2B50` | Navy — primary text on canvas |
| `--text-secondary` | `#64748B` | Muted secondary text |
| `--text-disabled` | `#94A3B8` | Disabled state text |
| `--brand` | `#F97316` | Accent/orange |
| `--brand-soft` | rgba(249,115,22,0.15) | Brand opacity variants |
| `--chart-axis` | `#64748B` | Chart grid/axis |
| `--chart-grid` | `#E8E5DF` | Chart background grid |
| `--chart-series-1` | `#1B2B50` | Primary series (navy) |
| `--chart-series-5` | `#F97316` | Secondary series (orange) |

### 1.2 Semantic Button Tokens

Centralized role-based button colors. All buttons use `var(--button-*-bg)` and `var(--button-*-fg)` CSS vars.

| Role | Background | Text | Hover | Active | Contrast (min) |
|------|-----------|------|-------|--------|---------------|
| **Primary** | `#1B2B50` (navy) | `#FFFFFF` (white) | `#253B67` | `#14213F` | 4.86:1 |
| **Secondary** | `#FFF0E3` (cream) | `#C2410C` (orange) | — | — | 4.5:1 |
| **Neutral** | `#FFFFFF` (white) | `#1B2B50` (navy) | — | — | 8.5:1 |
| **Destructive** | `#FEE2E2` (red-ish) | `#991B1B` (dark red) | — | — | 4.5:1 |
| **Disabled** | `#E8E5DF` (light gray) | `#64748B` (muted) | — | — | N/A (opacity 0.5) |

**CSS Classes**: `.btn-primary`, `.btn-secondary`, `.btn-neutral`, `.btn-destructive`, `.btn-disabled`

### 1.3 Component Token References

- `--sidebar-width-expanded: 264px`
- `--sidebar-width-collapsed: 64px` (reduced to 224px at min-width 1024px)
- `--font-sans`: system font stack
- `--text-display-size`, `--text-body-size`, `--text-label-size`: typography scale
- `--font-weight-bold`, `--font-weight-semibold`, `--font-weight-medium`, `--font-weight-normal`
- `--card-border`, `--card-shadow`: panel borders and elevation

### 1.4 Dashboard Icon & Typography Standards

- `--bg-icon-dashboard` → `var(--bg-icon-card)` (`#EEF1F6`); `--fg-icon-dashboard` → `var(--fg-icon)` (`#1B2B50`).
- All ordinary Dashboard icons (KPI, signal, insights/plans card, quick action, target reference) use `--bg-icon-dashboard` / `--fg-icon-dashboard`. Semantic badges keep semantic tokens.
- Active step markers only: `--palette-accent` (`#F97316`). Sequence nodes otherwise navy with white numerals.
- Insights & Plans cards and headers: `var(--surface-1)` surface, `var(--card-border)` border. No brand/success tinted card fills.
- Dashboard filters (`#dateFilterControls .ui-custom-select-*`): `12px` / `--font-weight-medium`. Trigger keeps the base `30px` height at ≥640px and grows to `min-height: 40px` at ≤639px. The compact `#performanceGrouping` control keeps its `28px` header height.
- Top Products table: header `11px`, body `12px`, units `tabular-nums`.

---

## 2. Navigation & Layout

- **Sidebar**: collapsed width 64px, expanded 264px (224px at 1024px+)
- **Top tabs**: `#dashboardTabList` (`padding: 2px 8px 0`) and `#transactionsTabList` (aligned padding at narrow viewports)
- **Responsive breakpoints**: 320, 375, 390, 768, 1024, 1280, 1440, 1536
- **KPI cards**: grid layout, responsive by viewport, max-width constraints
- **No horizontal overflow** on KPI container (`scrollWidth <= clientWidth + 1`)

---

## 3. Tables & Data Grids

- **Transaction lists**: even/odd row z-index layering (`z-index: 1/2`)
- **Status badges**: semantic colors `--active` (`rgb(6,95,70)` / `rgb(209,250,229)`), `--voided` (`rgb(153,27,27)` / `rgb(254,226,226)`), `--pending` (`rgb(146,64,14)` / `rgb(254,243,199)`)
- **Product lists**: 46-row stable model, pagination controls fixed height `36px`, border-radius `8px`

---

## 4. Forms & Modals

- **Transaction entry dialog**: surface `C.surface` (`rgb(255,255,255)`), border-radius enforced
- **Form controls**: border color `var(--border)` (`rgb(232,229,223)`), text color `var(--text)` (`rgb(30,41,59)`)
- **Status chips**: active/voided/pending colors documented in Section 4.2
- **Modals**: `#transactionEntryDialog` surface white, form inputs with focus state enforcement (`outline: none`, `box-shadow: none`)

---

## 5. Charts & Visualizations

- **Chart axis/grid**: `--chart-axis` (`#64748B`), `--chart-grid` (`#E8E5DF`)
- **Series colors**: `--chart-series-1` (`#1B2B50` navy), `--chart-series-5` (`#F97316` orange)
- **KPI values**: font-size, font-weight, line-height standardized
- **Category Mix donut**: deterministic label mapping — Coffee `#1B2B50`, Tea `#64748B`, Latte `#F97316`, Fresh `#C2410C`; legend dots use the same mapping
- **Performance bars** (product profitability, expense): `--chart-series-1` navy
- **Business Mix heading removed**: Category Mix and Serving Performance are independent aligned card headers
- **Performance subtab card composition** (production @884 parity): Category Mix and Serving Performance render `--card-bg` `#FFFFFF` surfaces with `--card-border`; both card headings are 18px / 600 / 1.3; desktop grid remains 20 columns with Product Profitability at `span 8` and Performance Secondary Grid at `span 12` split into two equal tracks; below a 1100px panel container the grid stacks (`1 / -1`) and the decision row becomes single-column so bottom content stays reachable without horizontal overflow
- **Performance three-card row**: the three cards stretch to one shared row height (no fixed card height; Category Mix / Serving Performance keep a 348px content floor for the four-row Kind legend) and use a uniform 12px horizontal gap, with the rightmost card flush to the grid edge. On side-by-side desktop widths the floor is viewport-aware — `clamp(348px, 100dvh - 775px, 366px)` — so spare space below the panel is used up to +18px while 12px bottom padding and zero vertical scroll are preserved; shorter viewports keep the 348px floor and their natural scroll
- **Business Maturity stage nodes**: `#businessMaturityCard .nm-maturity-node` is styled in `190.View.Index.html` (28px circle, `--palette-accent` orange, `--text-on-dark` numerals) because the renderer's arbitrary Tailwind background utility is not emitted by the built sheet and the global cream `.text-white` override neutralizes the numeral color

---

## 6. Responsive Component Standards

| Viewport | Key Standards |
|----------|--------------|
| **320px** | Minimal grid, single-column, tab padding `2px 8px 0`, button min-target 44px |
| **375px** | T01 tab parity: `#transactionsTabList` `#dashboardTabList` padding alignment |
| **390px** | Same as 375px; transactions tab grid `display: grid`, `grid-template-columns: repeat(4, minmax(0, 1fr))`, gap `0` |
| **768px** | Tablet layout, two-column KPI, sidebar collapsible |
| **1024px** | Desktop default; sidebar expanded 264px (or 224px override), full tab rendering |
| **1440/1536px** | Wide layout, 6 KPI cards, no overflow, pagination controls visible |

**Standards enforced**:
- `padding: 2px 8px 0` for dashboard tab list (consistent horizontal rhythm)
- `padding: 2px 8px 0` for transactions tab list at narrow viewports (T01 fix)
- `gap: 0` for transactions tab grid at `< 400px`
- `display: inline-flex` for dashboard tab list at wide viewports
- `display: grid` for transactions tab list at narrow viewports

---

## 7. Accessibility & Contrast Requirements

- **Minimum contrast ratio**: 4.5:1 for normal text and UI components
- **AA compliance** for all body text, button text, badge text, and border colors
- **Large text** (18pt+ or 14pt+ bold): 3:1 minimum acceptable
- ** enforcements**:
  - `body`: contrast `text-primary` vs `canvas` >= 4.5:1
  - Sidebar default labels: contrast navy `var(--text-primary)` vs canvas/white >= 4.5:1
  - Sidebar active labels: contrast orange `var(--brand)` vs navy bg >= 4.5:1
  - Primary buttons: navy `#1B2B50` bg / white `#FFFFFF` fg >= 4.5:1 (actual 4.86:1)
  - Neutral buttons: white bg / navy text >= 8.5:1
  - Disabled buttons: opacity 0.5, `cursor: not-allowed`
- **No color-only communication**: state changes must be conveyed via color + text/icon combinations
- **Responsive viewport testing required** at 320, 375, 390, 768, 1024, 1440 before deployment

**Testing**: Visual acceptance test suite (`tests/visual-warm-executive-palette.test.js`, `tests/visual-acceptance-closure.test.js`, `tests/browser/specs/final-verification.spec.js`) must pass at all breakpoints before release.

---

## 8. Forbidden Practices (Enforced by AGENTS.md)

- No arbitrary `#RRGGBB` hardcoded colors in component CSS — all colors must reference tokens
- No duplicate/conflicting palettes (warm executive palette is the single authority)
- No visual redesign without owner approval and DESIGN-SYSTEM.md update
- No deployment or `clasp push` without documented DESIGN-SYSTEM.md changes and visual regression clearance
- No commit that modifies visual behavior without corresponding DESIGN-SYSTEM.md update

---

## 9. Baseline Verification

- **Production deployment**: `AKfycbxyll_HUHO9_YmUL6QuJ93ZeIgO8Asy_LcsqTaK2C2dK8nesZXAzPkkSEhbwZKxkX6q` @838
- **Git commit**: `034bc81` — "UI Accessibility & Component Consistency: primary button semantic tokens, T01 mobile tab padding fix, computed-style acceptance tests"
- **Baseline files**: `190.View.Index.html` (tokens + responsive CSS), `194.View.Transactions.Forms.html`, `195.View.Transactions.Actions.html`
- **Test artifacts**: `tests/visual-warm-executive-palette.test.js`, `tests/visual-acceptance-closure.test.js`, `tests/browser/specs/final-verification.spec.js`

---
*This document is the single source of truth for visual design. All future UI changes must update this file and pass the visual acceptance test suite.*