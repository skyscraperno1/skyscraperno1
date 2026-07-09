export const introImageMaskTiming = {
  blurDuration: 0.32,
  blurHoldDuration: 1.1,
  blurStartTime: 0,
  pinScrollMultiplier: 2.9,
}

export function getIntroImageMaskFadeCompleteDistance(viewportHeight) {
  const timelineDuration =
    introImageMaskTiming.blurStartTime +
    introImageMaskTiming.blurDuration +
    introImageMaskTiming.blurHoldDuration
  const fadeCompleteProgress =
    (introImageMaskTiming.blurStartTime + introImageMaskTiming.blurDuration) /
    timelineDuration

  return viewportHeight * introImageMaskTiming.pinScrollMultiplier * fadeCompleteProgress
}
