/* =====================================================================
   Lumivo — CONFIG
   Everything is already set. Edit only if you want to change something.
   ===================================================================== */
const CONFIG = {
  brand: "Lumivo",
  phone: "9218113986",               // Used for WhatsApp + call buttons
  whatsapp: "919218113986",          // Same number with country code
  founderName: "",                   // Optional: e.g. "Rahul" signs the note on the page

  // Meta Pixel ID (Events Manager → Data sources). Leave "" to disable.
  metaPixelId: "",

  // Where leads are sent (Google Apps Script web-app URL — see README). Leave "" to skip.
  leadWebhook: "",

  // Consult tiers — change prices any time (₹100–500 range works great for Meta ads).
  tiers: [
    { id: "quick",    name: "Quick Clarity Call", dur: "15 min · Google Meet / WhatsApp", price: 149,
      perks: ["Talk to the person who builds your site", "Website plan for your business", "Exact price quote", "Fee adjusted in project"] },
    { id: "strategy", name: "Strategy Session",   dur: "30 min · 1:1 video call",         price: 299, featured: true, tag: "Most picked",
      perks: ["Everything in Quick Call", "Free homepage mockup", "Competitor website audit", "Marketing & ads roadmap", "Fee adjusted in project"] },
    { id: "deep",     name: "Deep-Dive + Mockup", dur: "45 min · with designer",          price: 499,
      perks: ["Everything in Strategy", "2 homepage design options", "Branding & colour direction", "Priority 5-day delivery slot", "Fee adjusted in project"] },
  ],

  // Payment: paste a Razorpay / Cashfree / Instamojo payment-page link for each tier.
  // Set that payment page's success redirect to: https://YOUR-DOMAIN/thank-you.html
  // Optional. With no links and no UPI ID, bookings are confirmed on WhatsApp
  // and you send the payment details there.
  payment: {
    links: { quick: "", strategy: "", deep: "" },
    upiId: "",
    upiName: "Lumivo",
  },

  // Booking hours shown in the calendar (24h). Sunday off by default.
  hours: [10, 11, 12, 14, 15, 16, 17, 18, 19],
  closedDays: [0],                   // 0 = Sunday
  daysAhead: 7,
};
