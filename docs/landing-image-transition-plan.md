# Landing Image Transition Plan

## Goal

The Intro-to-Work background image change must not be a hard switch. It should behave
like a WebGL/canvas image transition:

- `Group.png` plus `Group1.png` are the Intro visual.
- `Burger.png` is the Work visual.
- The transition should look like a displacement/distortion image transition, not a
  plain opacity fade.

## Correct Trigger Timing

The image transition runs inside the extended Intro pin, after the second title
(`Build the Future / with AI.`) has appeared.

Do not use the Work menu activation timing for the actual image transition. The menu
activation timing is useful for knowing when Work becomes the active section, but it is
too late for this visual transition.

The Intro pin can be extended to create room for this sequence, but the second-title
switch timing should stay anchored to the original title-switch reference timing so the
title does not drift later whenever the pin is lengthened.

Do not use `intro-content-exit-blur` for this image transition. Intro content blur is a
later section-content exit effect after the pin ends and the content begins moving
upward.

The Intro-to-Work visual handoff is a three-step sequence:

1. Group/Group1 disappear during the Intro pin.
2. The Intro pin ends when Group/Group1 have disappeared. After the page resumes normal
   scrolling, the canvas stays empty while the Circle performs its x-axis motion.
3. Burger appears later during the WorkIndex pin.

Implementation rule:

- `landing-image-group-intro-to-work-distortion.start` must use
  `getIntroImageTransitionStart(getIntroTitleSwitchStart(...), viewportHeight)`.
- `landing-image-group-intro-to-work-distortion.end` must use
  `getIntroImageTransitionEnd(getIntroTitleSwitchStart(...), viewportHeight)`.
- `landing-circle-intro-exit-motion.start` must use
  `getIntroCircleExitMotionStart(getIntroTitleSwitchStart(...), viewportHeight)`, which is
  after the image transition end plus a small explicit buffer.
- Do not make the circle trigger depend on reading the image trigger's `.end` through
  `ScrollTrigger.getById(...)`; refresh order can make the sequence visually unstable.
- The transition progress must be scrubbed by that global ScrollTrigger range.

## Rendering Approach

Use one full-viewport canvas owned by `LandingImageGroup`.

The current implementation uses native WebGL on that canvas. It first draws both image
sets through offscreen 2D buffers:

- Previous/Intro buffer: `Group.png` and `Group1.png`.
- Next/Work buffer: `Burger.png`.

During transition progress:

1. Render Intro and Work image sets into offscreen buffers using the same anchored frame.
2. Keep both image sets fully rendered into their buffers; do not pre-fade Intro in the
   2D canvas step.
3. Keep the Work/Burger image set centered in the viewport.
4. Upload both buffers as WebGL textures.
5. A fragment shader uses separate progress values for Intro disappearance and Work
   reveal, with a noise field, subtle UV displacement, and scrubbed progress values.
6. The result should feel like a shader displacement transition. Do not replace it with
   a plain opacity fade.

## Circle Coordination

The Intro-to-Work visual handoff is coordinated with the global circle layer:

- `landing-circle-intro-exit-motion` must start after
  `landing-image-group-intro-to-work-distortion` has ended, not at
  `intro-content-exit-blur`.
- It moves the circle to the right until the circle's right edge touches the viewport's
  right edge.
- During its own global trigger range, the circle then moves back to the viewport
  center.
- Group/Group1 must complete their shader transition before circle x-axis motion starts.
- Burger's canvas draw frame is centered in the viewport, not in the old Intro visual
  anchor frame.
- Burger must not appear immediately after Group/Group1 disappear. The canvas should be
  empty while the circle moves horizontally during normal page scroll after the Intro pin
  has ended. Burger reveal belongs to the Work section pin, and that pin distance is the
  Burger reveal duration. `WorkSection` and `LandingImageGroup` must both read the Work
  reveal distance from `src/features/home/workSectionTiming.js`.

If this renderer is replaced later, it must keep the same timing contract above.

## Do Not

- Do not hard-replace the canvas bitmap.
- Do not trigger the transition from guessed positions such as `top center`.
- Do not trigger this image transition from the Work menu activation point.
- Do not break Intro first-load rendering. The canvas hook must initialize after the
  body portal is mounted, even when the visual id is still `intro`.
