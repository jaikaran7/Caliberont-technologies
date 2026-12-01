> **Status (v2):** this file is the Phase 1 research record. The shipped design is GreedUp-parity with a restrained original motion layer. Authoritative rules: `../SKILL.md`, `design-tokens.json` → `current`, `MOTION_SYSTEM.md` → v2. Ignore the vermilion accent, Archivo/Instrument Sans, sticky-stack work cards and pinned timeline suggested below.

# Reference Design Analysis → Caliberont Adaptation

Sources (live-inspected 2026-12-01, desktop 1440×900 and mobile 390×844): **greedup.com** (primary), **onething.studio** (secondary). Screenshots in `references/screenshots/` (`greedup-*`, `onething-*`). Principles are reproduced independently; no code, brand, images or copy are reused.

## 1. What each reference actually is

### GreedUp (primary) — "neo-brutalist engineering studio on warm paper"
- Page ≈ 9,300 px tall at 1440 wide; 12 stacked sections separated by hairline/2px rules. **Light paper bg `#F1ECE5` with a 34px dot grid** (1px dots, ink @14 %), near-black ink `#080808`, one periwinkle accent. Two **full-bleed inverted black sections** (a thin black band under hero; the "Process" section) create rhythm.
- Type: single family (Jost) at weights 400–900; headings **900 uppercase**, h1 96px/96px, h2 60/60, h3 20/28; body 16/24 and hero lead ~24px muted. Secondary voice: handwritten (Caveat) one-liners prefixed by `↳` ("founder builds since 2025", "four lanes, one delivery rhythm"). Eyebrows: 14px 900 uppercase, tracking ~0.2em, part ink / part accent ("HELLO WORLD, **WE ARE**").
- Hero H1 = wordmark in accent fill with a 2px ink text-shadow outline (`text-shadow: 2px 2px 0 ink, ±1px ink`), wiped in via clip-path. Right side: three tilted device frames (cream bezel, 2px ink border) on a flat accent circle with dot-matrix patches that drift.
- **Signature components**: 2px ink borders everywhere; radius 20px cards / full pill buttons; **hard offset shadows** (`5px 5px 0 ink/.22` buttons, `11px 11px 0 ink/.18` cards); stat tiles (big number + tiny uppercase accent label); icon tiles (accent square, 2px border, radius 16); outline "tag" pills.
- Layout: header sticky, 82px, `bg/90 + backdrop-blur`, 2px bottom rule, nav pills (hover = accent bg), theme toggle, pill CTA. Container `max 1280, px 32` (16 mobile). Hero 2-col `0.92fr / 1.08fr`. Services = 4 equal cards (icon, uppercase h3, script subtitle, body). Work = 3 cards: screenshot on top (2px divider), tag pill + "Live + repo proof", title, blurb. Process = 4 full-width dark rows (script number `01`, h3, line). Footer = oversized **outlined wordmark**, tagline mixing ink + accent script, CTA with accent hard shadow, chips, team list, giant faint logo watermark.
- Light "wash" sections: `radial-gradient` tints at 12–18 % (amber/violet/rose) with `mix-blend-multiply` — **Caliberont does not copy this** (no gradients).
- Floating "ASK" assistant pill bottom-right, fixed. Mobile: h1 60px, 16px gutters, hamburger header.

### Onething (secondary) — "dark, technical, index-style"
- `#0a0a0a` bg, hairline `#ffffff14` borders, Manrope 700 headings tight tracking (`-0.045em`), Inter body, **mono/uppercase labels**, orange accent `#f97316`.
- Corner-bracket buttons and chips (`┌ ┐ └ ┘` marks at 4 corners, 1px underline in accent). Nav shown as `INDEX / SHIPPED / CAPABILITIES / METHOD / ANSWERS`.
- Marquee strip (IDEATE ▪ BUILD ▪ SHIP ▪ ITERATE), numbered `/01` project cards that **stack sticky**, big counters `/01 20+ PRODUCTS LIVE`, FAQ, final "START A PROJECT" marquee. Lenis smooth scroll.
- Hero: LED-pill dot matrix lit by a moving highlight (programmatic canvas/CSS — shows geometric graphics can carry a hero with zero video).

## 2. What Caliberont takes from each

| Take | From | How it changes for Caliberont |
|---|---|---|
| Overall structure: sticky header → hero w/ stats → stack strip → services → work → process (dark) → about → footer | GreedUp | Same order, different content/cards |
| Huge uppercase display + eyebrow + secondary annotation line | GreedUp | Annotation in **mono** `↳ …` instead of handwriting (engineering tone) |
| 2px borders, radius 20, hard offset shadows, pill CTAs, dot-grid bg | GreedUp | Graphite ink on off-white; shadow is ink@20 %; accent only on focus/status/one word |
| Inverted dark section + full-width numbered rows | GreedUp | Becomes pinned scrub timeline |
| Outlined mega wordmark in footer | GreedUp | "CALIBERONT" outline, 2px ink stroke, `-webkit-text-stroke`, grid-segment overlay optional |
| Sticky stacked project cards, `/01` indices, mono labels, marquee strip, corner brackets | Onething | Brackets used sparingly: eyebrow chips + "View project" only |
| Programmatic dot-matrix hero graphic | Onething | Replace device-mockup collage with live-drawn "system graph" (see §5) |
| Lenis | Onething | Optional, desktop only |

Do **not** take: handwriting font, pastel gradient washes, periwinkle/orange colors, device-on-circle collage with tilted mockups (reads as stock), tilted laptop mockups of any kind.

## 3. Caliberont page blueprint (single page, anchor-nav)

Header: logo wordmark (`CALIBERONT` Archivo 800 + small accent square) · nav `Services / Work / Process / About / Contact` (mono nav `/` separators optional) · theme toggle optional · pill CTA "Start a project".

| # | Section | Layout | Bg | Content / specifics |
|---|---|---|---|---|
| 1 | **Hero** (min-h 100svh − header) | 2 col `0.92fr 1.08fr`; mobile stacked | off-white + dot grid | Eyebrow `ENGINEERING STUDIO, ` + accent `SOFTWARE & AUTOMATION`. H1 (clamp 56→124): **"WE BUILD THE SYSTEMS BUSINESSES RUN ON."** — one word (SYSTEMS) in accent. Lead ≤56ch. Mono note `↳ 10+ projects shipped`. 4 stat tiles: `10+ Projects shipped` · `4 Core practices` · `AI Voice & WhatsApp agents` · `1 day Reply time` (adjust to real facts). CTAs: "Start a project" (primary), "See our work →" (ghost). Right: **animated system diagram** (§5). |
| 2 | **Ticker band** | full-bleed 72px, graphite bg, off-white mono caps | graphite | Marquee: `FLUTTER ▪ REACT NATIVE ▪ NEXT.JS ▪ NODE ▪ POSTGRES ▪ AWS ▪ GCP ▪ WHATSAPP API ▪ …` (only real stack) |
| 3 | **Services** | Eyebrow `WHAT WE BUILD`, H2 "Four practices. One engineering team." Then **primary 4 as large numbered rows/cards** (2×2 desktop, 1 col mobile) — NOT identical icon cards: each card has a different small programmatic graphic (phone-frame outline w/ animated tab bar; ERP module grid that connects; SaaS tenant/billing node diagram; cloud region nodes). Secondary 3 (AI Voice Agents, WhatsApp AI Automation, Data & Process Automation) as a compact second tier: 3 horizontal chips-rows with mono index `S1…S3`, titled "Also: automation layer". | off-white | Card = 2px border, r20, hard shadow; hover lifts + graphic animates |
| 4 | **Work** | Eyebrow `SELECTED WORK`, H2. **Sticky stacked cards** (desktop) with `/01` index, tag pill, title, 1-line outcome, role/stack mono row, **real UI screenshot in a flat 2px-bordered frame (no device mockup)**, plus an *interactive* crop (hover reveals second screenshot, or tabs "Dashboard / Mobile / Admin"). Footer link "All 10+ projects" | off-white → | Mobile: plain list |
| 5 | **Capabilities proof** | Stat/proof row: counters (projects, modules shipped, integrations) in mono | off-white | Only truthful numbers |
| 6 | **Process** (dark) | Pinned scrub timeline, 4 steps | graphite `#16171A`, ink off-white | `01 Align` · `02 Prototype risk` · `03 Build` · `04 Ship & support`; line fills, number counts |
| 7 | **Automation layer** | Split: left copy (AI Voice, WhatsApp, data automation), right a **live simulated chat/call transcript UI** typed programmatically (WhatsApp-style bubbles in our own style, no brand logos) | off-white | Demonstrates capability w/o video |
| 8 | **About / principles** | 3 mono-labelled principles + team line | off-white | |
| 9 | **Contact / Footer** | H2 "Tell us what needs to run itself." Form (name, email, what are you building, budget range select) + email/LinkedIn chips; outlined mega wordmark; copyright row | off-white; wordmark outlined | CTA w/ accent hard shadow |

## 4. Component specs (all values in design-tokens.json)

- **Button primary**: h 48, px 32, r full, bg ink, text off-white, 14px/700 uppercase ls .04em, 2px border ink, shadow `5px 5px 0 ink/.22`. Variants: ghost (transparent, 2px border), light (on dark sections: bg off-white, text ink).
- **Chip/tag**: r full, 2px border, px 16, py 6, 12px mono 500 uppercase ls .1em.
- **Card**: bg `surface`, 2px ink border, r 20, padding 24–32, hard shadow. Dark-section card: bg `#1F2125`, 1px `line` border (softer, as GreedUp's process rows).
- **Stat tile**: 2px border r16, number 40–48px Archivo 800, label 12px mono accent-ink uppercase; min-h 120; 4-up desktop, 2×2 mobile.
- **Eyebrow**: mono 12px uppercase ls .18em; second half in accent.
- **Section header block**: eyebrow → H2 → lead (max 56ch) → `↳` mono note; spacing 16 / 24 / 16.
- **Corner brackets** (from Onething): 8px L-marks at 4 corners via pseudo-elements, 1px, used only on eyebrow chip + project "open" button.
- **Header**: sticky, h 64 / 82, `bg/90` + `backdrop-blur-xl` allowed *only here*, 2px bottom border.
- **Floating action**: fixed bottom-right pill "Talk to us" with ping dot (optional; matches ASK pill).

## 5. Hero graphic (replaces video / mockups) — "System graph"
SVG/Canvas ~560×520: a grid of ~6 labelled nodes (`APP`, `API`, `DB`, `CRM`, `WHATSAPP`, `VOICE`) joined by 2px orthogonal paths; on load paths draw with `stroke-dashoffset` (1.2 s outExpo, stagger .1), then small accent packets travel along paths on a loop (`MotionPath` or CSS `offset-path`), nodes have hard shadow and tick up mono metrics (`req/s`, `latency`) — fake but plausible numbers must be labelled as illustrative. Dot-matrix patches drift behind. Mouse-parallax of ±6px optional (desktop). Respect reduced motion (static final frame).

## 6. Responsive behavior

| Aspect | ≥1280 | 1024–1279 | 768–1023 | <768 (390 ref) |
|---|---|---|---|---|
| Container | 1280, px32 | px32 | px24 | px16 |
| Hero | 2 col, H1 124 max | 2 col, H1 ~84 | stacked, graphic below | stacked, H1 ≈ 56–60 (GreedUp: 60), stats 2×2, CTAs full-width stacked |
| Services | 2×2 | 2×2 | 2×2 | 1 col |
| Work | sticky stack | sticky stack | list | list |
| Process | pinned | pinned | static | static rows |
| Header | full nav | full nav | hamburger | hamburger → full-screen panel, links 40px uppercase, `.35s outExpo` slide |
| Section pad-y | 128 | 112 | 96 | 72 |
Rules: tap targets ≥44px; no horizontal scroll at 320; fluid type via clamp; images `aspect-ratio` reserved; hard-shadow sizes shrink ~25 % on mobile.

## 7. Anti-patterns (hard no)
Glowing orbs/robots/neural-net art, purple→blue gradients, glassmorphism cards, stock laptop/phone mockups, 4 identical icon+title+text cards with no variation, centered-everything hero, emoji bullets, lorem ipsum, fake logos/testimonials, parallax-everything, custom cursor, autoplay video, "Unlock/Elevate/Seamless" copy.

## 8. Content rules
Positioning: *software engineering & business automation company*. Never "digital marketing", "web design agency", "pixel-perfect websites". Lead with systems, ERP, SaaS, mobile, cloud; automation as force multiplier. Only claim "10+ projects". Project screenshots must be real; if unavailable use clearly-labelled placeholders in the same frame.
