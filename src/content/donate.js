// ===== EDIT ME: THE DONATE SIDEBAR =====
// It opens from the Donate buttons: 1. choose an amount, 2. add a note (optional), 3. choose how to pay.
export const donate = {
  title: "Keep the curiosity going",
  intro: "Your donation supports History for the Curious, the podcast with Rabbi Aubrey Hersh.",

  // The amounts offered in each currency: rounded to roughly the same value as the pounds (exchange rates of December 2026).
  // min is the least someone can type under "Other": £5, or about the same.
  // The sidebar opens in the currency of the place the visitor's device is set to (Britain, the euro countries, America, Israel, Canada);
  // anywhere else it opens in the first one here.
  currencies: [
    { code: "GBP", sign: "£", amounts: [26, 52, 180], min: 5 },
    { code: "USD", sign: "$", amounts: [35, 70, 230], min: 6 },
    { code: "EUR", sign: "€", amounts: [30, 60, 215], min: 6 },
    { code: "ILS", sign: "₪", amounts: [110, 220, 770], min: 21 },
    { code: "CAD", sign: "C$", amounts: [50, 95, 330], min: 9 },
  ],

  // ----- PAYMENT LINKS: paste each link between its quotes -----
  // While a link is empty, that button tells the visitor to get in touch instead.
  // One link for every amount:  link: "https://example.com/pay"
  //   {amount} and {currency} in a link are filled in, e.g. "https://example.com/pay/{amount}{currency}" becomes .../52GBP
  // A different link for each amount or currency (the closest match is used, "other" is for everything else):
  //   link: { "GBP 26": "https://...", "GBP 52": "https://...", "USD": "https://...", "other": "https://..." }
  // link is for one-time donations, monthly is for monthly ones (a separate link, set up as a repeating payment). Both work the same way.
  // icon: "google" is Google's own button (its link must lead to a page that takes Google Pay), "card" is a plain one
  payments: [
    { name: "Google Pay", icon: "google", link: "", monthly: "" },
    { name: "Card", icon: "card", link: "", monthly: "" },
  ],

  // Step 2
  noteTitle: "Make it personal",
  story: "Tell us what inspired you",
  storyHint: "Your message",
  dedications: ["In memory of", "In honour of", "For the recovery of", "To celebrate"],
};
