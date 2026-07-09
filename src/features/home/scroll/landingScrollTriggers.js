import { ScrollTrigger } from '@/lib/gsap'

const triggerRegistry = new Map()

function record(sectionId, id) {
  if (!sectionId || !id) {
    return
  }

  const sectionTriggerIds = triggerRegistry.get(sectionId) ?? new Set()
  sectionTriggerIds.add(id)
  triggerRegistry.set(sectionId, sectionTriggerIds)
}

export const landingScrollTriggers = {
  addEventListener(...args) {
    return ScrollTrigger.addEventListener(...args)
  },
  config(sectionId, vars) {
    record(sectionId, vars.id)
    return vars
  },
  create(sectionId, vars) {
    record(sectionId, vars.id)
    return ScrollTrigger.create(vars)
  },
  getById(id) {
    return ScrollTrigger.getById(id)
  },
  getSectionTriggerIds(sectionId) {
    return Array.from(triggerRegistry.get(sectionId) ?? [])
  },
  maxScroll(scroller) {
    return ScrollTrigger.maxScroll(scroller)
  },
  refresh(...args) {
    return ScrollTrigger.refresh(...args)
  },
  removeEventListener(...args) {
    return ScrollTrigger.removeEventListener(...args)
  },
  update(...args) {
    return ScrollTrigger.update(...args)
  },
}
