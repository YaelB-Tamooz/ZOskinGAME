// 5 STEP SYSTEM · app settings.
// Edit these values without touching the code. All timings are proposals to validate in playtests.
window.ZO_CONFIG = {
  market: "EU",                 // which market disclaimer set to use (see content.js)
  gameSeconds: 20,              // length of every mini-game
  countdownSeconds: 3,          // "3, 2, 1, GO!" before each game
  timesUpMs: 1000,              // "Time's up!" stamp
  stepRevealSeconds: 8,         // step reveal auto-advance (copy review 2026-11-29: 8 s, tap to go on earlier)
  nextStepMs: 1100,             // transition to the next step
  idleSeconds: 30,              // no touch on registration or instruction screens (never during a game)
  idleCountdownSeconds: 10,     // "Still there?" countdown (copy review 2026-11-29: 10 s)
  resultsSeconds: 10,           // results and leaderboard, then back to the screensaver (Thank you removed 2026-11-29)
  thankYouSeconds: 8,           // Thank you, then back to the screensaver
  attractFrameSeconds: 4.5,     // every screensaver frame 4.5 s (Yael, 2026-12-09: slower text, longer frames; was 3 s)
  attractTextSpeed: 0.667,      // playback rate of all screensaver text animations: 0.667 = 1.5x slower (Yael, 2026-12-09)
  attractZoomInFrames: ["a", "r"], // frames whose key word starts giant and shrinks into place, then the lead words pop in (Yael, 2026-12-09)
  attractZoomFrames: [],        // frames whose key word zooms out through the screen at the end (tried on frame 1, 2026-12-09; not used)
  attractPullOutFrames: [],     // frames that start close on the key word and pull back to the whole sentence (tried on frame 2, 2026-12-09; replaced by the slide-in)
  attractFrameSecondsById: { d: 7.6 }, // frame "ZO PROTOCOL" is longer to show the 5 game previews one by one (Yael, 2026-12-09)
  attractPreviewStart: 2.4,     // seconds into that frame when the first game preview appears (after the headline is built)
  attractPreviewStepSeconds: 1, // each game preview stays this long before the next one slides in
  attractTimerFrameSeconds: 4.5, // "Race against the clock" frame, same 4.5 s: the timer empties from 12 s, then the Time's up stamp (Yael, 2026-12-09)
  attractTimerStart: 12,        // the screensaver timer starts at 12 s (Yael, 2026-12-09)
  attractTimerDemoSeconds: 2,   // and empties smoothly to 0 in this time, as a fast demo
  attractStepperSeconds: 1.2,   // screensaver 1-5 circles: one step every 1.2 s, own loop, not tied to the frames (Yael, 2026-12-09; was 0.7 s, restarting with each frame)
  testMenu: false,               // TESTING ONLY: "Test a game" buttons 1 to 5 on the screensaver. Set to false for the event.       // 5 frames = 20 s loop
  leaderboardReset: "daily",    // "daily" or "congress" (open question with the client)
  keepPartialScore: false,      // abandoned sessions: discard the partial score (open question)
  usernameMin: 2,
  usernameMax: 30,             // full name (copy review 2026-11-29)
  adminPin: "2027",             // hidden admin: tap the top-left corner 5 times, then this PIN
  scoring: {
    placeholderHit: 10,         // skeleton only: tapping a blue target
    placeholderMiss: -5         // skeleton only: tapping a grey target
  }
};
