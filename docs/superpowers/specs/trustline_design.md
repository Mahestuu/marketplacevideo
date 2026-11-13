# TrustLine Design System Specification (`design.md`)

Comprehensive visual language, token architecture, and UI component specification for **TrustLine** — an autonomous third-party support and cancellation mediation platform.

---

## 1. Brand Identity & Visual Philosophy

### 1.1 Brand Positioning
- **Industry**: FinTech / Enterprise B2B SaaS / Customer Experience & Autonomous Workflow Automation.
- **Brand Personality**: High-trust, security-first, futuristic yet strictly institutional, precise, and developer-grade.
- **Aesthetic Movement**: **Frosted Glassmorphism** (Light Mode) & **Neon Smoked Glassmorphism** (Dark Mode) with subtle architectural blueprint grids and organic ambient radial glow.

### 1.2 Core Design Principles
1. **Clarity through Layering**: Translucent surfaces (`backdrop-blur-md` to `backdrop-blur-xl`) with layered diffuse shadows establish depth without visual clutter.
2. **Deterministic Feedback**: Interactive elements provide instant elevation (`-translate-y-1` to `-translate-y-2`) and chromatic glow illumination on hover.
3. **Dual-Theme Parity**: Light and Dark modes share identical spatial geometry, typography scale, and information architecture, altering only luminescence, surface opacity, and accent intensity.
4. **Developer-Grade Rigor**: Code inspector blocks, verified status badges, cryptographic hashes, and micro-metrics reinforce technical reliability.

---

## 2. Color System & Tokens

### 2.1 Theme Palettes

#### Primary Brand Accents
| Token | HEX / Value | Role & Usage |
| :--- | :--- | :--- |
| `color-primary-500` | `#2563EB` | Royal Blue — primary CTA buttons, brand badges, and active accents |
| `color-primary-400` | `#3B82F6` | Electric Blue — hover states, gradient stops, focused borders |
| `color-primary-glow` | `rgba(37, 99, 235, 0.4)` | Radial illumination and button elevation glow |

#### Neon Feature Accents (Dark Mode & Highlights)
| Token | HEX / Value | Semantic Role |
| :--- | :--- | :--- |
| `color-accent-cyan` | `#06B6D4` / `#22D3EE` | Verification, automated proxy security, active metrics |
| `color-accent-purple`| `#A855F7` / `#C084FC` | AI Win-Back engine, machine intelligence telemetry |
| `color-accent-emerald`| `#10B981` / `#34D399` | SOC2 compliance, verified status, positive delta KPI |
| `color-accent-amber` | `#F59E0B` / `#FBBF24` | CX Team hub, warning states, attention triggers |

#### Light Mode Surfaces & Text
| Token | Value / Tailwind Ref | Usage |
| :--- | :--- | :--- |
| `bg-app-light` | `#F8FAFC` to `#FFFFFF` | Core canvas with subtle indigo/blue ambient radial spots |
| `surface-glass-light`| `rgba(255, 255, 255, 0.75)` | Navbar, cards, modal panels (`backdrop-blur-xl`) |
| `border-glass-light` | `rgba(255, 255, 255, 0.9)` / `rgba(226, 232, 240, 0.7)` | 1px clean translucent boundary |
| `text-primary-light` | `#0F172A` (Slate 900) | Headings, hero display titles, primary metrics |
| `text-secondary-light`| `#475569` (Slate 600) | Paragraph body, subtitles, card summaries |
| `text-muted-light` | `#94A3B8` (Slate 400) | Timestamp, captions, inactive navigation links |
| `grid-line-light` | `rgba(37, 99, 235, 0.04)` | Architectural blueprint dot-grid overlay |

#### Dark Mode Surfaces & Text
| Token | Value / Tailwind Ref | Usage |
| :--- | :--- | :--- |
| `bg-app-dark` | `#050B14` to `#0B132B` | Deep obsidian & rich navy canvas with radial neon glows |
| `surface-glass-dark` | `rgba(15, 23, 42, 0.65)` | Smoked glass panels with `backdrop-blur-xl` |
| `border-glass-dark` | `rgba(255, 255, 255, 0.10)` to `rgba(6, 182, 212, 0.25)` | Subtle rim-light edge |
| `text-primary-dark` | `#F8FAFC` (Slate 50) | High-contrast white headings & metrics |
| `text-secondary-dark`| `#94A3B8` (Slate 400) | Secondary body text and feature descriptions |
| `text-muted-dark` | `#64748B` (Slate 500) | Inactive meta-labels and helper notes |
| `grid-line-dark` | `rgba(34, 211, 238, 0.05)` | Translucent neon blueprint grid |

---

## 3. Typography Scale & Hierarchies

**Primary Font Family**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`  
**Monospace Family**: `JetBrains Mono`, `Fira Code`, `ui-monospace`, `monospace` (used for hashes, JSON inspector, latency tokens)

| Level | Size | Weight | Line Height | Tracking | Usage Example |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display 1 (Hero)** | `56px` – `64px` | 800 (Extrabold) | 1.08 | `-0.03em` | "Trusted 3rd Party Cancellation Solution" |
| **Display 2 (H2)** | `36px` – `42px` | 700 (Bold) | 1.15 | `-0.02em` | "Engineered for High-Risk Subscription Workflows" |
| **Heading 3 (H3)** | `24px` – `28px` | 700 (Bold) | 1.25 | `-0.01em` | Section sub-headers, benchmark titles |
| **Heading 4 (Card)** | `18px` – `20px` | 600 (Semibold) | 1.35 | `0` | "Automated Proxy Verification" |
| **Body Large** | `18px` | 400 (Regular) | 1.55 | `0` | Hero intro description paragraph |
| **Body Base** | `14px` – `15px` | 400 (Regular) | 1.60 | `0` | Card explanations, comparative list items |
| **Caption / Badge** | `11px` – `12px` | 600 (Semibold) | 1.40 | `+0.05em` | Pill badges (e.g. `CORE CAPABILITIES`, `99.9% Bot Detection`) |
| **Code / Inspector** | `12px` – `13px` | 400 – 500 (Mono) | 1.65 | `0` | JSON telemetry payload, cryptographic verification hash |

---

## 4. Elevation, Glassmorphism & Shadow Recipes

### 4.1 Frosted Glass Formula (Light Mode)
```css
background: rgba(255, 255, 255, 0.72);
backdrop-filter: blur(20px) saturate(180%);
-webkit-backdrop-filter: blur(20px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.85);
box-shadow: 
  0 4px 6px -1px rgba(0, 0, 0, 0.03),
  0 20px 25px -5px rgba(0, 0, 0, 0.05),
  inset 0 1px 0 rgba(255, 255, 255, 0.9);
```

### 4.2 Neon Smoked Glass Formula (Dark Mode)
```css
background: rgba(13, 20, 36, 0.65);
backdrop-filter: blur(24px) saturate(200%);
-webkit-backdrop-filter: blur(24px) saturate(200%);
border: 1px solid rgba(255, 255, 255, 0.08);
box-shadow: 
  0 10px 30px -10px rgba(0, 0, 0, 0.5),
  inset 0 1px 0 rgba(255, 255, 255, 0.12),
  inset 0 0 20px rgba(6, 182, 212, 0.03);
```

### 4.3 Interactive Hover States
- **Card Lift**: `transform: translateY(-4px) scale(1.005);` transition `300ms cubic-bezier(0.16, 1, 0.3, 1)`.
- **Neon Glow Border (Dark)**: `border-color: rgba(34, 211, 238, 0.4); box-shadow: 0 0 25px rgba(6, 182, 212, 0.2);`
- **Primary CTA Lift**: `transform: translateY(-2px); box-shadow: 0 12px 24px -6px rgba(37, 99, 235, 0.45);`

---

## 5. UI Components & Layout Guidelines

### 5.1 Floating Navigation Bar
- **Form Factor**: Floating pill capsule anchored at top (`fixed top-6 left-1/2 -translate-x-1/2 z-50`).
- **Composition**:
  1. Brand Wordmark & Geometric Sunburst Icon.
  2. Anchor Navigation Links (*Features, How It Works, Comparison, FAQ*).
  3. Interactive Theme Toggle Switch (Glass pill with Sun/Moon icons & moving knob).
  4. Secondary Action (*Sign in*) & Primary CTA (*Book a demo*).

### 5.2 Interactive Hero Network Architecture
- **Layout**: Centered headline & CTA stack surrounded by 4 anchored visual proof modules:
  - **Top-Left**: Live Efficiency Comparison Toggle (`8% without TrustLine` vs `75% with TrustLine`).
  - **Top-Right**: Secured Proxy Protection status badge with animated radar matrix.
  - **Bottom-Left**: "Your Customers" multi-avatar grid matrix.
  - **Bottom-Right**: "Your CX Team" distributed orchestration hub with pulsing central gear.
  - **Center Hub**: "TrustLine" pill node interconnecting customer input lines to CX team outputs.

### 5.3 Performance & Metric Cards (Social Proof Strip)
- **Grid Layout**: 4-column responsive grid (`grid-cols-2 md:grid-cols-4 gap-6`).
- **Metric Formatting**: Prominent value (`text-3xl font-extrabold`) paired with status icon, descriptive title, and small contextual baseline indicator (e.g., *"Down from 72h ticket wait times"*).

### 5.4 Feature Cards (Core Capabilities)
- **Grid**: 3-column balanced card stack.
- **Card Anatomy**:
  - Semi-translucent square badge with semantic SVG icon.
  - Card Title (`font-bold text-lg`).
  - Description paragraph explaining enterprise impact.
  - Bottom metadata pills (e.g. `99.9% Bot Detection`, `DKIM / SPF Signed`).

### 5.5 Developer Code Terminal (Inspector)
- **Container**: Smoked black terminal container with macOS window controls (red/yellow/green dots) and live WebSocket heartbeat indicator.
- **Syntax Highlighting**:
  - Keys: Cyan (`#22D3EE` / `#06B6D4`)
  - Strings: Amber/Green (`#34D399` / `#FBBF24`)
  - Booleans & Numbers: Purple (`#C084FC`)

### 5.6 Benchmark Matrix (Head-to-Head)
- Dual comparative cards:
  - **Legacy Approach**: Desaturated slate surface with red pill tags (`Slow & Risky`) and red `X` markers.
  - **TrustLine Engine**: Highlighted glass surface with emerald/cyan tags (`Instant & Verified`) and checkmark badges.

---

## 6. Accessibility & Responsive Breakpoints

1. **Contrast Standards**: All body text and title contrasts satisfy WCAG AA (minimum 4.5:1 for body, 3:1 for large display titles).
2. **Breakpoints**:
   - `sm`: `640px` (Stack horizontal cards to single column)
   - `md`: `768px` (2-column metric cards, inline nav toggle)
   - `lg`: `1024px` (Full floating navbar and 3-column features)
   - `xl`: `1280px` (Complete hero node orchestrator diagram with live visual cables)
3. **Reduced Motion**: All transforms and continuous pulse rings gracefully fall back to static opacities when `prefers-reduced-motion: reduce` is active.
