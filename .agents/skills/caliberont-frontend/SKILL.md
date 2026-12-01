---
name: caliberont-frontend
description: Build or modify the Caliberont Solutions website (software engineering studio, Hyderabad) in a close GreedUp-parity editorial style with a restrained layer of original GSAP motion. Use for any section, component, animation, responsive or content work on the Caliberont site.
---

# Caliberont Frontend Skill

Two-phase workflow (unchanged): **Phase 1** = research + this skill (`references/`). **Phase 2** = build and verify the site. No other phases.

Read order: this file → `references/design-tokens.json` (values) → `references/MOTION_SYSTEM.md` (motion) → `references/REFERENCE_DESIGN.md` (research background; where it disagrees with this file or the tokens, this file and the tokens win).

## Design philosophy: 80 / 20
- **80 % GreedUp** (primary reference, owner-approved): editorial structure, Jost 900 uppercase headings, Caveat handwritten `↳` annotations, warm paper + 34px dot grid, 2px ink borders, hard offset shadows, pill buttons, stat tiles, tilted screenshot frames on an accent circle, dark "process" section, outlined footer wordmark, content hierarchy and copy rhythm. Match GreedUp's measured type scale exactly (tokens → `type`). Do not make anything bolder or larger than GreedUp does.
- **20 % original Caliberont motion + identity**: the cinematic hero letter entrance, word-masked heading reveals, image masking and parallax, the animated stack marquee, the pointer-reactive AI voice waveform, the dark-panel section transition, the oversized animated footer wordmark, the traced "C" logo, the "No double entry" band, project and admin content that is ours.
- Owner-rejected experiments (do not bring back): **sticky service storytelling** and a **pinned horizontal project showcase**. Services stay as the four-card GreedUp grid; Portfolio stays as the three-card GreedUp grid with a "See all work" button. Also keep outcome numerals light (88px, weight 800, thin outline), not 112px/900.

## Motion rules
Stack: Next.js App Router, Tailwind, **GSAP 3 + ScrollTrigger only**. Native scroll. **Never** use a smooth-scroll library, intercept wheel/touch, or set CSS `scroll-behavior: smooth` (it breaks ScrollTrigger refresh; anchors are smoothed in JS in `MotionProvider`). No glow, no blur halos, no gradients, no 3D/WebGL, no background video, no custom cursor, no scroll-jacking, no more than one pinned/transformed set-piece per viewport. Everything must be readable without motion: `prefers-reduced-motion` renders final states (no tweens, no marquee, static waveform, masks removed).
Implemented set (see MOTION_SYSTEM.md for values): hero letters, `SplitH` word reveals, batch reveals, `[data-mask]` screenshot wipes, `[data-parallax]` image drift, hero pointer parallax (`[data-depth]`), `StackMarquee` (scroll-velocity aware), `VoiceWave`, `DarkPanel` (light↔dark), `FooterWordmark`.

## Content truth rules
Positioning: software engineering studio; services (owner order): Premium Websites, Web Apps & Software, AI & ML Systems, Automation & Deployment. Company: Caliberont Solutions, Raidurg, Hyderabad, +91 9522393223, info@schoolkiterp.com. Founder Arukala Badrinath; co-founders Jai Karan, Vishwam. 10+ projects. Stack (all genuinely used): Next.js, TypeScript, React, Tailwind CSS, PostgreSQL, Vercel, Docker, OpenAI, Python, FastAPI.
Projects (only these): SchoolKit ERP (main product, public), AM Global Packaging (e-commerce + admin), InTechRoot (careers + hiring admin), Vedhaprem Mandi (wholesale lots/inventory, **private, never link or screenshot**), Imagine Walls (interior studio, projects/clients/quotes/invoices admin), Arusu Aus Garden Care (projects admin), HRMS Portal (**in development**, no release claims).
Never fabricate clients, testimonials, metrics or screenshots. Never screenshot admin panels containing real people's data; use drawn, clearly-labelled illustrative layouts built from real section names. Owner-supplied claims that are copied from GreedUp's pattern (founder builds since 2025, 1 day reply time, 8 weeks to kick off a new school) stay only while the owner confirms them. Team bios/photos are placeholders until supplied.

## Build workflow (Phase 2)
1. Tokens + fonts (Jost, Caveat via `next/font`) + global CSS in `app/globals.css`.
2. Shared UI in `components/ui/bits.tsx`; page chrome in `components/Header.tsx`, `Footer.tsx`; content in `lib/content.ts`.
3. Sections in `components/sections/`; pages: `/`, `/work`, `/schoolkit` (replaces GreedUp's Notes), `/contact`; API `app/api/contact/route.ts` (Resend if key, else mailto fallback).
4. Motion last, per MOTION_SYSTEM.md. Heading text through `SplitH`; frames through `device/screen`; images wrapped for parallax.
5. Verify: desktop 1440 + 1280, mobile 390, reduced-motion emulation, production build.

## Craft rules
- Custom class names must not collide with Tailwind utilities (`h-1/h-2/h-3` bit us twice; type classes are `t-h1/t-h2/t-h3`). Wrap custom component classes in `@layer components` so utilities override.
- `backdrop-filter` ancestors become the containing block for `position:fixed` children: keep the mobile menu outside the header.
- Colour utilities with alpha use `color-mix(... <alpha-value> ...)` in `tailwind.config.ts` (CSS-variable colours otherwise ignore `/90` modifiers).
- Grid children that hold long headings need `min-w-0`; hero wordmark needs `white-space: nowrap` and a size that fits its column.
- Reveals must fire for elements already above the viewport on a mid-page reload (`end: "max"`).
- Do not add a gradient, glow or glass surface anywhere.

## Verification checklist
- [ ] `npm run build` clean; routes `/`, `/work`, `/schoolkit`, `/contact`, `/api/contact` respond.
- [ ] 1440×900, 1280×720 and 390×844: no horizontal scroll, nothing clipped (hero wordmark one line, footer wordmark in its own row).
- [ ] Reduced motion: all text visible, no marquee/waveform motion, no clip-path masks.
- [ ] Mid-page reload leaves 0 hidden `.reveal` elements.
- [ ] Contact form: empty, bad-email and valid submits behave; honeypot ignored.
- [ ] Copy audit against the truth rules above.
