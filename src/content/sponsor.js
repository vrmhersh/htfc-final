// ===== EDIT ME: PODCAST SPONSORSHIP PAGE =====
// Only facts taken from the current website are used. Please check the numbers.
export const sponsor = {
  intro: "History for the Curious takes listeners through the last 2,500 years of Jewish history, from the sages of antiquity to the Rothschilds and the Holocaust. Hosted by Rabbi Aubrey Hersh, it has grown into one of the fastest-growing podcasts on Jewish history.",
  // {count} fills in the number of episodes by itself, the same number as on the podcast page.
  numbers: [["25,000+", "weekly listeners"], ["{count}", "episodes"], ["250+", "heritage tours led across Europe"]],
  why: [
    ["A voice built over 30 years", "Rabbi Hersh has spent three decades educating, lecturing, touring and writing, and is a Senior Lecturer at the JLE."],
    ["Listeners who love learning", "Episodes cover history, halacha and Jewish thought, with guests including Rabbi Zev Leff, Ambassador David Friedman, Alex Clare, Rabbi Akiva Tatz, Yoichi Herzog and Lord David Wolfson."],
    ["Available everywhere", "The podcast is on YouTube, 24Six, Apple Podcasts and Spotify, and is promoted through the website, WhatsApp group and heritage tours."],
  ],
  // Ways to get involved: the line under the heading, then one card for each package.
  optionsIntro: "Unlock your brand’s potential with a podcast people choose to listen to. Great reach, an engaged audience and a voice they trust: put your name in front of 25,000+ listeners every week.",
  // tag is the small label on the card's top edge ("" for none). The button opens an email (its words are in "email" below); what is used in it
  options: [
    { name: "Episode sponsor", price: "$1,800", per: "per episode", line: "Make your mark with a single episode.", tag: "", what: "an episode", button: "Sponsor an episode",
      points: ["Your name or brand mentioned at the start of the episode", "Great reach: 25,000+ weekly listeners", "Heard on YouTube, 24Six, Apple Podcasts and Spotify", "Ideal for a launch, an event or a dedication"] },
    { name: "Series sponsor", price: "$3,600", per: "per series", line: "Build lasting recognition across a whole series.", tag: "Greatest exposure", what: "a series", button: "Sponsor a series",
      points: ["Your support recognised across a themed run of episodes", "Repeated exposure, so your brand is remembered", "Linked with a subject that suits your brand", "Ideal for growing awareness over time"] },
  ],
  // The email that the two gold buttons start, for the visitor to fill in. {what} and {price} come from the card they pressed.
  email: {
    subject: "Sponsoring {what} of the podcast",
    body: `Hi,

I would like to get in touch about sponsoring {what} of the History for the Curious podcast for {price}.

Name:
Phone number:
Company (if applicable):

Is this sponsorship in dedication, brand sponsorship, or both? Tell us more details:
`,
  },
  // The shorter message that the green WhatsApp buttons start. (WhatsApp shows their phone number by itself.)
  whatsapp: `Hi, I would like to sponsor {what} of the History for the Curious podcast for {price}.

Name:
Email:
Company (if applicable):
Dedication, brand or both:`,
  closing: "To talk about sponsoring the podcast, send us a message and we will get back to you.",
};
