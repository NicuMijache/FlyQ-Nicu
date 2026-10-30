# FlyQ AirportApp — Liquid Glass Design System Specification
## v2.0 · "Sky & Dawn" Atmospheric Edition · Craiova Hackathon V2.0

> **Purpose:** This document is the single source of truth for every visual token,
> glass surface recipe, typographic scale, shadow elevation, and kinetic animation
> rule used across the AirportApp UI. Any downstream AI or human developer can
> replicate the complete visual identity pixel-perfectly by following this spec.

---

## 1. Atmospheric Color Palette

### 1.1 Background Canvas — "Sky & Dawn"

The app replaces the previous flat `#EEF3FF` with a rich multi-stop atmospheric
gradient canvas that evokes looking through an aircraft window at dawn.

| Token                  | Value                        | Usage                                     |
|------------------------|------------------------------|--------------------------------------------|
| `canvas.skyTop`        | `#C7DBFF`                    | Top of screen gradient — deep sky          |
| `canvas.skyMid`        | `#D8E6FF`                    | Mid-sky — primary background feel          |
| `canvas.horizonLav`    | `#F3E8FF`                    | Horizon band — lavender warmth             |
| `canvas.horizonPeach`  | `#FFE8E5`                    | Horizon band — dawn peach                  |
| `canvas.cloudWhite`    | `#F8FAFF`                    | Cloud layer — airy white                   |
| `canvas.zenith`        | `#EEF3FF`                    | Fallback / legacy flat background          |

```
LinearGradient (vertical, top → bottom):
  0%   → #C7DBFF (sky top)
  25%  → #D8E6FF (sky mid)
  50%  → #F3E8FF (horizon lavender)
  75%  → #FFE8E5 (horizon peach)
  100% → #F8FAFF (cloud white)
```

### 1.2 Glass Blobs — Organic Atmospheric Bleed

Floating, blurred organic shapes behind glass cards create depth parallax.

| Token          | Value       | Radius  | Blur   | Opacity |
|----------------|-------------|---------|--------|---------|
| `blob.blue`    | `#8DB6FF`   | 160 pt  | 55 px  | 0.55    |
| `blob.violet`  | `#C3B5FF`   | 170 pt  | 60 px  | 0.50    |
| `blob.cyan`    | `#A8E6FF`   | 130 pt  | 50 px  | 0.45    |
| `blob.peach`   | `#FFD6CC`   | 120 pt  | 45 px  | 0.35    |

### 1.3 Core Semantic Colors

| Token              | Value                          | Usage                              |
|---------------------|--------------------------------|-------------------------------------|
| `text.primary`      | `#0F172A`                      | Hero numbers, headings              |
| `text.secondary`    | `#334155`                      | Body text, descriptions             |
| `text.muted`        | `#64748B`                      | Labels, timestamps, captions        |
| `text.subtle`       | `#94A3B8`                      | Disabled, placeholder               |
| `text.inverse`      | `#FFFFFF`                      | Text on accent/dark surfaces        |
| `accent.blue`       | `#2E5BFF`                      | Primary solid accent                |
| `accent.indigo`     | `#6366F1`                      | Gradient mid-point                  |
| `accent.violet`     | `#8B5CF6`                      | Gradient end-point                  |
| `accent.textBlue`   | `#2448D8`                      | Accessible accent for text          |
| `accent.soft`       | `rgba(46, 91, 255, 0.10)`      | Accent-tinted glass                 |
| `success.solid`     | `#059669`                      | Live / On-time / Valid text         |
| `success.soft`      | `rgba(16, 185, 129, 0.14)`     | Success badge background            |
| `success.dot`       | `#10B981`                      | Live indicator dot                  |
| `warning.solid`     | `#D97706`                      | Warning text                        |
| `warning.soft`      | `rgba(245, 158, 11, 0.12)`     | Warning badge background            |
| `danger.solid`      | `#DC2626`                      | Danger / Delete text                |
| `danger.soft`       | `rgba(220, 38, 38, 0.10)`     | Danger badge / button background    |
| `brand.ink`         | `#0B1430`                      | Darkest brand tone                  |
| `brand.deep`        | `#1B2F8F`                      | Brand gradient start                |
| `brand.plane`       | `#3368FF`                      | FlyQ airplane element               |
| `brand.sky`         | `#5B9BFF`                      | Brand gradient end                  |
| `brand.light`       | `#6FA8FF`                      | Brand gradient highlight            |

---

## 2. Glass Surface Recipes

### 2.1 Primary Glass Card

Since React Native 0.88 has no reliable cross-platform blur, we simulate frosted
glass using multi-layered translucent surfaces with careful opacity calibration.

```typescript
const glassCard = {
  backgroundColor: 'rgba(255, 255, 255, 0.62)',
  borderRadius: 28,
  borderWidth: 1.5,
  // Specular lighting: top/left brighter, bottom/right dimmer
  borderTopColor: 'rgba(255, 255, 255, 0.90)',
  borderLeftColor: 'rgba(255, 255, 255, 0.85)',
  borderRightColor: 'rgba(255, 255, 255, 0.40)',
  borderBottomColor: 'rgba(255, 255, 255, 0.35)',
  // Ambient indigo shadow
  shadowColor: '#2E5BFF',
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.12,
  shadowRadius: 28,
  elevation: 8,
  // Internal padding
  padding: 20,
};
```

### 2.2 Glass Sub-Card (Inset / Nested)

For nested metric strips (e.g., `Loc 14C | Poartă 3 | Îmbarcare 10:00`).

```typescript
const glassSubCard = {
  backgroundColor: 'rgba(255, 255, 255, 0.45)',
  borderRadius: 20,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.70)',
  paddingVertical: 14,
  paddingHorizontal: 16,
  // Softer shadow
  shadowColor: '#6366F1',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 3,
};
```

### 2.3 Glass Strong (Header Bars, Tab Bar)

```typescript
const glassStrong = {
  backgroundColor: 'rgba(255, 255, 255, 0.78)',
  borderRadius: 999, // pill / capsule
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.90)',
  shadowColor: '#1B2F8F',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.15,
  shadowRadius: 24,
  elevation: 10,
};
```

### 2.4 Glass Frosted (Chat Bubbles, Tooltips)

```typescript
const glassFrosted = {
  backgroundColor: 'rgba(255, 255, 255, 0.55)',
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.60)',
  shadowColor: '#94A3B8',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 2,
};
```

### 2.5 Glass on Dark (Overlays, Camera Screen)

```typescript
const glassOnDark = {
  backgroundColor: 'rgba(255, 255, 255, 0.12)',
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.22)',
};
```

### 2.6 Specular Inner Sheen Overlay

Applied as an absolute-positioned overlay at the top of glass cards to simulate
a highlight edge from top-left directional lighting.

```typescript
const specularSheen = {
  position: 'absolute',
  top: 0, left: 0, right: 0,
  height: 1,
  backgroundColor: 'transparent',
  borderTopWidth: 1,
  borderTopColor: 'rgba(255, 255, 255, 0.95)',
  borderRadius: 28, // match parent
};
```

---

## 3. Typography Scale

Seven-step scale. Only two weights: `400` (Regular) and `700`/`800` (Bold).

| Token        | Size | Weight | Letter Spacing | Usage                              |
|--------------|------|--------|----------------|------------------------------------|
| `display`    | 52   | 800    | -1.8           | Hero countdowns, splash numbers    |
| `countdown`  | 44   | 800    | -1.4           | Primary countdowns ("84 min")      |
| `title`      | 24   | 700    | -0.6           | Screen titles, card headings       |
| `headline`   | 18   | 700    | -0.3           | Section headers                    |
| `body`       | 15   | 400    | 0              | Body text, descriptions            |
| `caption`    | 13   | 400    | 0.1            | Timestamps, secondary info         |
| `microLabel` | 11   | 600    | 0.8            | Uppercase labels above metrics     |

### Responsive Scaling

| Breakpoint  | Width Range | `display` | `countdown` | `title` |
|-------------|-------------|-----------|-------------|---------|
| Compact     | < 360       | 42        | 36          | 20      |
| Regular     | 360 – 599   | 52        | 44          | 24      |
| Medium      | 600 – 839   | 56        | 48          | 28      |
| Expanded    | ≥ 840       | 60        | 52          | 32      |

---

## 4. Shadow Elevation System

Five levels of elevation, using indigo-tinted shadows for brand cohesion.

| Level       | `shadowColor` | `shadowOffset` | `shadowOpacity` | `shadowRadius` | `elevation` | Usage                      |
|-------------|---------------|----------------|-----------------|----------------|-------------|----------------------------|
| `flat`      | —             | —              | 0               | 0              | 0           | Inset content, dividers    |
| `subtle`    | `#6366F1`     | `{0, 2}`       | 0.05            | 8              | 2           | Sub-cards, badges          |
| `card`      | `#2E5BFF`     | `{0, 8}`       | 0.10            | 20             | 6           | Primary glass cards        |
| `float`     | `#1B2F8F`     | `{0, 12}`      | 0.15            | 28             | 10          | Tab bar, header bar        |
| `hero`      | `#2E5BFF`     | `{0, 16}`      | 0.20            | 36             | 14          | Hero cards, CTAs           |

---

## 5. Spacing & Layout Tokens

| Token  | Value | Usage                       |
|--------|-------|-----------------------------|
| `xs`   | 4     | Tight icon gaps             |
| `sm`   | 8     | Badge padding, pill gaps    |
| `md`   | 12    | Compact card padding        |
| `lg`   | 16    | Standard card padding       |
| `xl`   | 24    | Card gaps, section spacing  |
| `xxl`  | 32    | Screen edge padding         |
| `xxxl` | 48    | Hero section spacing        |

### Border Radii

| Token      | Value | Usage                                    |
|------------|-------|------------------------------------------|
| `squircle` | 28    | Primary cards                            |
| `card`     | 32    | Hero / feature cards                     |
| `inner`    | 20    | Sub-cards, nested containers             |
| `button`   | 16    | Rectangular buttons                      |
| `pill`     | 999   | Badges, tab bar, pills, toggle tracks    |
| `avatar`   | 999   | Circular avatars                         |

---

## 6. Gradient Definitions

### 6.1 Primary CTA Gradient (Arc-style Blue → Indigo → Violet)

```typescript
const ctaGradient = {
  colors: ['#2E5BFF', '#6366F1', '#8B5CF6'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};
```

With glowing drop shadow:
```typescript
const ctaGlow = {
  shadowColor: '#6366F1',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.35,
  shadowRadius: 16,
  elevation: 8,
};
```

### 6.2 Brand Logo Gradient (FlyQ Signature)

```typescript
const brandGradient = {
  colors: ['#0B1430', '#1B2F8F', '#2E5BFF', '#5B9BFF'],
  locations: [0, 0.4, 0.72, 1],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};
```

### 6.3 Atmospheric Canvas Gradient

```typescript
const atmosphericCanvas = {
  colors: ['#C7DBFF', '#D8E6FF', '#F3E8FF', '#FFE8E5', '#F8FAFF'],
  locations: [0, 0.25, 0.50, 0.75, 1.0],
  start: { x: 0.5, y: 0 },
  end: { x: 0.5, y: 1 },
};
```

### 6.4 Progress Bar Gradient

```typescript
const progressGradient = {
  colors: ['#1B2F8F', '#2E5BFF', '#5B9BFF'],
  start: { x: 0, y: 0.5 },
  end: { x: 1, y: 0.5 },
};
```

---

## 7. Status Badge Recipes

| Status        | Background                         | Text Color | Dot Color | Border                          |
|---------------|-------------------------------------|------------|-----------|----------------------------------|
| `onTime`      | `rgba(16, 185, 129, 0.14)`         | `#059669`  | `#10B981` | `rgba(16, 185, 129, 0.25)`      |
| `delayed`     | `rgba(245, 158, 11, 0.12)`         | `#D97706`  | `#F59E0B` | `rgba(245, 158, 11, 0.20)`      |
| `cancelled`   | `rgba(220, 38, 38, 0.10)`          | `#DC2626`  | `#EF4444` | `rgba(220, 38, 38, 0.18)`       |
| `boarding`    | `rgba(46, 91, 255, 0.12)`          | `#2E5BFF`  | `#2E5BFF` | `rgba(46, 91, 255, 0.22)`       |
| `demo`        | `rgba(148, 163, 184, 0.14)`        | `#64748B`  | `#94A3B8` | `rgba(148, 163, 184, 0.22)`     |
| `active`      | `rgba(46, 91, 255, 0.10)`          | `#2E5BFF`  | —         | `rgba(46, 91, 255, 0.20)`       |
| `offline`     | `rgba(100, 116, 139, 0.12)`        | `#64748B`  | `#94A3B8` | `rgba(100, 116, 139, 0.18)`     |
| `gps`         | `rgba(16, 185, 129, 0.14)`         | `#059669`  | `#10B981` | `rgba(16, 185, 129, 0.25)`      |
| `estimated`   | `rgba(245, 158, 11, 0.12)`         | `#D97706`  | `#F59E0B` | `rgba(245, 158, 11, 0.20)`      |

All badges use `borderRadius: 999` (pill), `paddingVertical: 4`, `paddingHorizontal: 10`,
font `11px` / weight `700` / letterSpacing `0.5`, uppercase.

---

## 8. Kinetic Animation Rules

### 8.1 Press Feedback (Spring Scale)

Every tappable surface (`Pressable`) should apply:

```typescript
// On press in → scale to 0.97, duration 80ms
// On press out → spring back to 1.0, tension 200, friction 8
const pressIn = { transform: [{ scale: 0.97 }] };
const pressOut = {
  transform: [{ scale: 1.0 }],
  // Reanimated spring config:
  damping: 8,
  mass: 0.4,
  stiffness: 200,
};
```

### 8.2 Staggered Entrance (Fade-Up)

Cards entering the viewport use staggered fade + translateY:

```typescript
// Each card delays by index * 60ms
const entrance = {
  from: { opacity: 0, transform: [{ translateY: 18 }] },
  to: { opacity: 1, transform: [{ translateY: 0 }] },
  duration: 380,
  easing: 'cubicBezier(0.16, 1, 0.3, 1)', // ease-out-expo
  stagger: 60, // ms per item
};
```

### 8.3 Live Indicator Pulse

The green dot on status badges pulses continuously:

```typescript
const livePulse = {
  keyframes: [
    { scale: 0.85, opacity: 0.6 },
    { scale: 1.3, opacity: 1.0 },
    { scale: 0.85, opacity: 0.6 },
  ],
  duration: 1800,
  iterations: Infinity,
  easing: 'ease-in-out',
};
```

### 8.4 Tab Bar Active Indicator

The active tab highlight slides with spring physics:

```typescript
const tabSlide = {
  // Shared layout transition
  type: 'spring',
  stiffness: 250,
  damping: 22,
  mass: 0.8,
};
```

### 8.5 Progress Bar Fill

Smooth gradient fill animation:

```typescript
const progressFill = {
  from: { width: '0%' },
  to: { width: targetPercent },
  duration: 600,
  easing: 'cubicBezier(0.25, 0.1, 0.25, 1)', // ease
};
```

### 8.6 Card Expand / Collapse (Journey Timeline)

When a journey step expands to show its detail card:

```typescript
const cardExpand = {
  height: { from: 0, to: 'auto' },
  opacity: { from: 0, to: 1 },
  duration: 320,
  easing: 'cubicBezier(0.16, 1, 0.3, 1)',
};
```

### 8.7 Hero Number Counting

Countdown numbers animate with a slot-machine ticker effect:

```typescript
const heroCounter = {
  // Each digit rolls: translateY from -20 to 0, with slight overshoot
  type: 'spring',
  stiffness: 180,
  damping: 14,
  // Update interval: every 60 seconds for minutes, every second for seconds
};
```

### 8.8 Airplane Flight Path (Map)

The animated aircraft icon on the route map:

```typescript
const planeNode = {
  // Follows SVG path with MotionPathPlugin-style interpolation
  // Gentle yaw oscillation: rotation ±3° with 4s period
  // Contrail opacity: 0.6 → 0.0 over 2s behind the plane
  rotation: { amplitude: 3, period: 4000 },
  contrailFade: { from: 0.6, to: 0, duration: 2000 },
};
```

---

## 9. Floating Glass Tab Bar Specification

The tab bar is a **floating frosted capsule** hovering above the bottom safe area.

```
┌──────────────────────────────────────────────┐
│                                              │
│  ○ Călătorie   ○ Hartă   ● Zbor   ○ Asist   ○ Profil  │
│                          ▲                   │
│                    Active glow pill           │
└──────────────────────────────────────────────┘
                    ↑ 16pt from bottom safe area
```

**Dimensions:**
- Height: 62pt
- Horizontal margin: 16pt each side
- Border radius: 999 (pill)
- Background: `rgba(255, 255, 255, 0.78)`
- Border: 1px `rgba(255, 255, 255, 0.90)`
- Shadow: `float` level

**Active Tab:**
- Background: `rgba(46, 91, 255, 0.12)` pill
- Icon + label tinted: `#2E5BFF`
- Subtle glow: `shadowColor: '#2E5BFF'`, `shadowOpacity: 0.2`

**Inactive Tab:**
- Icon: `#94A3B8`
- Label: `#64748B`

---

## 10. Compact Flight Header Pill

A sticky floating glass bar at the top of content screens showing essential
flight info at a glance.

```
┌─────────────────────────────────────────┐
│  ✈ CRA → LTN · W6 3541  │  Poarta 3  │  10:40  │
└─────────────────────────────────────────┘
```

- Height: 42pt
- Border radius: 999
- Background: `glassStrong`
- Font: `caption` weight `700`
- Dividers: 1px vertical `rgba(15, 23, 42, 0.08)`

---

## 11. Hairline Divider Tokens

| Token              | Value                          | Usage                       |
|--------------------|--------------------------------|-----------------------------|
| `divider.light`    | `rgba(15, 23, 42, 0.06)`      | Inside glass cards          |
| `divider.medium`   | `rgba(15, 23, 42, 0.10)`      | Between list rows           |
| `divider.vertical` | `rgba(15, 23, 42, 0.08)`      | Metric column separators    |

Width: 1px (hairline). Use `StyleSheet.hairlineWidth` on iOS.

---

## 12. Icon Squircle Recipe

Icon containers for action rows (Scanează, Lipește, etc.):

```typescript
const iconSquircle = {
  width: 44,
  height: 44,
  borderRadius: 14,
  alignItems: 'center',
  justifyContent: 'center',
  // Gradient fill simulated with accent-soft background:
  backgroundColor: 'rgba(46, 91, 255, 0.10)',
};
```

For colored variants, swap background to the relevant `success.soft`, `warning.soft`, etc.

---

## 13. Responsive Layout Rules

| Breakpoint | Columns | Side Nav | Card Padding | Screen Padding |
|------------|---------|----------|--------------|----------------|
| Compact    | 1       | No       | 14           | 16             |
| Regular    | 1       | No       | 20           | 20             |
| Medium     | 2       | No       | 22           | 24             |
| Expanded   | 2–3     | Yes      | 24           | 32             |

On `medium` and `expanded`, the Journey timeline can sit in the left column with
the flight detail card or map in the right column (split view).

---

## 14. Z-Index Stacking Order

| Layer                | Z-Index | Content                              |
|----------------------|---------|--------------------------------------|
| Canvas Background    | 0       | Atmospheric gradient + blobs         |
| Content Cards        | 1       | Glass cards, lists                   |
| Floating Header Pill | 10      | Compact flight header                |
| Bottom Tab Bar       | 10      | Floating glass capsule               |
| Sheets / Modals      | 20      | Bottom sheets, navigation sheet      |
| Toast Notifications  | 30      | Success/error toasts                 |
| Splash / Loading     | 50      | Startup loading overlay              |

---

> [!NOTE]
> **No Native Blur:** All glass effects are achieved through layered `rgba()`
> backgrounds, specular borders, and indigo-tinted shadows. The visual result
> closely approximates `backdrop-filter: blur()` without any native module
> dependencies, ensuring 100% compatibility with React Native 0.88.

> [!IMPORTANT]
> **Color Source of Truth:** Components must import all colors from the design
> system tokens — never hardcode hex values directly in screen files.
> This ensures global theme updates propagate without visual drift.

