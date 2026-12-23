// Links tours to podcast episodes. A tour's  "episodes": [201, 196]  lists episode numbers, in the order to show them.
// (Two old numbers were used twice in the feed; those episodes are listed by their Podbean link instead.)
import { norm, placesFor } from "./match.js";
import feed from "./content/episodes.json" with { type: "json" };

export const allEpisodes = feed.episodes || [];
const seen = {}; allEpisodes.forEach((e) => { if (e.n) seen[e.n] = (seen[e.n] || 0) + 1; });
export const episodeId = (e) => (e.n && seen[e.n] === 1 ? e.n : e.link);
export const findEpisode = (id) => allEpisodes.find((e) => episodeId(e) === id || e.link === id);

/* ---------- choosing episodes automatically (tours without a list of their own) ---------- */
// An episode fits when its title names one of the tour's places, a word of the tour's heading, or its country; or when you
// chose it yourself for an earlier tour to the same place. The best four are shown, spread over the places visited.
const MOST = 4;
const PLAIN = new Set("tour tours trip private group shul school high city cities central eastern western northern southern north south east west europe european jewish jews history heritage beyond around with from community shabbaton weekend scholar residence copy cruise river riverboat days ohel".split(" "));
const ALSO = { spain: ["spanish"], france: ["french"], england: ["london", "britain", "uk"], hungary: ["budapest"], austria: ["vienna"], lithuania: ["vilna"],
  czechia: ["prague"], "czech republic": ["prague"], turkey: ["ottoman"], russia: ["russian", "soviet"], usa: ["american"], america: ["american"], israel: ["jerusalem"], netherlands: ["amsterdam"], holland: ["amsterdam"] };
const wide = (w) => [w, ...(ALSO[norm(w)] || [])];
const words = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !PLAIN.has(w) && !/^\d+$/.test(w));
const has = (text, w) => ` ${norm(text).replace(/[^a-z0-9]+/g, " ")} `.includes(` ${norm(w).replace(/[^a-z0-9]+/g, " ").trim()} `);
const topics = (t, places, groups) => { // [words, points] for each thing the tour is about
  // places switched off or not listed still count when the heading, label or summary names them
  const named = placesFor({ title: `${t.title} · ${t.note || ""} · ${t.summary || ""}`, details: [] }, places, groups);
  const visits = [...new Set([...placesFor(t, places, groups), ...named])];
  const inPlaces = new Set(visits.flatMap((p) => [p.name, ...(p.match || [])]).flatMap(words));
  return [...visits.map((p) => [[p.name, ...(p.match || [])], 5]), ...words(t.title).filter((w) => !inPlaces.has(w)).map((w) => [wide(w), 5]),
    ...[...new Set(visits.map((p) => p.country).filter(Boolean))].map((c) => [wide(c), 3])];
};
export function suggestEpisodes(t, { places, groups, tours }) {
  const mine = topics(t, places, groups); if (!mine.length) return [];
  const score = new Map(), about = new Map();
  const add = (e, n, k) => { score.set(e, (score.get(e) || 0) + n); if (!about.has(e)) about.set(e, k); };
  mine.forEach(([ws, n], k) => allEpisodes.forEach((e) => { if (e.audio && ws.some((w) => has(e.title, w))) add(e, n, k); }));
  // learn from the choices made by hand for other tours that share a place or heading word
  for (const o of tours) {
    if (o === t || (o.id && o.id === t.id) || !Array.isArray(o.episodes) || !o.episodes.length) continue;
    const theirs = topics(o, places, groups).filter(([, n]) => n === 5).flatMap(([ws]) => ws.map(norm));
    const k = mine.findIndex(([ws, n]) => n === 5 && ws.some((w) => theirs.includes(norm(w))));
    if (k >= 0) listed(o).forEach((e) => add(e, 4, k));
  }
  // take turns between the tour's topics, best and (within a series) earliest episode first
  const piles = mine.map((_, k) => [...score.keys()].filter((e) => about.get(e) === k).sort((a, b) => score.get(b) - score.get(a) || (a.n || 0) - (b.n || 0)));
  const out = []; // places and heading words first; the country only fills what is left
  for (const level of [5, 3]) { const ps = piles.filter((_, k) => mine[k][1] === level);
    while (out.length < MOST && ps.some((p) => p.length)) for (const p of ps) if (p.length && out.length < MOST) out.push(p.shift()); }
  return out;
}

// The episodes a tour shows: its own list ([] = none), otherwise the automatic choice
const listed = (t) => t.episodes.map(findEpisode).filter((e) => e && e.audio);
export const tourEpisodes = (t, all) => (Array.isArray(t.episodes) ? listed(t) : suggestEpisodes(t, all));
