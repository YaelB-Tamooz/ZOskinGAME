// 5 STEP SYSTEM · app settings.
// Edit these values without touching the code. All timings are proposals to validate in playtests.
window.ZO_CONFIG = {
  market: "EU",                 // which market disclaimer set to use (see content.js)
  gameSeconds: 20,              // length of every mini-game
  gameSecondsById: { gsr: 15, strength: 24, correct: 20, optimize: 15 }, // game 1 lasts 15 s (Yael, 2026-12-09); game 2 24 s for its two rounds (v2.163, 2026-12-22); game 3 20 s (was 25) and game 4 15 s (was 20) (Yael, 2026-12-10); game 5 keeps gameSeconds
  countdownSeconds: 3,          // "3, 2, 1, GO!" before each game
  timesUpMs: 1000,              // "Time's up!" stamp
  stepRevealSeconds: 15,        // step summary auto-advance; tap NEXT STEP to go on earlier (Yael, 2026-12-09: longer to review; was 8 s)
  nextStepMs: 1100,             // transition to the next step
  idleSeconds: 30,              // no touch on registration or instruction screens (never during a game)
  idleCountdownSeconds: 10,     // "Still there?" countdown (copy review 2026-11-29: 10 s)
  resultsSeconds: 30,           // results and leaderboard, then back to the screensaver (Thank you removed 2026-11-29; 12 s then 17 s, Yael 2026-12-10; 30 s, client comment 2026-12-14: "shows too briefly")
  thankYouSeconds: 8,           // Thank you, then back to the screensaver
  attractFrameSeconds: 4.5,     // every screensaver frame 4.5 s (Yael, 2026-12-09: slower text, longer frames; was 3 s)
  attractTextSpeed: 0.667,      // playback rate of all screensaver text animations: 0.667 = 1.5x slower (Yael, 2026-12-09)
  attractZoomInFrames: ["a", "r"], // frames whose key word starts giant and shrinks into place, then the lead words pop in (Yael, 2026-12-09)
  attractZoomFrames: [],        // frames whose key word zooms out through the screen at the end (tried on frame 1, 2026-12-09; not used)
  attractPullOutFrames: [],     // frames that start close on the key word and pull back to the whole sentence (tried on frame 2, 2026-12-09; replaced by the slide-in)
  attractClipSetSeconds: 1.66, // 1.66 s per pair so both pairs get the same time in the 4 s frame (Yael, 2026-12-14; was 2.15, before that 2.5) // frame 2: clips of games 1 + 5, then 2 + 3, each set 2.5 s (Yael, 2026-12-09)
  attractFrameSecondsById: { a: 2.1, d: 4, r: 3, b: 4 }, // b: frame 5 is 4 s (Yael, 2026-12-14; was 7.5 s); // r: frame 4 is 3 s (Yael, 2026-12-14; was 4.5 s); // a: frame 1 is 2.1 s: built at about 1.35 s, then 0.7 s on screen (Yael, 2026-12-14; was 2.4 s with 1 s). d: frame 2 is 4 s (Yael, 2026-12-14; was 5 s, before that 7.6 s) // a: frame 1 is 2.4 s: fully built at about 1.35 s, then 1 s on screen (Yael, 2026-12-14; was 3 s, before that 4.5 s) // d: frame 2 is 5 s (Yael, 2026-12-14; was 7.6 s) // a: frame 1 is 3 s (Yael, 2026-12-14; was 4.5 s) // b: the prize box opens (Yael, 2026-12-09) // frame "ZO PROTOCOL" is longer so the game 1 and game 5 clips can play (Yael, 2026-12-09)
  attractTimerFrameSeconds: 3, // frame 3 is 3 s (Yael, 2026-12-14; was 4.6 s) // +1 s so the slower countdown still ends on the stamp (Yael, 2026-12-10; was 3.6 s). "Race against the clock" frame, shorter (Yael, 2026-12-09: felt slow; was 4.5 s): the timer empties from 12 s, then the Time's up stamp
  attractTimerStart: 5, // from 5 (Yael, 2026-12-14; was 12)        // the screensaver timer starts at 12 s (Yael, 2026-12-09)
  attractTimerDemoSeconds: 1, // 1.5 s on screen so the stamp still lands inside the 3 s frame (2026-12-14; was 1.77 = 2.65 s) // 1 s longer on screen (Yael, 2026-12-10; was 1.1 = 1.65 s at the 0.667 text speed, now 2.65 s). and empties smoothly to 0 in this time, a fast demo (Yael, 2026-12-09: faster; was 2 s)
  attractStepperSeconds: 1.2,   // screensaver 1-5 circles: one step every 1.2 s, own loop, not tied to the frames (Yael, 2026-12-09; was 0.7 s, restarting with each frame)
  testMenu: false,               // TESTING ONLY: "Test a game" buttons 1 to 5 on the screensaver. Set to false for the event.       // 5 frames = 20 s loop
  leaderboardReset: "daily",    // "daily" or "congress" (open question with the client)
  keepPartialScore: false,      // abandoned sessions: discard the partial score (open question)
  usernameMin: 2,
  usernameMax: 30,             // full name (copy review 2026-11-29)
  closeAt: "",                  // no automatic close (client 2026-12-14: manual only, was "16:00"); "HH:MM" would close it by itself at that time
  closeHoldSeconds: 2.5,        // 2.5 s (Yael, 2026-12-15; was 3 s). staff: hold the ZO SKIN HEALTH logo on the screensaver this long to close (or reopen) the game for today
  closeConfirmSeconds: 10,      // the close / reopen PIN panel cancels itself after this long without a key (was 5 s with Close/Cancel)
  closePin: "1234",
  closedVideos: ["assets/closed/07-neck-complex.mp4", "assets/closed/14-calming-toner.mp4", "assets/closed/15-daily-power-defense.mp4", "assets/closed/17-dual-action-scrub.mp4"], // 9:16, 13 to 16 s each, no sound (Yael, 2026-12-15)             // closed for the day: videos played in turn, the podium between each (Yael, 2026-12-15); e.g. ["assets/closed/video-1.mp4", "assets/closed/video-2.mp4"]
  closedLeaderboardSeconds: 10, // closed for the day: how long the podium shows between two videos             // staff PIN to close or reopen the game for the day (client 2026-12-14)
  scoring: {
    placeholderHit: 10,         // skeleton only: tapping a blue target
    placeholderMiss: -5         // skeleton only: tapping a grey target
  }
};
