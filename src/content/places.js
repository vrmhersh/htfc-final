// ===== THE PICTURE LIBRARY: the places you take tours to =====
// The easy way to add a place, skip a picture or add your own photo is the website's admin page:  /admin  (see README).
// The places themselves are kept in  places.json  next to this file (you can still edit it by hand on GitHub).
//
// HOW IT WORKS: when a tour's heading, summary or details mention one of a place's "match" words, that tour's page
// builds itself: a slideshow banner behind the title, a "Where we go" row of pictures, and the picture on the Tours page.
// A NEW PLACE needs only a name and match words (and optionally a "search" phrase). The "Save pictures" job then finds
// up to 3 good free-licence photos on Wikimedia Commons, saves them into the website and adds the photographer credits.
// Automatic pictures never include churches, cathedrals or other Christian buildings or symbols (scripts/save-pictures.mjs).
//   pictures  chosen pictures: { "file": "<file name on Wikimedia Commons>", "caption": "..." } or your own
//             { "img": "/img/uploads/photo.webp", "caption": "..." }. Leave it out to let the job choose.
//   skip      file names of automatically chosen pictures you do not want; the job replaces them on its next run.
//   country   only used to group the places on the admin page.
// "groups" (WIDER NAMES): when a tour names a country or area but none of the places, these decide which places to show.
import data from "./places.json" with { type: "json" };

export const places = data.places;
export const groups = data.groups;
