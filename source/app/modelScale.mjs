const MOBILE_BREAKPOINT = 768
const MAX_DIMENSION = 4096
const MAX_DENSITY = 2

const budgets = {
  mobile: { featured: 1920 * 1080, standard: 1280 * 720 },
  desktop: { featured: 3840 * 2160, standard: 2560 * 1440 },
}

/** Choose a uniform canvas scale while bounding pixel count and texture size. */
export function modelScale({ width, height, featured, viewportWidth, devicePixelRatio }) {
  const mobile = viewportWidth < MOBILE_BREAKPOINT
  const limits = mobile ? budgets.mobile : budgets.desktop
  const budget = featured ? limits.featured : limits.standard
  const minimum = featured && !mobile ? 2 : 1.25
  const target = Math.max(devicePixelRatio || 1, minimum)

  return Math.min(
    mobile ? (featured ? 1.5 : 1.25) : MAX_DENSITY,
    target,
    Math.sqrt(budget / Math.max(1, width * height)),
    MAX_DIMENSION / Math.max(1, width, height),
  )
}
