/**
 * ============================================================================
 *  ADENIKE'S DIGITAL LOVE GIFT — MASTER CONFIGURATION
 * ============================================================================
 *  Edit anything in this file to personalize the experience.
 *  All names, dates, love-note paragraphs, Easter eggs, colors, and timings
 *  live right here.
 * ============================================================================
 */

export const GIFT_CONFIG = {
  // --------------------------------------------------------------------------
  // 1. NAMES & LOCATIONS
  // --------------------------------------------------------------------------
  recipient: {
    firstName: "Michelle",
    petName: "Adenike",
    waxSealInitial: "M", // Single letter shown on the rose-gold wax seal
    city: "Brisbane",
  },
  sender: {
    name: "Tommy",
    city: "Lagos",
  },

  // --------------------------------------------------------------------------
  // 2. RELATIONSHIP DATE (drives the subtle "Together for X days" counter)
  //    Use ISO format YYYY-MM-DD.
  // --------------------------------------------------------------------------
  relationshipStartDate: "2026-12-09", // <-- EDIT THIS to your real anniversary/start date

  // --------------------------------------------------------------------------
  // 3. INTRO & SEED PROMPTS (Phase 1)
  // --------------------------------------------------------------------------
  intro: {
    greeting: "Hi Adenike… I made something for you.",
    seedPrompt: "Tap to make it bloom.",
    subPrompt: "From Lagos to Brisbane, under the same night sky",
  },

  // --------------------------------------------------------------------------
  // 4. LOVE NOTE PARAGRAPHS (Phase 4)
  //    Each string in this array is typed out as its own paragraph.
  //    Look for the [ADD MEMORY / INSIDE JOKE] markers to drop in your own
  //    personal stories!
  // --------------------------------------------------------------------------
  loveNote: {
    salutation: "My dearest Adenike,",
    paragraphs: [
      "I wanted to give you something that wouldn't wilt, even across oceans and time zones. Out of everyone in the world, you are my favorite person—the voice I look forward to hearing most, and the thought that makes every ordinary day feel softer.",
      "Every single rose and tulip here is pink, because I know it's your favorite color, and because nothing less than your favorite things will ever feel like enough for you.",
      "Right now I'm writing this from Lagos while you're in Brisbane, and some days the distance between our cities feels far too wide. Even so, every night I look up at the sky knowing we share the same stars, and I'm counting down every single day until we're finally in the same place.",
      "Until I can hand you real pink flowers and pull you into the longest hug, keep this little garden in your pocket. I love you, Michelle—more than distance, more than time, more than words can carry.",
    ],
    closingLine: "Forever yours, Tommy 💗",
    skipButtonLabel: "Skip typing",
  },

  // --------------------------------------------------------------------------
  // 5. EASTER EGG (Phase 6)
  //    Revealed when she taps a rose several times.
  // --------------------------------------------------------------------------
  easterEgg: {
    tapsRequired: 5,
    message: "Every petal is a reason I love you, Adenike 🌹",
  },

  // --------------------------------------------------------------------------
  // 6. FINALE & CONTROLS
  // --------------------------------------------------------------------------
  finale: {
    replayLabel: "Replay",
  },

  // --------------------------------------------------------------------------
  // 7. COLOR PALETTE
  // --------------------------------------------------------------------------
  colors: {
    skyTop: "#08091a", // Deep indigo
    skyMid: "#170e2e", // Midnight purple
    skyBottom: "#2a1228", // Hint of dark rose near horizon
    roseBlush: "#ffd1dc",
    roseMid: "#f47296",
    roseDeep: "#b82954",
    tulipPale: "#ffe0ea",
    tulipDeep: "#d94678",
    stemGreen: "#2d5a43",
    stemHighlight: "#4a8c67",
    waxSealGold: "#d49b7e",
    waxSealHighlight: "#f3c7ae",
    paperBg: "rgba(255, 248, 250, 0.92)",
    paperText: "#2c1622",
    accentGlow: "#ff9ebb",
  },

  // --------------------------------------------------------------------------
  // 8. TIMING & PERFORMANCE CAPS
  // --------------------------------------------------------------------------
  timing: {
    introTypeSpeedMs: 55,
    introPauseBeforeSeedMs: 700,
    typewriterBaseMs: 34,
    typewriterPunctuationMs: 260,
  },
} as const;
