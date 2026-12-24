// ===== TOURS =====
// The easy way to add or change a tour is the website's admin page: open  /admin  on the website (see README).
// The tours themselves are kept in  tours.json  next to this file. You can still edit that file by hand on GitHub;
// keep the quotes and commas exactly as they are (the admin page does this for you).
//
// What each part of a tour means:
//   id        the end of the tour's web address (/tours/vienna-2027): lowercase letters, numbers and hyphens
//   title     the heading;  note  a small extra label, e.g. "With Hatzola USA"
//   start, end   dates written as YYYY-MM-DD. Tours sort themselves and move to "Past tours" after the end date.
//   status    "open" | "soldout" | "waitlist" | "private".  hidden: true  keeps a tour off the website (a draft).
//   summary   one line at the top of the tour page;  details  the paragraphs underneath (**bold**, *italic*, __underlined__)
//   cost      { price, extra, earlyBird: true, earlyPrice, earlyUntil: "2026-12-01" }: the price, shown under the details.
//             The early bird price disappears by itself after earlyUntil.  off: true  shows no price at all.
//   gallery   your own photos: { "img": "/img/uploads/photo.webp", "place": "gold place name", "caption": "..." };  image  the banner picture
//   advanced  true = the tour shows the summary strip (the tick box at the bottom of a tour on the admin page)
//   glance    what the summary strip says (admin page > a tour > Summary strip)
//   episodes  podcast episodes to offer on the tour's page, by number, e.g. [201, 196]; leave it out to match them automatically, or [] for none
//   places    which places' pictures to show, e.g. ["paris", "amsterdam"]; leave it out to pick them from the
//             heading and description automatically, or [] for none. Places live in places.json.
// PRIVATE tours (status "private") show everything except the "Register your interest" card, which becomes a private-trip message (site.js).
import data from "./tours.json" with { type: "json" };

export const tours = data;
