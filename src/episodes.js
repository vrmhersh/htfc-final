// Links tours to podcast episodes. A tour's  "episodes": [201, 196]  lists episode numbers, in the order to show them.
// (Two old numbers were used twice in the feed; those episodes are listed by their Podbean link instead.)
import feed from "./content/episodes.json" with { type: "json" };

export const allEpisodes = feed.episodes || [];
const seen = {}; allEpisodes.forEach((e) => { if (e.n) seen[e.n] = (seen[e.n] || 0) + 1; });
export const episodeId = (e) => (e.n && seen[e.n] === 1 ? e.n : e.link);
export const findEpisode = (id) => allEpisodes.find((e) => episodeId(e) === id || e.link === id);
export const tourEpisodes = (t) => (Array.isArray(t.episodes) ? t.episodes : []).map(findEpisode).filter((e) => e && e.audio);
