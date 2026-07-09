const introTitleSwitchReferencePinScrollMultiplier = 4.2
export const introBlurStartTime = 0.16
export const introBlurDuration = 0.74
export const introPostBlurTitleDelayMultiplier = 0.28
export const introBlurHoldDuration = 1.1
export const introTimelineDuration =
  introBlurStartTime + introBlurDuration + introBlurHoldDuration
export const introTitleSwitchScrollMultiplier =
  ((introBlurStartTime + introBlurDuration) / introTimelineDuration) *
    introTitleSwitchReferencePinScrollMultiplier +
  introPostBlurTitleDelayMultiplier
export const introContentExitBlurDurationMultiplier = 0.56

export const introImageTransitionTiming = {
  durationMultiplier: 0.9,
  startAfterTitleMultiplier: 0.52,
}

export const introPinScrollMultiplier =
  introTitleSwitchScrollMultiplier +
  introImageTransitionTiming.startAfterTitleMultiplier +
  introImageTransitionTiming.durationMultiplier

export const introCircleExitMotionTiming = {
  delayAfterImageMultiplier: 0,
  durationMultiplier: 0.7,
}

export function getIntroTitleSwitchStart(section, viewportHeight) {
  return (
    section.getBoundingClientRect().top +
    window.scrollY +
    Math.round(viewportHeight * introTitleSwitchScrollMultiplier)
  )
}

export function getIntroImageTransitionStart(titleSwitchStart, viewportHeight) {
  return titleSwitchStart + viewportHeight * introImageTransitionTiming.startAfterTitleMultiplier
}

export function getIntroImageTransitionEnd(titleSwitchStart, viewportHeight) {
  return (
    getIntroImageTransitionStart(titleSwitchStart, viewportHeight) +
    viewportHeight * introImageTransitionTiming.durationMultiplier
  )
}

export function getIntroCircleExitMotionStart(titleSwitchStart, viewportHeight) {
  return (
    getIntroImageTransitionEnd(titleSwitchStart, viewportHeight) +
    viewportHeight * introCircleExitMotionTiming.delayAfterImageMultiplier
  )
}

export function getIntroCircleExitMotionEnd(titleSwitchStart, viewportHeight) {
  return (
    getIntroCircleExitMotionStart(titleSwitchStart, viewportHeight) +
    viewportHeight * introCircleExitMotionTiming.durationMultiplier
  )
}
