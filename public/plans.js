/* SAT Studio pricing. This is the one place prices and free limits live:
   the Billing page, the paywalls and the landing page (/welcome) all read it.
   Prices are in Uzbek so'm. To change a price, edit it here and push. */
window.SAT_PLANS = {
  currency: "so'm",
  /* Launch offer. While `founding` is true each plan shows `price` with `list` crossed out.
     When the first 100 students have paid, set founding to false and the app charges `list`. */
  founding: true,
  foundingNote: "Founding price for our first 100 students",
  /* Three tiers, each sold monthly (30 days) or annually (365 days). `period` picks the tab, `tier` ties the two together.
     `features` is the capability list shown on the card. `vs` is the 12 x monthly price an annual plan is compared with (display only). */
  plans: [
    { code: "m1", tier: 1, period: "month", months: 1, name: "Start", price: 49000, list: 99000, features: ["All full tests and Full SATs", "Unlimited drills", "AI tutor: 50 answers a day"] },
    { code: "m3", tier: 2, period: "month", months: 1, name: "Course Pass", price: 99000, list: 149000, best: true, features: ["Everything in Start", "The full 90-Day Course", "AI-written tests and weak-skill drills", "AI tutor: 150 answers a day"] },
    { code: "m6", tier: 3, period: "month", months: 1, name: "Plus", price: 179000, list: 249000, features: ["Everything in Course Pass", "AI tutor: 300 answers a day", "Challenge Test and Fresh mix"] },
    { code: "year", tier: 1, period: "year", months: 12, name: "Start", price: 349000, list: 349000, vs: 588000, features: ["All full tests and Full SATs", "Unlimited drills", "AI tutor: 50 answers a day"] },
    { code: "year3", tier: 2, period: "year", months: 12, name: "Course Pass", price: 699000, list: 699000, vs: 1188000, best: true, features: ["Everything in Start", "The full 90-Day Course", "AI-written tests and weak-skill drills", "AI tutor: 150 answers a day"] },
    { code: "year6", tier: 3, period: "year", months: 12, name: "Plus", price: 1249000, list: 1249000, vs: 2148000, features: ["Everything in Course Pass", "AI tutor: 300 answers a day", "Challenge Test and Fresh mix"] },
    { code: "gift", period: "gift", months: 3, name: "Sovg'a paketi", price: 149000, list: 149000, gift: true, blurb: "90 days of full Pro, as a New Year gift for a student." },
  ],
  /* Money-back promise shown on the Billing page. Set to 0 to remove it. */
  guaranteeDays: 0,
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
