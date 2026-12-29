// ===== EDIT ME: general website details =====
export const site = {
  name: "History for the Curious",
  // The website address (no slash at the end). Used for the WhatsApp / social link previews and the sitemap.
  url: "https://historyforthecurious.com",
  // PODCAST FEED: the episode list on the Podcast page updates itself from this address (see README > Podcast).
  podcastFeed: "https://feed.podbean.com/rabbiaubreyhersh/feed.xml", applePodcastId: "1575900426",
  logo: "/img/old/logo.png",
  // Supporter's logo at the top right of every page, and the "With thanks to" banner above the footer. Set to null to hide it.
  thanks: { name: "Leo Newman", url: "https://leonewman.co.uk/", logo: "/img/leo-newman-logo.webp",
    // The banner above the footer
    line1: "Sales, Lettings, Property Management And Advisory", line2: "Best Lettings Branch 6 Years In A Row", awards: "/img/leo-newman-awards.webp" },
  tagline: "Turning Curiosity into Knowledge",
  email: "historyforthecurious@gmail.com",
  adminEmail: "giana.elav@gmail.com",
  whatsapp: "https://chat.whatsapp.com/DY9iLSyR8rI12AVxXi2bs7",
  linkedin: "https://www.linkedin.com/in/rabbi-aubrey-hersh-0135578/",
  // Forms on the site: paste your free access key from web3forms.com between the quotes and the answers arrive in the inbox you gave them.
  // (The key is meant to be public.) While it is empty, forms open the visitor's own email app instead.
  formKey: "",
  whatsappPm: "https://wa.me/18483525744", whatsappPmDisplay: "+1 (848) 352 5744",
  // HOME PAGE BANNER: a slideshow of pictures and short silent videos, shown in this order. img = a picture; or video = an .mp4 in
  // the "public" folder, with img as the still shown while it loads. focus = the part to keep when trimmed (focusPhone on phones).
  // whole: true shows a tall picture in full beside the heading. Pictures stay 5 seconds; a video plays once to its end.
  heroTitle: "Step In To The Past",
  heroSlides: [
    { img: "/hero-poster.webp", focusPhone: "left center" },
    { img: "/img/old/header-slider-ifxpxgsxhr.webp", focus: "center 45%" }, // Roussillon
    { video: "/hero-speaker.mp4", img: "/hero-speaker.webp", focus: "center 30%" },
    { img: "/img/old/tour-image-4ne0vrzzsnzd.webp", focus: "center" }, // gravestones by the Chasam Sofer
    { img: "/img/old/tour-image-l81dnjscrfch.webp", focus: "center 60%", whole: true }, // the Rambam
  ],
  // BANNER IMAGE behind each page title. Paste an image link (e.g. "/img/about.jpg"). Empty = plain colour for now.
  pageImages: { tours: "/img/header-tours.jpg", podcast: "/img/header-podcast.jpg", lectures: "/img/header-lectures.jpg", writings: "/img/header-writings.jpg", testimonials: "/img/header-testimonials.jpg", about: "/img/header-about.jpg", contact: "/img/header-contact.jpg", sponsor: "" },
  // PODCAST PLAYER. By default the Podcast page plays the episodes listed in src/content/podcast.js.
  // Optional: to show a whole-podcast player that updates by itself instead, paste the src="..." link from
  // Podbean (dashboard > Distribution > Podbean Player > Playlist). The old website's link did not work, so it is not used.
  podbeanEmbed: "",
  podbeanUrl: "https://rabbiaubreyhersh.podbean.com/",
  podcastGraphic: "/img/podcast-episodes.webp", // the graphic listing episode names, e.g. "/img/podcast-episodes.jpg"
  // PODCAST PAGE: the photo at the bottom, under the sponsorship section. Leave "" to hide it.
  podcastPhoto: "/img/podcast-studio.webp",
  // LECTURES page: the two pictures above "Shiurim, Interviews & Links" and "Lecture List"
  lectureImages: ["/img/places/inside-old-synagogue-krakow.jpg", "/img/places/arch-titus-relief-jerusalem-treasure-forum-romanum-rome-italy.jpg"],
  logo24: "/img/old/24six-logo.avif",
  // While you are still collecting pictures, empty picture spots show a labelled placeholder. Set to false before you go live to hide the labels.
  showPlaceholders: true,
  // PRIVATE TOURS show their own description, photos and episodes, with this message in place of the "Register your interest" card.
  // privateImage (optional) is used only when a private tour has no starred photo of its own.
  privateImage: "",
  privateTitle: "This is a private group trip",
  privateText: "Interested in joining an upcoming open tour or arranging one for your community?",
  // Home page slideshow: add or remove lines
  images: {
    tours: "/img/old/tours-header-image-pjzufb6nlk.webp",
    writings: "/img/old/writing-header-image-uokss1toof.webp",
    upcoming: "/img/old/upcoming-image-foqtcqoasc.webp",
    pastStrip: ["/img/old/tour-slider-xcii0kytpp.webp", "/img/old/tour-slider-k3pr0prr8k.webp", "/img/old/tour-slider-fbpqfhmj3e.webp", "/img/old/tour-slider-5sq2xpcspc.webp"],
  },
  stats: [["30", "years educating, lecturing and writing"], ["250+", "heritage tours led across Europe"], ["25,000+", "weekly podcast listeners"]],
  pastCountries: "Austria, Czechia, France, Germany, Greece, Hungary, Italy, Lithuania, Holland, Poland, Portugal, Russia, Slovakia, Spain and Ukraine",
  toursIntro: [
    "Iconic destinations and exclusive landmarks. Our VIP visits combine luxury and scenic beauty with treasures from our Jewish past.",
    "Since 2021, most of our trips have been accompanied and greatly enhanced by the international lecturer and author Rabbi Dr Akiva Tatz.",
  ],
  about: [
    "Rabbi Aubrey Hersh has devoted the last 30 years to educating, lecturing, touring, and writing. Home is London, England, where Rabbi Hersh is a Senior Lecturer at the JLE. This is combined with a strong international following, through his travel, shiurim and media.",
    "As well as lecturing internationally, he is an annual Scholar-in-Residence for Pesach hotels across Europe, and on board Kosherica’s summer river cruises. Since 2005, he has led more than 250 heritage tours across Europe.",
    "Four years ago, his podcast History for the Curious was launched, exploring the last 2,500 years and events. It has attracted over 25,000 weekly listeners and is the fastest growing podcast on Jewish History.",
    "A product of two renowned yeshivas, he also developed strong connections with Rav Moshe Shapira zt’l and Rabbi Zev Leff shlit’a. His topics span halacha, history, and Jewish thought, and are rooted in a passion for engaging, accessible learning.",
    "Beginning in 2003 Rabbi Hersh specialised in Holocaust education, working with Sir Martin Gilbert, the Imperial War Museum and Father Patrick Desbois. He was also the editor of the very popular 60 Days-for-60 Years & 70-days-for 70 years series on the Holocaust which ran to 100,000 copies.",
    "His talks are designed to educate, inspire curiosity and foster a nuanced understanding of Yiddishkeit and Jewish heritage.",
  ],
  // HOME PAGE: the picture under "Articles and Musings" (it links to the Writings page). Swap for your own, e.g. "/img/writings.jpg".
  // HOME PAGE: the three pictures above Explore, Listen and Read. focus = which part to keep when trimmed (0% = top, 100% = bottom).
  homeCards: {
    explore: { img: "/img/home-explore.webp", focus: "center 40%" },
    listen: { img: "/img/home-listen.webp", focus: "center 49%" },
    read: { img: "/img/home-read.webp", focus: "center" },
  },
  // HOME PAGE: the two "Articles and Musings" pictures (both open the Writings page).
  homeWritings: [
    { title: "Articles", img: "/img/home-articles.webp", alt: "An old bound volume wrapped in Hebrew manuscript pages", focus: "center" },
    { title: "Musings", img: "/img/home-musings.webp", alt: "Gloved hands holding an old Hebrew printed page", focus: "center 75%" },
  ],
  // ABOUT PAGE SLIDESHOW: put each picture in public/img and set img to e.g. "/img/un.jpg". Add or remove lines freely.
  // (Captions for the first three are taken from the old website. Photo 4 needs a caption.)
  aboutPhotos: [
    { img: "/img/about-at-the-un.jpg", caption: "Israeli Ambassador at the UN" }, { img: "/img/about-jonathan-sacks.jpg", caption: "Rabbi Jonathan Sacks" },
    { img: "/img/about-paysach-krohn.jpg", caption: "Guiding Rabbi Paysach Krohn in Krakow" }, { img: "/img/about-holocaust-survivor.jpg", caption: "Interviewing Dr Edith Eger - the 97 year old Holocaust survivor and famous author of The Choice" },
  ],
};
