// 5 STEP SYSTEM · all on-screen copy lives here, never in the code.
// Step names, taglines and product names come from the Specs (approved copy from the previous tool).
// Anything marked PLACEHOLDER must be replaced with client-approved text before launch.
// PLACEHOLDER product names (Yael, 2026-11-24): generic names and silhouettes until the client confirms
// the final products. Candidates from the Specs: see section 5 (games 1 to 5) and section 7.
window.ZO_CONTENT = {
  wallTitle: "Are you a ZO® Expert?",
  cta: "Take the Challenge",
  tapToPlay: "Tap to play!",
  challengeLine: "5 steps · 5 games · 20 s each",
  prizeLine: "Top 3 win a full-size Peptide Eye or Lip",
  prizeReminder: "Come back later to see if you're one of today's winners!", // copy review 2026-11-29
  emptyBoard: "Be the first on today's leaderboard",
  // Screensaver loop, exactly as Yael's Figma frames (2026-11-26): SCREENSAVER 1, 03, 01, 04.
  // Text: [text, style] pieces; "|" = line break. Images live in assets/attract/.
  // Copy review (2026-11-29): 5 frames. "|" = line break. Frames t (timer) and r (top 3) have their own visuals.
  attract: [
    // Kinetic type (Yael, 2026-12-09): lead words small and bold, the "blue" key words big, in capitals, with a ZO Blue gradient
    // Frame "a" ("Test your ZO® Expertise") removed (Yael, 2026-12-14): the screensaver starts on "Complete all challenges in the ZO® Protocol". Its layout stays in js/app.js (F.a) in case it comes back.
    { id: "d", kicker: "", lines: [["Complete all|challenges in the", ""], ["ZO\u00ae Protocol", "blue"]] }, // client, 2026-12-02: "ZO Protocol" only (was "5-Step ZO Skin Protocol")
    { id: "t", lines: [["Race against the", ""], ["clock", "blue"]] },
    { id: "r", lines: [["To rank among today\u2019s", ""], ["top 3", "blue"]] },
    { id: "b", lines: [["and win a", "s"], ["special prize!", "blue"]] }
  ],

  register: {
    title: "Join the Challenge",
    prize: "", // removed in the copy review (2026-11-29)
    // From Yael's form design (2026-11-25). Final consent wording still to confirm with the client (GDPR).
    consent: "I agree to receive an email with a unique ID to collect my reward.",
    username: "Username",
    usernameHint: "Full name*",
    email: "Email",
    emailHint: "Email*",
    country: "Country",
    countryHint: "Select country*", // a typing box with a dropdown (Yael, 2026-11-29)
    required: "*Fields must be completed",
    countrySearch: "Type to search",
    countryNone: "No country found",
    start: "Start",
    errors: {
      username: "Enter your full name",
      usernameBad: "Please check your name",
      email: "Check your email address",
      country: "Choose your country",
      consent: "Tick the box to continue"
    }
  },

  // PLACEHOLDER list: confirm the IMCAS Paris markets with the client.
  // Every country (client comment 2026-12-14: the list was incomplete; it had 14), A to Z, "Other" last. The box filters as you type.
  countries: ["Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "C\u00f4te d'Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Macao", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Puerto Rico", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "S\u00e3o Tom\u00e9 and Pr\u00edncipe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe", "Other"],

  // PLACEHOLDER disclaimers: replace with the approved text per market.
  disclaimers: {
    // Extra market disclaimer shown under the consent line once a country is chosen (empty until the client sends them).
    default: "",
    byCountry: {}
  },

  steps: [
    {
      id: "gsr", short: "GSR®", name: "Get your Skin Ready", headName: "Get Skin Ready", tagline: "Prepare the skin so it can change",
      game: "Catch game", goal: "**Catch** all the products\nin each **category** before\ntime runs out!", goalSize: 130,
      hint: "Drag the bag left and right", // also the top line during the game since v2.114 (Yael, 2026-12-14: the in-game sentences were removed)
      // The 9 GSR products and packshots from Yael's Figma, minigame 01 screen (2026-11-26), one list per category.
      // Images are small (about 300 px) for now.
      products: [
        [{ name: "Balancing Cleansing Emulsion", label: "Balancing\n**Cleansing**\nEmulsion", shape: "tall", img: "assets/game1/balancing-cleansing-emulsion.png", card: "assets/game1/cards/balancing-cleansing-emulsion.png", hit: 0.175 },
         { name: "Hydrating Cleanser", label: "Hydrating\n**Cleanser**", shape: "tall", img: "assets/game1/hydrating-cleanser.png", card: "assets/game1/cards/hydrating-cleanser.png", hit: 0.175 },
         { name: "Gentle Cleanser", label: "Gentle\n**Cleanser**", shape: "tall", img: "assets/game1/gentle-cleanser.png", card: "assets/game1/cards/gentle-cleanser.png", hit: 0.175 },
         { name: "Exfoliating Cleanser", label: "Exfoliating\n**Cleanser**", shape: "tall", img: "assets/game1/exfoliating-cleanser.png", card: "assets/game1/cards/exfoliating-cleanser.png", hit: 0.175 }],
        [{ name: "Dual Action Scrub", label: "Dual\nAction\n**Scrub**", shape: "tall", img: "assets/game1/dual-action-scrub.png", card: "assets/game1/cards/dual-action-scrub.png", hit: 0.175 },
         { name: "Exfoliating Polish", label: "**Exfoliating**\nPolish", shape: "wide", img: "assets/game1/exfoliating-polish.png", card: "assets/game1/cards/exfoliating-polish.png", hit: 0.5 }],
        [{ name: "Complexion Renewal Pads", label: "Complexion\nRenewal **Pads**", shape: "wide", img: "assets/game1/complexion-renewal-pads.png", card: "assets/game1/cards/complexion-renewal-pads.png", hit: 0.5 },
         { name: "Oil Control Pads", label: "Oil Control\n**Pads**", shape: "wide", img: "assets/game1/oil-control-pads.png", card: "assets/game1/cards/oil-control-pads.png", hit: 0.5 },
         { name: "Calming Toner", label: "Calming\n**Toner**", shape: "tall", img: "assets/game1/calming-toner.png", card: "assets/game1/cards/calming-toner.png", hit: 0.15 }]
      ],
      // card: Yael's final falling design (packshot + name box, 2026-12-09); hit: where the packshot sits across the card (0-1).
      // Products without a card still use img + label until their design arrives.
      // Game phases (Yael, 2026-12-09): only correct products fall, one category at a time: Cleanse, Exfoliate, Tone.
      // Each phase gets an equal share of the game time. cats = indexes in products/reveal.
      phases: [{ label: "Cleanse", cats: [0] }, { label: "Exfoliate", cats: [1] }, { label: "Tone", cats: [2] }],
      reveal: [
        { title: "Cleanse", items: ["Balancing Cleansing Emulsion", "Hydrating Cleanser", "Gentle Cleanser", "Exfoliating Cleanser"] },
        { title: "Exfoliate", items: ["Dual Action Scrub", "Exfoliating Polish"] },
        { title: "Tone", items: ["Complexion Renewal Pads", "Oil Control Pads", "Calming Toner"] }
      ]
    },
    {
      id: "strength", short: "Strength", name: "Strength", tagline: "Improve skin function and resilience",
      game: "Apply the cream", goal: "**Apply** the products\nacross the entire\nskin surface!", goalSize: 130, // Yael, 2026-12-01; text updated 2026-12-22
      // imageNote removed (v2.167, Yael 2026-12-22: the client allowed removing the "Illustrative images, retouched." tag)
      hint: "Drag and spread the product", // Yael, 2026-12-09: shorter
      // The two Strength products (Specs, decided 2026-11-24). Real packshots from Yael, 2026-11-29.
      products: [
        // v2.163 (Yael 2026-12-22, client request): two rounds, one per product, each with its own skin before/after and
        // its own milestone messages, so the two products read as different. AOX (round 1): Yael's HD before/after (before replaced the same day with her more contrasted version, then made a little less red at her request: R x0.965, G x1.015, B x1.035)
        // (2026-12-22), the after aligned onto the before (homography + smoothed optical flow, sub-pixel), cropped square.
        // DPD (round 2): Yael's HD before/after (2026-12-22), after aligned to the before (SIFT + ECC + smoothed flow).
        { name: "Illuminating AOX Serum", short: "AOX Serum", img: "assets/game2/aox-serum.png", round: "Brighten dull skin",
          before: "assets/game2/aox-before.jpg", after: "assets/game2/aox-after.jpg",
          milestones: [[50, "+ Radiance"], [75, "Almost!"], [90, "Radiant skin!"]] },
        { name: "Daily Power Defense", img: "assets/game2/daily-power-defense.png", round: "Smooth textured skin",
          before: "assets/game2/dpd-before.jpg", after: "assets/game2/dpd-after.jpg",
          milestones: [[50, "+ Repair"], [75, "Almost!"], [90, "Smooth skin!"]] }
      ],
      rounds: true, // one round per product, in this order
      milestones: [[50, "Great!"], [75, "Almost!"], [90, "Perfect skin!"]],
      reveal: [
        { title: "Strength", noLabel: true, items: ["Illuminating AOX Serum", "Daily Power Defense"] } // no "STRENGTH" line on the summary: the step header already says it (client comment 2026-12-14)
      ]
    },
    {
      id: "correct", short: "Correct", name: "Correct", tagline: "Targeted repair and restoration",
      game: "Find the match", goal: "**Match** each **concern**\nto its ideal product!", goalSize: 130, // Yael, 2026-11-30; size as the other games (2026-12-09); "product" plain black, not highlighted; 2 lines (Yael 2026-12-10)
      hint: "Tap a concern, then match its product", // Yael, 2026-12-14 (was "then tap its product", 2026-12-01)
      // 4 concerns (client, via Yael 2026-12-13): both "Severe" categories removed (Complex A+ and Pigment Control Crème
      // leave this game) and the rest renamed. This order is the order of the concern cards on screen (left to right);
      // the products below stay shuffled. Products and their images unchanged ("we keep our design").
      // 2 products per concern, played in 2 waves (Yael 2026-12-13, option A): wave 1 = the first product of each
      // concern (4 cards + 4 cards); wave 2 = the second products, refilled in place after each match. One entry per match.
      // Redness has only one product (Yael 2026-12-13), so the game counts 0/7.
      // Images are small for now; HD versions to come from Yael.
      pairs: [
        { concern: "Anti-Aging", product: "Growth Factor Serum", img: "assets/game3/cut/aging-texture.png", card: "assets/game3/cards/growth-factor.png" },          // was Aging & Texture
        { concern: "Brightening", product: "Brightalive Skin Brightener", img: "assets/game3/cut/discoloration.png", card: "assets/game3/cards/brightalive.png" }, // was Skin Discoloration
        { concern: "Acne", product: "Complexion Clarifying Serum", img: "assets/game3/cut/oiliness.png", card: "assets/game3/cards/complexion-clarifying.png" },
        { concern: "Redness", product: "Rozatrol", img: "assets/game3/cut/sensitivity.png", card: "assets/game3/cards/rozatrol.png" },                          // was Sensitivity & Redness
        { concern: "Anti-Aging", product: "Wrinkle + Texture", img: "assets/game3/cut/wrinkle-texture.png", card: "assets/game3/cards/wrinkle-texture.png", wave: 2 },
        { concern: "Brightening", product: "Retinol Skin Brightener 0.3%", img: "assets/game3/cut/retinol-brightener.png", card: "assets/game3/cards/retinol-brightener.png", wave: 2 },
        // wave: 2 = the concern's second product, dealt in place when its first pair is matched (no round 2, Yael 2026-12-13).
        { concern: "Acne", product: "Clear Renewal", img: "assets/game3/cut/clear-renewal.png", card: "assets/game3/cards/clear-renewal.png", wave: 2 }
        // Redness has no second product (Yael 2026-12-13): 7 matches in all
      ],
      reveal: [
        { title: "Concern \u2192 product", pairs: true } // copy review 2026-11-29: each concern with its product
      ]
    },
    { // Step 4 since 2026-12-02 (client, via Yael): Optimize before Protect
      id: "optimize", short: "Optimize", name: "Optimize", tagline: "Add-on care to boost and sustain results",
      game: "Shadow match", goal: "Complete the\n**Optimize** range!", goalSize: 130, // Yael, 2026-12-01; size as the other games (2026-12-09); "Complete" plain black (Yael 2026-12-10)
      hint: "Drag each product onto its shadow", // Yael, 2026-12-01
      // Real Optimize products and packshots from Yael (2026-11-30).
      products: [
        { name: "Soothing Hydro Mist", img: "assets/game5/soothing-hydro-mist.png" },
        { name: "Renewal Cr\u00e8me", img: "assets/game5/renewal-creme.png", same: "jar" },
        { name: "Recovery Cr\u00e8me", img: "assets/game5/recovery-creme.png", same: "jar" }, // "Crème" with the accent like Hydrating Crème (client comment 2026-12-14); same jar shape: either jar fits either jar shadow (Yael 2026-12-13)
        { name: "Hydrating Cr\u00e8me", img: "assets/game5/hydrating-creme.png" }, // name and image locked as is (Yael 2026-12-10)
        // round 2 products (Yael 2026-12-13, HD packshots from Yael); the three lip shades share one tube shape, so any of them fits any lip shadow
        { name: "Peptide Lip Volumizing Concentrate Berry", img: "assets/game4r2/lip-berry.png", same: "lip" },
        { name: "Peptide Lip Volumizing Concentrate Clear", img: "assets/game4r2/lip-clear.png", same: "lip" },
        { name: "Peptide Lip Volumizing Concentrate Mauve", img: "assets/game4r2/lip-mauve.png", same: "lip" },
        { name: "Peptide Eye Revitalizing Concentrate", img: "assets/game4r2/peptide-eye.png", wide: true }
      ],
      // The poster is Yael's photo (2026-11-30): the shadow version first, each matched product turns into its real
      // photo cut-out (x, y, w, h = the cut-out's box as fractions of the photo). Completed, the whole photo shows.
      // out (v2.182): the dashed outline around each shadow, in thousandths of the photo, from tools/shadow-outlines/outlines.py.
      photo: {
        shadow: "assets/game5/poster-shadow.jpg", real: "assets/game5/poster-real.jpg", ratio: 2000 / 1901,
        slots: [
          { p: 0, cut: "assets/game5/cut-soothing-hydro-mist.png", x: 0.4206, y: 0.0822, w: 0.1801, h: 0.5, out: "459.5,76.3 440.0,82.1 429.0,87.8 422.0,93.1 415.5,102.6 414.0,108.9 414.0,118.4 425.5,188.3 426.5,201.5 430.0,222.0 430.0,226.7 423.5,235.7 420.5,242.5 420.0,254.6 423.0,269.9 426.5,298.8 429.0,311.4 429.0,316.1 432.0,331.9 438.0,379.8 441.0,394.0 442.0,406.1 446.0,426.6 447.0,439.2 450.5,456.6 453.5,482.9 459.5,513.9 460.0,521.8 466.5,561.3 469.0,570.2 472.0,575.5 479.5,582.9 488.0,586.5 495.5,588.1 537.5,588.1 549.5,586.5 566.5,582.3 587.5,573.4 596.0,567.1 600.0,562.9 605.0,553.9 606.5,548.1 606.5,536.6 601.0,502.9 600.5,494.5 597.5,480.8 594.0,459.8 594.0,455.0 583.5,396.6 573.5,329.3 570.5,317.2 569.5,307.2 561.0,261.4 558.0,237.2 556.0,226.2 552.5,218.3 548.0,213.0 541.5,208.8 538.5,205.7 537.5,203.1 531.0,168.3 525.5,145.2 517.5,99.4 514.0,88.4 508.0,82.6 495.0,76.8 486.0,75.2 466.0,75.2" },
          { p: 1, cut: "assets/game5/cut-renewal-creme.png", x: 0.2032, y: 0.5592, w: 0.2701, h: 0.3126, out: "301.5,552.9 294.5,558.1 288.0,570.2 286.0,572.3 276.5,572.9 273.0,574.4 270.0,577.6 264.5,587.6 262.0,595.0 257.0,600.2 254.5,604.4 239.5,646.0 233.0,669.6 220.5,707.5 215.5,727.5 198.0,781.2 196.5,787.5 196.5,798.0 197.5,801.7 204.5,810.1 211.0,814.8 234.0,826.9 282.5,848.0 314.5,859.0 319.5,861.7 349.0,871.1 372.0,876.4 383.5,878.0 405.0,877.4 409.5,874.8 413.0,871.1 417.5,862.7 438.5,796.9 448.0,770.6 450.5,760.7 475.0,688.1 475.5,670.7 479.0,657.5 479.0,650.2 476.0,643.3 470.5,639.7 468.0,636.5 470.0,626.5 470.0,618.6 469.0,614.9 464.0,609.7 445.5,600.7 424.5,591.8 375.0,573.9 365.0,569.2 334.0,558.7 316.5,553.9 307.5,552.3", alt: { 2: { cut: "assets/game5/cut-recovery-creme-in-renewal.png", x: 0.2015, y: 0.5597, w: 0.2710, h: 0.3167 } } }, // alt: the twin jar turned and sized to fit this shadow, with its own box (v2.124/v2.125)
          { p: 2, cut: "assets/game5/cut-recovery-creme.png", x: 0.1376, y: 0.2551, w: 0.2675, h: 0.3001, out: "290.5,248.8 280.0,248.8 265.0,253.6 193.5,284.6 145.5,310.9 139.0,316.1 136.0,323.0 136.0,331.4 138.0,337.7 138.0,340.9 132.0,348.8 131.0,352.4 131.0,361.9 136.0,376.1 136.0,384.5 138.0,392.4 163.5,450.3 165.5,456.6 175.5,477.1 188.0,507.6 195.5,522.9 201.0,537.6 211.0,556.5 214.0,559.2 218.0,560.8 230.5,560.8 243.5,557.1 262.5,548.1 273.5,548.1 278.0,547.1 289.5,541.3 298.0,539.7 307.0,534.5 312.0,529.2 315.0,527.6 331.5,525.5 335.0,522.4 337.0,514.5 341.5,510.3 372.5,495.5 380.5,492.9 406.0,479.2 409.0,476.1 411.0,470.8 411.0,461.9 409.5,455.5 401.0,437.7 363.5,347.7 356.5,333.5 343.0,300.4 338.5,291.4 334.5,286.7 328.5,282.0 325.0,273.5 321.5,268.3 315.5,264.6 305.0,263.5 302.5,261.4 296.0,251.4", alt: { 1: { cut: "assets/game5/cut-renewal-creme-in-recovery.png", x: 0.1375, y: 0.2541, w: 0.2670, h: 0.3004 } } },
          { p: 3, cut: "assets/game5/cut-hydrating-creme.png", x: 0.5209, y: 0.3539, w: 0.3457, h: 0.5666, out: "691.0,347.7 687.0,347.2 681.5,348.8 678.5,351.9 675.0,360.9 667.5,395.1 658.5,428.2 622.5,536.0 603.0,590.7 572.0,685.4 558.5,723.3 545.0,764.3 542.0,776.4 524.0,821.7 516.0,845.3 514.5,852.7 514.5,866.9 515.5,871.1 520.0,879.5 532.5,892.2 549.5,903.7 565.5,912.2 588.0,921.1 605.5,925.8 619.0,926.9 624.5,924.8 636.0,914.3 644.0,908.5 650.5,901.1 661.5,876.9 673.0,845.9 684.0,825.9 702.0,788.0 705.5,778.5 729.5,728.6 732.5,720.1 816.0,544.5 821.5,535.5 850.5,476.1 858.0,462.9 869.0,446.6 872.5,437.1 872.5,429.8 871.0,425.6 868.0,422.4 861.5,418.7 847.0,413.5 814.5,398.7 735.5,366.1 702.5,351.4" }
        ]
      },
      // Round 2 (Yael 2026-12-13, image approved): once the first photo is complete, this collage comes next, then round 1 again.
      photo2: {
        shadow: "assets/game4r2/poster-shadow.jpg", real: "assets/game4r2/poster-real.jpg", ratio: 2000 / 1901,
        slots: [
          { p: 4, cut: "assets/game4r2/cut-lip-berry.png", x: 0.1085, y: 0.2393, w: 0.1285, h: 0.5576, out: "109.5,231.5 105.0,233.0 101.5,237.8 101.0,252.5 102.0,263.0 105.0,270.9 106.5,278.8 109.0,303.5 112.5,356.1 117.0,453.4 120.0,545.5 121.0,634.4 122.0,649.7 124.0,657.5 124.5,790.1 126.0,795.4 129.5,799.6 139.0,802.7 154.5,804.3 191.5,804.3 207.0,802.7 216.0,799.6 219.0,796.4 221.0,790.6 221.5,658.1 223.5,650.7 224.5,640.2 225.5,554.4 228.0,470.3 235.5,318.3 239.5,276.2 243.5,260.9 244.0,239.9 242.5,235.7 240.0,233.0 235.5,231.5" },
          { p: 5, cut: "assets/game4r2/cut-lip-clear.png", x: 0.256, y: 0.1946, w: 0.1285, h: 0.5576, out: "257.0,186.7 252.5,188.3 249.0,193.1 248.5,207.8 249.5,218.3 252.5,226.2 254.0,234.1 256.5,258.8 260.0,311.4 264.5,408.7 267.5,500.8 268.5,589.7 269.5,604.9 271.5,612.8 272.0,745.4 273.5,750.7 277.0,754.9 286.5,758.0 302.0,759.6 339.0,759.6 354.5,758.0 363.5,754.9 366.5,751.7 368.5,745.9 369.0,613.4 371.0,606.0 372.0,595.5 373.0,509.7 375.5,425.6 383.0,273.5 387.0,231.5 391.0,216.2 391.5,195.2 390.0,191.0 387.5,188.3 383.0,186.7" },
          { p: 6, cut: "assets/game4r2/cut-lip-mauve.png", x: 0.4035, y: 0.2525, w: 0.1285, h: 0.5576, out: "404.5,244.6 400.0,246.2 396.5,250.9 396.0,265.6 397.0,276.2 400.0,284.1 401.5,292.0 404.0,316.7 407.5,369.3 412.0,466.6 415.0,558.7 416.0,647.6 417.0,662.8 419.0,670.7 419.5,803.3 421.0,808.5 424.5,812.7 434.0,815.9 449.5,817.5 486.5,817.5 502.0,815.9 511.0,812.7 514.0,809.6 516.0,803.8 516.5,671.2 518.5,663.9 519.5,653.3 520.5,567.6 523.0,483.4 530.5,331.4 534.5,289.3 538.5,274.1 539.0,253.0 537.5,248.8 535.0,246.2 530.5,244.6" },
          { p: 7, cut: "assets/game4r2/cut-peptide-eye.png", x: 0.545, y: 0.566, w: 0.3795, h: 0.3072, out: "871.5,569.7 866.5,565.0 859.0,560.8 847.0,558.1 839.5,558.1 830.0,559.7 820.0,562.9 810.0,568.6 804.5,573.9 799.0,583.4 797.0,591.3 798.0,606.5 801.5,618.6 810.5,638.1 811.0,640.7 809.0,643.3 727.5,640.7 632.5,641.8 575.0,645.4 557.0,648.6 547.0,652.8 544.0,656.0 541.5,662.8 540.0,771.2 537.5,779.6 537.5,863.2 540.5,871.1 543.0,873.8 549.5,877.4 559.5,879.0 641.5,880.6 764.5,880.6 852.0,878.5 859.5,876.4 866.5,870.6 868.5,870.1 874.5,877.4 879.5,879.5 885.0,880.1 896.5,878.5 912.0,874.8 919.0,872.2 926.0,868.0 929.0,864.8 931.0,860.6 931.5,856.4 930.5,851.7 914.0,809.6 904.0,779.1 893.0,738.6 885.0,701.7 881.0,669.1 882.0,598.1 878.5,582.3" }
        ]
      },
      // Posters: where each product's shadow sits (x, y = centre, h = height, as fractions of the poster box).
      posters: [
        [{ p: 0, x: 0.11, y: 0.5, h: 0.74 }, { p: 1, x: 0.37, y: 0.68, h: 0.32 }, { p: 2, x: 0.64, y: 0.36, h: 0.44 }, { p: 3, x: 0.88, y: 0.5, h: 0.76 }],
        [{ p: 3, x: 0.11, y: 0.5, h: 0.76 }, { p: 2, x: 0.35, y: 0.64, h: 0.44 }, { p: 1, x: 0.63, y: 0.3, h: 0.32 }, { p: 0, x: 0.89, y: 0.52, h: 0.74 }]
      ],
      reveal: [
        { title: "Optimize range", noTitle: true, items: ["Soothing Hydro Mist", "Renewal Cr\u00e8me", "Recovery Cr\u00e8me", "Hydrating Cr\u00e8me"] },
        // shown in the summary only when the player reached round 2
        { title: "Round 2", round2: true, items: ["Peptide Lip Volumizing Concentrate Berry", "Peptide Lip Volumizing Concentrate Clear", "Peptide Lip Volumizing Concentrate Mauve", "Peptide Eye Revitalizing Concentrate"] }
      ]
    },
    { // Step 5 since 2026-12-02
      id: "protect", short: "Protect", name: "Protect", tagline: "Protect the skin from sun and light damage",
      game: "Skip and catch", goal: "**Catch** the protection while\n**dodging** the sun’s threats!", goalSize: 130, // Yael, 2026-12-01; two lines (Yael, 2026-12-15, v2.138)
      hint: "Swipe or tap to change lanes", // Yael, 2026-12-01; text updated 2026-12-23
      // The Protect products (5 from Yael's Figma, Sheer Fluid replaced and 2 added 2026-12-13), packshots taken from Yael's Figma (2026-11-26). Small images for now.
      products: [
        { name: "Sunscreen + Primer SPF 30", img: "assets/game4/cut/primer.png" },
        { name: "Sheer Fluid Broad-Spectrum Sunscreen SPF 50", img: "assets/game4/cut/sheer-fluid.png" }, // replaces Sunscreen + Powder SPF 45 (Yael 2026-12-22)
        { name: "Sheer Fluid Tint SPF 30", img: "assets/game4/cut/sheer-fluid-tint.png" }, // replaces Sheer Fluid SPF 50 (Yael 2026-12-13)
        { name: "Daily Sheer SPF 50", img: "assets/game4/cut/daily-sheer.png" },
        { name: "Smart Tone SPF 50", img: "assets/game4/cut/smart-tone.png" },
        // 2 more from the client (via Yael 2026-12-13), names as printed on the packs; HD packshots, background removed
        { name: "Gel Sunscreen SPF 30", img: "assets/game4/cut/gel-sunscreen.png" },
        { name: "Daily Mineral Sunshade SPF 30", img: "assets/game4/cut/mineral-sunshade.png",
          // more shades of the same product (Yael 2026-12-13): each one that falls shows one of the shades at random, same name
          shades: ["assets/game4/cut/mineral-sunshade-light.png", "assets/game4/cut/mineral-sunshade-deep.png"] }
      ],
      reveal: [
        { title: "Protect range", noTitle: true, items: ["Sunscreen + Primer SPF 30", "Sheer Fluid Broad-Spectrum Sunscreen SPF 50", "Sheer Fluid Tint SPF 30", "Daily Sheer SPF 50", "Smart Tone SPF 50",
          "Gel Sunscreen SPF 30", "Daily Mineral Sunshade SPF 30"] }
      ]
    }
  ],

  game: {
    placeholderNote: "Placeholder game for the skeleton. Tap the blue circles (+10), avoid the grey ones (−5).",
    timesUp: "Time's up!",
    perfect: "Perfect skin!",
    nextStep: "Next step",
    seeResults: "See results"
  },

  results: {
    title: "Protocol completed", // v2.174: "Regime" changed to "Protocol" (Yael 2026-12-22). Yael's leaderboard design (2026-12-09); was "ZO\u00ae Protocol" / "Completed"
    done: "Completed",
    points: "points",            // "You scored 000 points!" and the podium
    Points: "Points",            // the rows: "0000 Points"
    place: "place",              // "You ranked 7th place on the leaderboard"
    onBoard: "on the leaderboard",
    board: "Today's leaderboard",
    again: "Back to start",
    playAgain: "Play again", // v2.181 (Yael 2026-12-23): button on the leaderboard, starts a new registration
    scored: "You scored",
    ranked: "You ranked",
    today: "today",
    best: "Your best score today"
  },

  thanks: {
    title: "Thank you",
    line: "Come back later to see if you made the top 3.",
    gift: "" // PLACEHOLDER: gift instructions, if the client offers a gift to every player
  },

  idle: { title: "Still there?", restarting: "Restarting in <b>{n} seconds</b>...", stay: "I'm still here", restart: "Start over" },
  exit: { title: "Quit the challenge?", line: "Your score will not be saved.", stay: "Keep playing", quit: "Quit" },
  // Closed for the day (client, 2026-12-14): staff hold the logo 3 s on the screensaver, or it closes itself at closeAt.
  closed: {
    title: "See today\u2019s winners", // client 2026-12-14 (was "The challenge is closed for today")
    line: "Come back tomorrow to play!", // client 2026-12-14 (was "Come back tomorrow!")
    pinLine: "Enter the staff PIN",
    confirmTitle: "Close the game for today?", confirmLine: "Only today's leaderboard will show until tomorrow.", close: "Close", cancel: "Cancel",
    reopenTitle: "Open the game again?", reopenLine: "Players can start new games again.", reopen: "Open"
  }
};
