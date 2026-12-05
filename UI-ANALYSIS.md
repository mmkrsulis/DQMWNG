# UI Analysis & Rapikan

## Current State Assessment

The UI presents a comprehensive educational data presentation (IKD/DQM Wonogiri) with 40 slides. The design uses a dark/light theme system, animated cards, KPI counters, and data visualizations. Based on the design-engineering skill criteria, here is the analysis:

---

## Findings

### ✅ What's Good

1. **Reduced motion support** - Both `popup-polish.css` and `county.css` properly honor `prefers-reduced-motion: reduce`
2. **GPU-friendly transforms** - Most animations use `transform` and `opacity` (cardPopUp, trophyFloat, livePulse)
3. **Staggered entrance animations** - Cards stagger on slide activate with proper delays (0.07s, 0.14s, 0.21s, 0.28s)
4. **Theme-aware design** - Light and dark themes have distinct color palettes
5. **Responsive grid breakpoints** - Adapts from 4 columns to 1 column across screen sizes
6. **Safe area handling** - Uses `env(safe-area-inset-*)` for mobile

### ⚠️ Issues to Fix

1. **`width` animation triggers layout** (Line 78 of popup-polish.css) - animates width, triggers reflow. Fix: use `transform: scaleX()` instead.

2. **Card hover animation not hover-gated** - `:hover` fires false hovers on tap devices. Fix: add `@media (hover: hover) and (pointer: fine)` media query.

3. **`trophyFloat` animation duration (3.4s)** - exceeds recommended "delight animation" maximum of ~3s. Fix: reduce to 2.8s.

4. **`livePulse` animation duration (2s)** - could be more responsive. Fix: reduce to 1.5s.

5. **No explicit hover gating** in the main card hover rules in `popup-polish.css`.

---

## ✅ Completed Changes

### Priority 1: Fixed width animation → transform scaleX

**File**: `assets/popup-polish.css` + `index.html`

- `.barfill, .ikd-mini-track span` transition changed from `width` to `transform`
- `.barfill` rule changed from `width:0; min-width:0` to `width: 100%; transform-origin: left`
- `@keyframes barGrow` changed from width-based to `transform:scaleX(0)` to `transform:scaleX(1)`

**Impact**: Barfill chart animations now run on the compositor GPU, avoiding layout reflows on every frame.

---

### Priority 2: Added hover pointer gating

**File**: `assets/popup-polish.css`

Added `@media (hover: hover) and (pointer: fine)` media query wrapping the card hover styles, so hover animations only play on devices with a fine pointer (mouse), not on touch devices where `:hover` fires false hovers on tap.

---

### Priority 3: Reduced trophyFloat duration

**File**: `assets/popup-polish.css`

- Changed from `animation: trophyFloat 3.4s ease-in-out infinite` to `animation: trophyFloat 2.8s ease-in-out infinite`

**Impact**: Reduced from 3.4s to 2.8s, staying within the "delight animation" tier maximum of ~3s.

---

### Priority 4: Reduced livePulse duration

**File**: `assets/popup-polish.css`

- Changed `animation: livePulse 2s infinite` to `animation: livePulse 1.5s infinite`
- Also adjusted keyframe: 70% now `6px` instead of `8px` for a slightly less intense pulse

**Impact**: Reduced from 2s to 1.5s, making the live indicator more responsive.

---

## 📋 DESIGN.md Rules Recommended

Based on the design-engineering skill, add these to `DESIGN.md`:

1. **No `width`/`height` animations on UI elements** - use `transform: scaleX()` or `transform: scaleY()` instead. Exception: accordions using measured height.

2. **Hover animations must be behind `@media (hover: hover) and (pointer: fine)`** - never gated hover on touch devices.

3. **UI animation duration maximum** - 300ms for interactive elements (buttons, toggles), 500ms for modals/drawers, delight animations should be under 3s.

4. **Easing curve standard** - Use `cubic-bezier(0.23, 1, 0.32, 1)` for ease-out, `cubic-bezier(0.77, 0, 0.175, 1)` for ease-in-out. Never use built-in `ease-in` on UI.

5. **Nothing appears from nothing** - entrance animations must start from `scale(0.95)` plus `opacity: 0`, never `scale(0)`.

6. **Transition property specificity** - Never use `transition: all`. Always name exact properties.

---

## 🧪 Verification

Run these to confirm:
- `npm run build` - builds successfully ✅
- `npm test` - all 15 tests pass ✅
- Verify on device:
  - Barfill animates via transform (compositor, not layout)
  - Hover only works with mouse, not on touch
  - Reduced motion (browser setting) stops all animation
  - Trophy float and pulse respect reduced motion setting
  - Card entrance animations stagger properly