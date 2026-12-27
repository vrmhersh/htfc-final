// ===== EDIT ME: THE DONATE SIDEBAR =====
// It opens from the Donate buttons: 1. choose an amount, 2. add a note (optional), 3. choose how to pay.
export const donate = {
  title: "Keep the curiosity going",
  intro: "Your donation supports History for the Curious, the podcast with Rabbi Aubrey Hersh.",

  // The amounts offered in each currency: rounded to roughly the same value as the pounds (exchange rates of December 2026).
  // The first currency is the one shown when the sidebar opens.
  currencies: [
    { code: "GBP", sign: "£", amounts: [26, 52, 180] },
    { code: "USD", sign: "$", amounts: [35, 70, 230] },
    { code: "EUR", sign: "€", amounts: [30, 60, 215] },
    { code: "ILS", sign: "₪", amounts: [110, 220, 770] },
    { code: "CAD", sign: "C$", amounts: [50, 95, 330] },
  ],

  // ----- PAYMENT LINKS: paste each link between its quotes -----
  // While a link is empty, that button tells the visitor to get in touch instead.
  // One link for every amount:  link: "https://example.com/pay"
  //   {amount} and {currency} in a link are filled in, e.g. "https://example.com/pay/{amount}{currency}" becomes .../52GBP
  // A different link for each amount or currency (the closest match is used, "other" is for everything else):
  //   link: { "GBP 26": "https://...", "GBP 52": "https://...", "USD": "https://...", "other": "https://..." }
  // icon: wallet, card or bank
  payments: [
    { name: "Google Pay", icon: "wallet", link: "" },
    { name: "Card", icon: "card", link: "" },
    { name: "Bank transfer", icon: "bank", link: "" },
  ],

  // Step 2
  noteTitle: "Make it personal",
  noteIntro: "All of this is optional. You can go straight to your donation.",
  story: "Which episode or tour has stayed with you?",
  storyHint: "I still think about the one on…",
  dedications: ["In memory of", "In honour of", "For the recovery of", "To celebrate"],
};
