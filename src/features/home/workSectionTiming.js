export const workImageRevealPinMultiplier = 0.9

export function getWorkImageRevealDistance(viewportHeight) {
  return Math.round(viewportHeight * workImageRevealPinMultiplier)
}
