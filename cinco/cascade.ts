// Frame offsets for the opening pass, measured in the supplied 29.97 fps recording.
const arrivals = [0, 4, 8, 11, 14, 16, 18, 20, 22, 25, 29, 32, 34, 38, 41, 44, 47, 50, 53, 56, 59]
export const windowCount = arrivals.length
export const stackComplete = arrivals[windowCount-1]

// Each new title bar steps five times down and five times up. The first is clipped.
export function windowTop(i: number) {
  return i === 0 ? -10 : 1.2 + (5 - Math.abs((i - 1) % 10 - 5)) * 5.75
}

// Once the first pass has filled the desktop, sweep the same windows back to
// the front in reverse order. The stack stays bounded even if left running.
export function leadingWindow(frame: number) {
  const end = windowCount - 1
  const elapsed = frame - stackComplete
  if (elapsed < 0) return Math.max(0, arrivals.findIndex(at => at > frame) - 1)
  const period = 3 * end + 9
  const steps = Math.max(0, Math.floor(((elapsed % period) - 6) / 3))
  return Math.floor(elapsed / period) % 2 ? steps : end - steps
}
