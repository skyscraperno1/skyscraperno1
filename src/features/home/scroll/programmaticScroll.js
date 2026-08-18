// Tracks whether the page is currently scrolling as a result of a programmatic
// action (a button click or a native `#hash` anchor navigation) rather than a
// direct user gesture (wheel / touch / keyboard).
//
// The landing circle's rotation speed couples to the user's *physical* scroll
// input. A programmatic `scrollTo({ behavior: 'smooth' })` — or an anchor jump
// made smooth by the global `html { scroll-behavior: smooth }` rule — produces
// the same `scroll` events with large deltas but no `wheel` events, which made
// the circle spin out of control. Consumers check `isProgrammaticScrollActive`
// to suppress that coupling while such a scroll is in flight.

let suppress = false
let idleTimer = null

const IDLE_MS = 160
const SAFETY_MS = 2000

function clearSuppression() {
  suppress = false
  window.removeEventListener('scroll', handleScrollWhileSuppressed)

  if (idleTimer) {
    window.clearTimeout(idleTimer)
    idleTimer = null
  }
}

// Keep the flag set for as long as the page keeps scrolling; clear it once the
// scroll has been idle for a short grace period. This deliberately avoids the
// `scrollend` event, which fires spuriously for the micro-reflow that
// `ScrollTrigger.refresh()` triggers right before the smooth scroll begins.
function handleScrollWhileSuppressed() {
  if (idleTimer) {
    window.clearTimeout(idleTimer)
  }

  idleTimer = window.setTimeout(clearSuppression, IDLE_MS)
}

export function beginProgrammaticScroll() {
  suppress = true
  window.removeEventListener('scroll', handleScrollWhileSuppressed)
  window.addEventListener('scroll', handleScrollWhileSuppressed, { passive: true })

  if (idleTimer) {
    window.clearTimeout(idleTimer)
  }

  // Absolute fallback so the flag can never stick if scroll events stop firing.
  idleTimer = window.setTimeout(clearSuppression, SAFETY_MS)
}

export function isProgrammaticScrollActive() {
  return suppress
}

// Native anchor navigation (the fixed header nav, the "Hello" contact pill,
// and the back-to-top link) relies on the browser's CSS smooth scrolling and
// therefore fires no `wheel` events. Treat it the same as the JS buttons.
if (typeof window !== 'undefined') {
  window.addEventListener('click', (event) => {
    const target = event.target

    if (target instanceof Element && target.closest('a[href^="#"]')) {
      beginProgrammaticScroll()
    }
  })
}
