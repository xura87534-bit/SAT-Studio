/* SAT Studio pricing. This is the one place prices and free limits live:
   the Billing page, the paywalls and the landing page (/welcome) all read it.
   Prices are in Uzbek so'm. To change a price, edit it here and push. */
window.SAT_PLANS = {
  currency: "so'm",
  /* Launch offer. While `founding` is true each plan shows `price` with `list` crossed out.
     When the first 100 students have paid, set founding to false and the app charges `list`. */
  founding: true,
  foundingNote: "Founding price for our first 100 students",
  plans: [
    { code: "m1", months: 1, name: "1 month", price: 49000, list: 99000, blurb: "30 days of full Pro: all tests, drills and the AI tutor." },
    { code: "m3", months: 3, name: "90-Day Pass", price: 99000, list: 149000, best: true, blurb: "90 days of full Pro, built around the 90-Day Course." },
    { code: "m6", months: 6, name: "6 months", price: 179000, list: 249000, blurb: "180 days of full Pro for two test dates and a retake." },
    { code: "gift", months: 12, name: "Sovg'a paketi", price: 199000, list: 199000, gift: true, blurb: "365 days of full Pro, as a New Year gift for a student." },
  ],
  /* Money-back promise shown on the Billing page. Set to 0 to remove it. */
  guaranteeDays: 7,
  /* What a free account gets. */
  free: {
    full: ["pt1", "pt2", "rw1", "rw2"], // full tests open to everyone (retakes allowed)
    sat: ["sat1"],                      // Full SAT in Bluebook format
    drillsPerDay: 0,                    // 0 = drills are Pro. "Redo my mistakes" never counts
    courseWeeks: 0,                     // 0 = the 90-Day Course is Pro. Otherwise free weeks of Month 1
    aiPerDay: 0,                        // 0 = AI tutor is Pro. Keep equal to FREE_DAILY_AI_LIMIT in Vercel
    bookFree: true,                     // Book tests stay free and uncounted
    m2Free: 1,                          // full tests a free account may finish, Module 2 and score included. 0 = Module 2 and the score are Pro from the first test; 1 = the first full test is on us (a Full SAT counts as one)
  },
  pro: { aiPerDay: 150 },               // keep equal to DAILY_AI_LIMIT in Vercel (default 150)
};
