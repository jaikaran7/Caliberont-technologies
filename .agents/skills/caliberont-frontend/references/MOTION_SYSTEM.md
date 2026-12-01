# Caliberont Motion System

Legend: **[OBS]** observed in live site code/DOM · **[INF]** inferred · **[ADAPT]** Caliberont decision.

## 1. Evidence summary

| Site | Evidence | Label |
|---|---|---|
| greedup.com | Next.js App Router (`/_next/static`, `app/page` chunks); Tailwind; **GSAP 3.11.0 + ScrollTrigger** bundled (strings in chunks, GSAP inline-style signature `translate:none; rotate:none; scale:none; visibility:inherit`); no Lenis/Locomotive → **native scroll** | OBS |
| greedup.com | `ScrollTrigger.batch` with `start:"top 88%"`, `once:true`, `interval:.08`, `batchMax: desktop?5:3`, `onEnter → gsap.to(e,{autoAlpha:1,x:0,y:0,scale:1,duration:.72,ease:"power3.out",stagger:.08,overwrite:"auto",clearProps:"willChange"})` | OBS |
| greedup.com | `gsap.defaults({duration:.6, ease:"power3.out"})`; hero is one timeline keyed on `[data-animate="hero-kicker"]…`: kicker `y→0 .42s`, next `.72s` at `-=0.2`, next `.5s`; non-hero items `autoAlpha:0, scale:.82` initially | OBS |
| greedup.com | CSS: `.animate-mask-reveal{animation:mask-reveal .9s cubic-bezier(.22,1,.36,1) .22s both}` (`clip-path: inset(0 100% 0 0)→inset(0)`) on outlined H1; `.animate-drift` 14s ease-in-out infinite `translate3d(6px,-8px,0)` on dot patches; `animate-ping` on status dot; hover = 0.15s `cubic-bezier(.4,0,.2,1)` color/bg/border/shadow | OBS |
| greedup.com | Sticky header `bg-background/90 backdrop-blur-xl border-b-2`; floating "ASK" pill fixed bottom-right | OBS |
| onething.studio | **Lenis** smooth scroll (`.lenis` on html, `lerp:.1`, `smoothWheel:true`); no GSAP; `--ease-out-expo: cubic-bezier(.16,1,.3,1)`; keyframes `marquee`, `fadeUp`, `grain`; entrance `ease:[.16,1,.3,1]` durations 0.45 / 1.4 / 1.8 (likely a React motion lib – library name not verified) | OBS / INF |
| onething.studio | Work list = **sticky stacked cards** (`sticky top-[76px] lg:top-[98px]`, each next card slides over previous) | OBS |
| onething.studio | Marquee strip `IDEATE ▪ BUILD ▪ SHIP ▪ ITERATE` (`.marquee-track flex w-max`) | OBS |

Not verified: cursor-follow effects (none seen on either site), page-load preloader (GreedUp has none; content animates in directly).

## 2. Caliberont stack

Next.js (App Router) + Tailwind + **GSAP 3 + ScrollTrigger** (+ `@gsap/react` `useGSAP`). Optional Lenis (desktop only). All animation transforms/opacity only. Register once in a client `<MotionProvider>`; wrap in `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`; reduced-motion = render final state, no tweens, no marquee, no drift.

## 3. Primitives (copy these values)

```ts
gsap.defaults({ duration: 0.6, ease: "power3.out" });          // [OBS]
const EASE_EXPO = "expo.out";   // = cubic-bezier(.16,1,.3,1) in CSS
```

### 3.1 Hero entrance timeline  (load, no ScrollTrigger)
Initial state via CSS (`[data-hero]{opacity:0;transform:translateY(24px)}` so no flash), then:
```ts
gsap.timeline({ defaults:{ ease:"power3.out" } })
  .to("[data-hero=kicker]",   { autoAlpha:1, y:0, duration:.42 })
  .to("[data-hero=title]",    { clipPath:"inset(0 0% 0 0)", autoAlpha:1, y:0, duration:.9, ease:"expo.out" }, "-=0.2")
  .to("[data-hero=sub]",      { autoAlpha:1, y:0, duration:.5 }, "-=0.35")
  .to("[data-hero=stat]",     { autoAlpha:1, y:0, scale:1, duration:.5, stagger:.08 }, "-=0.25")
  .to("[data-hero=cta]",      { autoAlpha:1, y:0, duration:.5, stagger:.08 }, "-=0.3")
  .to("[data-hero=visual]",   { autoAlpha:1, y:0, scale:1, duration:.9, ease:"expo.out" }, 0.25);
```
Hero title uses clip-path wipe (left→right) `0.9s`, delay ≈0.22 s [OBS CSS values, ADAPT sequencing]. Total hero ≤ 1.6 s.

### 3.2 Batch reveal (every card/row/stat)  [OBS values]
```ts
gsap.set(".reveal", { autoAlpha:0, y:28, scale:.98 });
ScrollTrigger.batch(".reveal", {
  start:"top 88%", once:true, interval:.08,
  batchMax: ctx.desktop ? 5 : 3,
  onEnter: els => gsap.to(els, { autoAlpha:1, y:0, scale:1, duration:.72, ease:"power3.out", stagger:.08, overwrite:"auto", clearProps:"willChange" })
});
```
Rule: cards in a row appear left→right with 80 ms stagger; never animate more than ~12 elements at once; reveals run once.

### 3.3 Heading reveal
Section H2: split by **line** (manual `<span class="line"><span>` wrappers, no paid SplitText), inner span `yPercent:105→0`, `duration:.9 ease:"expo.out" stagger:.08`, `start:"top 85%"`. Eyebrow fades in 0.15 s earlier. Mono annotation (`↳ …`) fades `duration .5` after the heading.

### 3.4 Sticky stacked project cards  [OBS onething, ADAPT]
Each card `position:sticky; top: calc(var(--header-h) + 16px + i*12px)`; as the next card covers it, scale previous to `0.96` and dim `filter` NOT used — instead overlay `opacity` 0→.35 of bg color (ScrollTrigger scrub, `start:"top bottom" end:"top top"`, `ease:"none"`). Mobile: disable stacking, plain vertical list with batch reveal.

### 3.5 Pinned process/timeline (dark section)
GreedUp stacks 4 static rows; Caliberont upgrades: pin section, `scrub:0.6`, progress line grows (`scaleY 0→1`, origin top), each step number counts up and row border color goes `lineSoft→accent` as it passes center (`start:"top 60%" end:"bottom 60%"`). Desktop only; mobile = static rows with batch reveal.

### 3.6 Count-up stats
`gsap.to(obj,{val:target,duration:1.4,ease:"power2.out",snap:{val:1},onUpdate})`, triggered once at `top 88%`. Tabular-nums mono.

### 3.7 Marquee  [OBS onething]
CSS only: `.marquee-track{display:flex;width:max-content;animation:marquee 40s linear infinite}` with duplicated content, `translateX(0→-50%)`. Separator `▪` in accent. Pause on hover; stop on reduced-motion. Use for tech stack / capability strip.

### 3.8 Ambient
`drift` keyframes 14 s ease-in-out infinite `translate3d(0,0,0)→(6px,-8px,0)→0` on dot-matrix patches [OBS]. Status dot `ping` 1s cubic-bezier(0,0,.2,1) infinite [OBS]. No parallax on images (neither reference uses it).

## 4. Hover / micro-interactions  [OBS timing, ADAPT shapes]

| Element | Rest | Hover | Active | Timing |
|---|---|---|---|---|
| Primary pill CTA | graphite bg, 2px border, `5px 5px 0 rgba(ink,.22)` | `translate(-2px,-2px)`, shadow `8px 8px 0`, arrow `translateX(3px)` | `translate(3px,3px)`, shadow `2px 2px 0` | `.15s cubic-bezier(.4,0,.2,1)` |
| Ghost link | text + arrow | underline draws `scaleX 0→1` from left, arrow nudges 3px | – | .25s outExpo |
| Nav link | transparent pill | bg `accent` @ 12 %, text stays ink | – | .15s |
| Card | 2px border, `hard` shadow | lift `translate(-3px,-3px)` + shadow 6→9px; image inside `scale 1→1.03` (.6s outExpo, overflow hidden) | – | .2s |
| Service row/tab | 2px border | bg → ink, text → bg, number → accent | – | .2s |
| Input | 2px border | – | focus: accent 2px outline offset 2 | .15s |
Cursor: **native cursor; no custom cursor** (none observed on either reference; custom cursors hurt the engineering/precision tone). Optional: on project cards show a mono `VIEW ↗` label chip following nothing — static corner chip, not a follower.

## 5. Responsive motion rules
- Mobile (<768): batchMax 3, no pin, no stacking, no Lenis, y offset 20 not 28, hero timeline same but total ≤ 1.3 s.
- Use `ScrollTrigger.refresh()` after fonts + images load (`document.fonts.ready`).
- `will-change` only during tween (`clearProps:"willChange"`).
- Never animate `top/left/width/height`; never `backdrop-filter` transitions.

## 6. Performance budget
LCP < 2.2 s, CLS 0 (reserve image aspect-ratio; hero initial-hidden via CSS not JS), TBT < 200 ms. GSAP + ScrollTrigger ≈ 45 kB gz — acceptable; load Lenis dynamically on desktop only.

---
# v2 — Implemented motion layer (current, supersedes sections 3.4–3.5 and the Lenis/pin ideas above)

Scroll is **native**. No Lenis, no wheel handlers, no CSS smooth-scroll. Anchor links are smoothed with `window.scrollTo({behavior:"smooth"})` in `MotionProvider`. All triggers are created inside `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`; reduced motion = final state.

| # | Interaction | Where | Values |
|---|---|---|---|
| 1 | **Cinematic hero**: wordmark letters rise from masks | `Hero`, `Chars` | `.ch` `yPercent 118→0`, `rotate 7→0` (origin 0% 100%), `duration 1.15`, `ease expo.out`, `stagger .06`; kicker `.5`, sub `.7` at 0.85, lead, stats `stagger .07`, CTAs `.08`, visual `1.1 expo.out` at 0.5 |
| 2 | **Heading reveals**: words rise out of masks | `SplitH` (`.sw > .sw-in`) | `yPercent 115→0`, `.95`, `expo.out`, `stagger .05`, `start "top 88%"`, `end "max"`, once |
| 3 | **Card/row reveals** | `.reveal` | `ScrollTrigger.batch`, `y 28→0`, scale `.98→1`, `.72`, `power3.out`, `stagger .08`, `interval .08`, `batchMax 5/3` |
| 4 | **Image masking** | `[data-mask]` on `.screen` | `clip-path inset(0 100% 0 0 round 18px) → inset(0 round 18px)`, `1.1s expo.out`, `start "top 86%"` |
| 5 | **Parallax** | `[data-parallax="5"]` wrapper (`-inset-y-[8%]`) | `yPercent -5→5`, `scrub: true`, trigger = parent. Hero frames: `[data-depth]` pointer parallax via `quickTo`, `.9s power3.out`, ±12–22 px, desktop fine-pointer only |
| 6 | **Animated tech stack** | `StackMarquee` | `xPercent -50` loop `40s` linear; scroll velocity boosts `timeScale` (`1 + min(|v|/320, 4)`) in scroll direction, relaxes in `1.6s`; hover slows to `.2`; icons lift `-6px`, scale `1.1`, turn accent; items stagger in `y 28→0, .05` |
| 7 | **AI voice waveform** | `VoiceWave` (dark device) | 56 bars, `gsap.ticker` writes `scaleY` per frame; idle sine `.16±.1`; pointer bump `exp(-(x-px)²/.012)·.75`; "Play sample" env→1 and steps a 3-line transcript every 2.4s. No audio/mic. Labelled *Illustrative*. Static pattern in reduced motion |
| 8 | **Light↔dark transition** | `DarkPanel` (Process) | enter: top radius `80→0`, `scale .94→1`, scrub `top 92% → top 18%`; exit: bottom radius `0→80`, `scale 1→.95` (`immediateRender:false`), scrub `bottom 78% → bottom 8%`. Page paper + dot grid stay visible beside the panel |
| 9 | **Oversized footer wordmark** | `FooterWordmark` | own full-width row, `font-size clamp(44px,13.4vw,196px)`, outlined; letters `yPercent 108→0`, `1.3s expo.out`, `stagger .07`, once at `top 94%`; hover turns a letter accent |

**Rejected by the owner (do not reintroduce):** sticky service storytelling, pinned horizontal project showcase. Keep Services (4-card grid, `.reveal` batch) and Portfolio (3-card grid + "See all work") exactly as GreedUp structures them.

**Hard-won implementation notes**
- Never mix a CSS `transform` start state with GSAP `yPercent`; hide with `opacity:0` in CSS (`html.motion …`) and use `gsap.fromTo(…, {autoAlpha:1, yPercent:…})`.
- `html{scroll-behavior:smooth}` makes ScrollTrigger refresh drift the page; keep it `auto`.
- Per-section components register their own triggers; `MotionProvider` kills everything on route change (`pathname` dep).
- Use `end:"max"` + `once:true` for reveals so elements already above the viewport on a mid-page load still appear.
