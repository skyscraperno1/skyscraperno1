# Landing Page Global Layers

This landing page separates real section content from global visual layers. Future
agents should preserve this boundary.

This document is for architectural rules and shared constraints. Do not use it as a
running changelog for one-off animation tuning. Detailed implementation plans for a
specific transition should live in a focused document, while this file should explain
the cross-layer rules that future work must respect.

## Section Content

`src/features/home/sections/IntroSection/IntroSection.jsx` owns only the real content of
the first section:

- The large title text and title switching animation.
- The right-side copy.
- The `Scroll` and `Discover` controls.
- The intro pin and title timing.

These are semantic section contents and can stay in `IntroSection`.

IntroSection also owns its content exit animation: after the pinned intro has ended and
the final title content starts naturally moving upward, the section-owned title, copy,
`Scroll`, and `Discover` controls scrub into a blur state through the
`intro-content-exit-blur` trigger. This is section content behavior, not a global layer
effect. The trigger must derive its start from the global `intro-title-pin` end, then
add the distance needed for the real title DOM to naturally reach the middle of the
viewport. Do not use a plain `center center` trigger by itself, because that can fire
while the intro is still pinned and before the final title has appeared.

## Global Image Layer

`src/features/home/layers/LandingImageGroup/LandingImageGroup.jsx` owns the current
landing image group and its image mask:

- `Group.png`
- `Group1.png`
- `Burger.png` for the Work section visual.
- `landing-image-mask`, the global blur/mask layer that originally lived inside
  `IntroSection`.
- The IntroSection image group is drawn into a canvas through
  `src/features/home/layers/LandingImageGroup/useIntroImageGroupCanvas.js`. Keep this
  hook as the extension point for future image-group scroll animation.

This is a page-level visual layer, not IntroSection content. It is expected to change
with sections over time and may later receive independent scroll transitions.

Current section visual mapping:

- Intro section: draw `Group.png` plus `Group1.png`.
- Work section: draw `Burger.png` as a single canvas image layer.
- The section visual switch must stay inside `LandingImageGroup`, using the global
  `landingScrollTriggers` registry. Section components should not render their own
  background image DOM for these global visuals.
- Visual changes between section image sets must transition inside `LandingImageGroup`
  instead of hard-replacing the bitmap. The transition should preserve the visual
  language of the landing page; do not replace established shader/canvas transitions
  with plain opacity fades unless the design direction explicitly changes.
- Image-layer timing must come from the shared landing timing utilities, not from
  isolated viewport guesses inside a section or layer.
- Image-layer transitions that prepare the next section must finish before dependent
  circle or foreground layer motions begin. The image layer is the bottom visual layer,
  so it should resolve first when the sequence depends on it.

DOM requirement:

- It is rendered through a portal.
- Its portal container is inserted at the beginning of `document.body`.
- It should stay below the circle and below all section text.
- Its mask is rendered inside the `landing-image-group` portal, not as a separate body
  child. The DOM owner stays `landing-image-group`, and the mask element keeps the
  `landing-image-mask` id for inspection and animation targeting.
- The mask must be a local `absolute inset-0` layer inside `landing-image-group`. It must
  not be `fixed`, fullscreen, or viewport-sized, because the image group is the bottom
  visual layer and cannot cover section text or the circle.
- The visible mask fill and blur belong on the animated `landing-image-mask` element so
  `autoAlpha: 0` removes the whole mask instead of leaving a translucent layer behind.
- Layer z-index values must always remain lower than real section content. The mask can
  blur and fade the image group, but it must never cover or blur IntroSection text,
  section copy, `Scroll`, `Discover`, circle, or future section-owned content.
- The React root/main and section surfaces above `landing-image-group` must not carry an
  opaque page-sized background. Keep the page color on `body`, and keep root/main plus
  IntroSection backgrounds transparent so the bottom canvas can remain visible through
  the content layer.

Current landing stack:

- Image group layer: z-index 5.
- Image group canvas: local z-index 0 inside `landing-image-group`.
- Image mask: local z-index 2 inside `landing-image-group`.
- Circle layer: z-index 10.
- Root/main content stack: z-index 20 with transparent background.
- Section content starts above the layer stack. IntroSection text/copy currently uses
  z-index 30 and the `Scroll` control uses z-index 40.
- NavBar/menu chrome remains above section content.

Positioning requirement:

- The layer is fixed in the viewport.
- `landing-image-group` is a bottom visual DOM layer sized to the viewport
  (`100vw x 100vh`). Do not size this DOM node to the image artwork itself.
- The image artwork coordinates are calculated from the intro visual anchor placeholder
  and then drawn inside the full-viewport canvas. This preserves the original
  IntroSection visual position even though the canvas DOM is full-screen and outside the
  section.
- The canvas must preserve the previous image placement: a 4% content padding, the base
  image using contain sizing, and the overlay image using the previous scale and offset
  (`scale(1.1835)`, `translateX(2%)`, `translateY(-2.5%)`).
- The canvas DOM should be full viewport. Scaled or translated artwork must not be
  clipped by a small image-sized canvas. Drawing coordinates must still be calculated
  from the original image frame so the image position does not shift.
- The fixed coordinates must be calculated from the anchor's document coordinates, not
  only from its current viewport rectangle. This keeps the layer in the same viewport
  position even when `ScrollTrigger.refresh()` runs while the page is already scrolled.
- The canvas hook setup key must change when the body portal changes from pending to
  mounted, as well as when the active visual changes. On the first React render the
  portal canvas does not exist yet; if the hook only keys on the visual id, the initial
  Intro canvas can skip initialization and remain at the browser default `300x150` until
  a later scroll-driven visual switch forces a redraw.
- The mask uses the same scrub timing the old IntroSection overlay used:
  - Initial state: `blur(22px) saturate(0.9) brightness(1.04)` with visible alpha.
  - Scroll fade-out begins immediately at the top of IntroSection.
  - Fade-out should complete in the early part of IntroSection, well before the title
    switch and before later section transitions.
  - It shares the intro section scroll span, but most of that span is only hold time
    after the mask has already disappeared.
  - The mask must use immediate scrub (`scrub: true`), not a numeric scrub delay,
    because the circle reveal is keyed to the mask completion distance and must not
    begin while a smoothed mask fade is still visually catching up.

## Animation Ordering Principles

Animation order is a first-class contract on this landing page. The visual layers are
separate DOM trees, but the user experiences them as one choreographed sequence.

General rules:

- Do not let a later global layer motion start while an earlier dependent layer
  transition is still visually in progress.
- When a sequence crosses layers, define the order in shared timing utilities and have
  each layer read that timing. Do not duplicate offsets in each component.
- Avoid making one layer's trigger depend on reading another layer trigger's live
  `.start` or `.end` during refresh. Shared timing functions are more stable than
  cross-trigger lookups because ScrollTrigger refresh order can change.
- Keep semantic section-content exits separate from global visual-layer transitions.
  For example, a content blur trigger can happen later than image/circle choreography;
  do not reuse it as a convenient timing source unless the choreography actually depends
  on content exit.
- Preserve axis intent. If a motion is defined as x-axis movement, do not animate y in
  the same tween or allow refresh calculations to introduce y drift.
- If a pin duration is extended to create animation room, keep important narrative
  moments anchored intentionally. Extending a pin should not accidentally delay title
  changes or other already-approved beats.
- Before changing timing, inspect the page visually at several scroll positions, not
  only trigger ids or dataset flags. A state flag can say a transition is complete while
  the visual still reads as in progress.

## Global Circle Layer

`src/features/home/layers/LandingCircle/LandingCircle.jsx` owns the landing circle:

- The dashed SVG circle.
- Base clockwise rotation.
- Intro reveal timing:
  - The circle starts hidden at opacity 0 and half scale.
  - It may reveal only after the Intro image mask has fully faded away.
  - Reveal animates opacity 0 to 1 and scale 0.5 to 1.
  - Reveal scale/opacity and self-rotation must be applied to different DOM nodes. The
    reveal wrapper owns opacity/scale, and the inner SVG owns rotation, so the transform
    handoff cannot flicker.
  - Base rotation and scroll-velocity rotation are gated until the reveal animation has
    completed.
  - The base rotation ticker itself should be registered only after reveal completion,
    and removed again when scrolling back before the reveal point.
  - After reveal completion, base rotation speed must ramp from 0 to the normal
    clockwise speed. Do not start the ticker with an already-warmed speed value, because
    that makes the circle appear to jump after the scale reveal finishes.
  - Scroll-driven speed changes must also be gated while the reveal timeline is active.
    The reveal animation cannot be interrupted or modified by wheel/scroll input.
  - After reveal completion, keep a short input buffer before allowing scroll velocity
    effects to affect the circle. The base rotation may ramp immediately, but residual
    wheel inertia must not create a visible jump or a second perceived start.
- Scroll direction actions:
  - Scrolling down accelerates clockwise.
  - Scrolling up applies counter-clockwise motion.
  - Do not apply scroll-triggered scale pulses to the circle. The only circle scale
    animation should be the intro reveal from half size to full size.
- Later circle movement must wait for any prerequisite image-layer transition to finish
  visually. The circle is above the image layer, so premature circle movement is more
  noticeable than a late one.
- Circle position motions must keep their intended axis isolated. If the requested
  motion is horizontal, animate only x and explicitly avoid y movement.

This is a page-level visual layer, not IntroSection content. It will later handle more
global effects such as appearing, disappearing, scaling, and section-aware behavior.

DOM requirement:

- It is rendered through a portal.
- Its portal container is appended to the end of `document.body`.
- It should stay above the image layer and below all section text.

Positioning requirement:

- The layer is fixed in the viewport.
- Its current coordinates are calculated from the same intro visual anchor placeholder
  used by the image layer so the circle and image group stay aligned.
- Like the image layer, the circle uses anchor document coordinates so refreshes during
  scroll do not make it drift with the page.

## Anchor Placeholder

`IntroSection` keeps an empty visual placeholder only as a positioning anchor and layout
preserver:

```jsx
<div
  ref={visualAnchorRef}
  className="relative z-10 order-first h-full min-h-0 lg:order-none lg:h-[100svh]"
  aria-hidden="true"
/>
```

Do not treat this placeholder as the owner of the image or circle. It exists so global
layers can reproduce the old visual position while living outside the section DOM.

## Shared Layer Utilities

- `src/features/home/layers/useBodyLayerPortal.js` creates the body-level portal
  containers.
- `src/features/home/layers/useAnchoredVisualLayerStyle.js` calculates fixed viewport
  coordinates from the intro visual anchor.
- `src/features/home/scroll/landingScrollTriggers.js` is the global ScrollTrigger
  access point for landing-page sections and layers.
- `src/features/home/introVisualTiming.js` owns shared Intro visual timing constants.
  The image mask fade and circle reveal must both use this file so the circle reveal
  starts exactly when the image mask has fully disappeared.
- `src/features/home/introSectionTiming.js` owns shared Intro sequence timing constants.
  Use it for cross-layer sequence order during the pinned Intro narrative.
- `src/features/home/workSectionTiming.js` owns shared Work section timing constants.
  Use it when a Work section pin must stay synchronized with a global visual-layer
  reveal.

Use these utilities for future global visual layers that need body-level DOM plus
section-aware positioning.

## Global ScrollTrigger Rule

Do not create section or layer ScrollTriggers directly with `ScrollTrigger.create()` in
landing-page feature code. Use `landingScrollTriggers.create(sectionId, vars)` or
`landingScrollTriggers.config(sectionId, vars)` so every trigger is registered under the
section that owns the scroll range.

The NavBar progress line must use this same global object. Its current trigger is
registered as `home-scroll-progress` through `landingScrollTriggers.config('global', ...)`
inside `src/features/home/hooks/useHomeScrollTriggers.js`. Future section and layer
triggers should continue to share this object so NavBar progress, active-section state,
and visual-layer ScrollTriggers are based on one ScrollTrigger instance/registry.

Do not hard-code separate scroll offsets for dependent layer events. For example,
`landing-circle-intro-reveal` must derive its start from the same mask timing used by
`landing-image-mask-intro`, not from an independent viewport multiplier. For multi-step
sequences, define the relative order in a shared timing module and let every layer read
from that module.

Current ids registered for the intro section include:

- `intro-title-switch`
- `intro-title-pin`
- `intro-content-exit-blur`
- `landing-image-mask-intro`
- `landing-circle-intro-reveal`
- `landing-circle-intro-speed`

Current global ids include:

- `home-scroll-progress`

This gives future agents one global registry to inspect when they need to understand
which triggers belong to which section.
