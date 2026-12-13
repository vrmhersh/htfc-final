// ===== TESTIMONIALS =====
// The easy way to add or change testimonials is the website's admin page:  /admin  (see README).
// They are kept in  testimonials.json  next to this file (you can still edit it by hand on GitHub):
//   each year has a list of quotes: ["quote", "Name (Place)"], with an optional third part, a tour word such as "provence":
//   that quote then also shows first on tour pages whose heading contains that word.
//   featuredNames: the three people whose quotes show on the home page and on tour pages (names exactly as written).
import data from "./testimonials.json" with { type: "json" };

export const featuredNames = data.featuredNames;
export const testimonials = data.testimonials;
