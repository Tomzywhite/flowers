/**
 * Safe haptic feedback helper for mobile browsers that support navigator.vibrate.
 */
export function triggerHaptic(pattern: number | number[]): void {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked by browser policy
    }
  }
}
