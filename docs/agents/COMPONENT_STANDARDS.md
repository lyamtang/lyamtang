# Component Standards

This is the portfolio-wide baseline for component sizing, spacing, and padding.
Use these defaults unless a component has a clear product reason to deviate.

## 1) Interactive Control Sizing

| Control type | Mobile | Desktop | Notes |
| --- | --- | --- | --- |
| Primary/secondary button (`lg`) | 44px (`h-11`) | 44px (`h-11`) | Main CTAs (`Send message`, `Apply`, `Clear`) |
| Standard button (`default`) | 40px (`h-10`) | 40px (`h-10`) | General actions and toolbar controls |
| Compact button (`sm`) | 36px (`h-9`) | 36px (`h-9`) | Dense, secondary controls only |
| Text input | 44px (`h-11`) | 40px (`sm:h-10`) | Keeps touch comfort while preserving desktop density |
| Textarea input | 16px text on mobile (`text-base`) | 14px text on desktop (`sm:text-sm`) | Prevent iOS focus-zoom; keep density on larger screens |
| Icon button (`icon`) | 40px (`size-10`) | 40px (`size-10`) | Minimum icon action target |
| Icon button (`icon-lg`) | 44px (`size-11`) | 44px (`size-11`) | Use in mobile drawers and major actions |
| Interactive filter chips (toggle) | 40px (`h-10`) | 40px (`h-10`) | Pill chips with a leading icon inside the filter panel |
| Project-card metadata/tech chips | 24px (`h-6`) | 24px (`h-6`) | Improve readability while preserving card density |
| About section skill/tool chips | 24px (`h-6`) | 24px (`h-6`) | Keep skills/tools readable while matching project chip scale |

### Hit-target rule
- Never ship user-facing controls below ~40px target size.
- Prefer ~44px for primary mobile actions.

## 2) Internal Padding + Gaps

| Pattern | Standard |
| --- | --- |
| Button horizontal padding | `px-3` (default), `px-4` (`lg`) |
| Input horizontal padding | `px-3` |
| Compact toolbar gap | `gap-2` |
| Action group gap | `gap-3` |
| Content stack gap in cards/forms | `gap-3` to `gap-5` |

Textarea surfaces should reuse the same background/border token strategy as standard text inputs in the same form.

## 3) Card Composition

- `Card` spacing uses `--card-spacing`:
  - default: `--spacing(4)` (16px)
  - small: `--spacing(3)` (12px)
- Keep card actions reachable:
  - Primary card link/action should use at least `h-10` with horizontal padding.
  - Icon-only external links in cards should have at least `size-9` target.
  - Metadata/tech chips in cards should not drop below `h-6` with `text-xs`.

## 3.1) Chip System (Cohesive Standard)

Use chip variants by semantics, not by section-level preference.

| Chip role | Variant/style | Size baseline | Interaction | Current usage |
| --- | --- | --- | --- | --- |
| Filter chip (toggle) | `default` when selected, `outline` otherwise | `h-10 px-3.5 text-sm`, icon + label | `aria-pressed` toggle | Project filter panel (Industry, Focus, Status) |
| Metadata chip (neutral context) | `outline` | `h-6 px-2.5 text-xs` | static | Project category chips, “+N” category chip |
| Skill/tool chip (knowledge stack) | `secondary` | `h-6 px-2.5 text-xs` | static | Education highlights, Experience tools, Project tech chips |
| Status chip (state semantics) | custom tinted semantic class | `h-6 px-2.5 text-xs` | static | Project status (`in_progress`, `completed`) |

Rules:
- Keep chip text at `text-xs` for dense chip groups.
- Keep `h-6 px-2.5` as the default static chip baseline.
- Use `h-10` for interactive filter chips; they meet the 40px hit-target rule.
- Do not mix `outline` and `secondary` in one static tag group unless they intentionally encode different meanings.
- Status chips must remain semantically tinted (state meaning), not converted to neutral variants.

## 4) Toolbar Pattern (Industry Tabs)

- The `/projects` toolbar is a single-select segmented pill group (`IndustryTabs`: All, Healthcare, Safety, Finance, Tourism, Tech) directly above the grid. Industry is the only filter; no search, Focus or Status filtering.
- Quiet style: no track fill, no solid/white pill, no selected fill (the grey chip means hover only). Selected = full-brightness text plus a 2px `bg-foreground` underline bar (16px wide icon-only below `sm`; from `sm` up it spans the icon + label content, inset to the button padding, not the full rounded button so it never meets the hover chip ends) (`layoutId`, spring, instant under reduced motion) so it never relies on colour alone, including on touch where there is no hover: `text-foreground` vs muted for the rest (header: `text-foreground/60`).
- Hover is one chip shared by the header nav and these tabs (`createProximityHover` + `ProximityChip` in `components/ui/proximityHover.tsx`; items marked `data-proximity`, row container `relative`). It always matches the hovered item's exact box (same height, `rounded-full`, `bg-foreground/8`) and travels to the next item with lag: leading edge 420ms, trailing edge 640ms (same `smoothOut` curve), so it reads as one piece being slid over. No lift, scale or shadow change while travelling. First entry places it instantly; leaving fades it out (200ms). Hovered text brightens via `--p`. Mouse pointers only; no transition under reduced motion. Press = `scale(0.96)`. No icon pop or other decorative motion.
- Each tab has its industry icon (from `projectTaxonomy`, `All` uses `LayoutGrid`), always shown. Below `sm`, every item is icon-only and the same fixed size (`size-11`, label kept as `max-sm:sr-only` text and `title`; never combine `relative` with `sr-only`/`not-sr-only`, since that resets position and hides the label under the pill); labels appear from `sm` up. Selecting never changes any item's width, so nothing reflows. The header nav follows the same rule.
- The header nav shares this selected/hover standard (colour-only selected + proximity hover) so both read as one system.
- It is static (never sticky) so it cannot overlap the floating header, and it never collapses into a dropdown.
- On narrow viewports the track scrolls horizontally on one row with a hidden scrollbar; never convert to a native select. Edges that still hide tabs fade out via a wide (~2.75rem) mask (only the side with overflow), and a selected tab scrolls to center.
- Liquid glass (`nav-glass`) is reserved for layers floating over scrolling content (header, `BackToTop`). The in-flow tabs have no surface at all (just chips on the page): nothing scrolls beneath them, so glass would add no hierarchy.
- `BackToTop` is a subtle circular `nav-glass` button (bottom-right, `size-11`) shown after scrolling ~600px.

## 5) Motion + Feedback Baseline

- Press feedback: `scale(0.96)` on active controls.
- Do not use `transition: all`; specify animated properties.
- Keep control transitions short (`~200ms`, `ease-out`).
- Disabled controls must not animate on press.

## 6) Accessibility Baseline for Component Density

- Keep keyboard-visible focus styles on all interactive elements.
- Ensure icon-only actions expose an accessible name.
- Do not reduce controls below minimum target sizes to “fit more”.

## 7) Section-Level Spacing

| Layer | Standard |
| --- | --- |
| Page section horizontal padding | `px-4 sm:px-6 lg:px-8` |
| Primary section vertical spacing | `py-16 sm:py-24` |
| Route content container spacing | `px-4 sm:px-6 lg:px-8` with page-specific `py-*` |

## 8) Floating Header / Navbar Baseline

- Header top clearance should not sit flush to device edge:
  - minimum top inset: `top-4` plus safe-area handling.
- Keep nav controls at least `h-11` and `min-w-11` when icon-only labels collapse on mobile.
- Keep nav item spacing at `gap-0.5` to `gap-1` to avoid crowded touch zones.
- Keep a matching layout spacer for fixed headers so page content never clips under nav.

## 9) QA Checklist (Sizing + Spacing)

Before merging UI changes, verify:

1. No critical action is below 40px target size.
2. Mobile-first actions are 44px where practical.
3. Search/filter/action bars align to one shared control height.
4. Card actions are not text-only tiny links.
5. Icon-only controls have both sufficient hit area and focus ring.
6. Spacing rhythm uses existing Tailwind steps (`2/3/4/5/6`) consistently.

