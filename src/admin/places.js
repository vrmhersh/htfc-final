// Changes to the places list (places.json), used by both the Tours and the Places tabs.
import { placePics, slug } from "./api.js";

const same = (a, b) => a.replace(/_/g, " ").toLowerCase() === b.replace(/_/g, " ").toLowerCase();
const edit = (data, key, fn) => ({ ...data, places: data.places.map((p) => (p.key === key ? fn({ ...p }) : p)) });
const tidy = (p) => { if (p.skip && !p.skip.length) delete p.skip; if (p.pictures && !p.pictures.length) delete p.pictures; return p; };

export const skipPic = (data, key, file) => edit(data, key, (p) => ({ ...p, skip: [...(p.skip || []), file] }));
export const unskipPic = (data, key, file) => edit(data, key, (p) => tidy({ ...p, skip: (p.skip || []).filter((f) => !same(f, file)) }));
// Removing the last chosen picture hands the place back to the automatic picture finder
export const removePic = (data, key, i) => edit(data, key, (p) => tidy({ ...p, pictures: p.pictures.filter((_, k) => k !== i) }));
export const movePic = (data, key, i, d) => edit(data, key, (p) => {
  const list = [...p.pictures]; const j = i + d; if (j < 0 || j >= list.length) return p;
  [list[i], list[j]] = [list[j], list[i]]; return { ...p, pictures: list };
});
// Move a picture left or right among the ones shown (automatic pictures become the place's chosen pictures, in the new order)
export const reorderPic = (data, key, j, d, pictures) => edit(data, key, (p) => {
  const list = placePics(p, pictures).filter((x) => !x.skipped).map(({ file, img, caption, by }) => (img ? { img, caption } : { file, caption, ...(by ? { by } : {}) }));
  const k = j + d; if (k < 0 || k >= list.length) return p;
  [list[j], list[k]] = [list[k], list[j]];
  const out = { ...p, pictures: list }; delete out.skip; return out;
});
export const captionPic = (data, key, i, caption) => edit(data, key, (p) => ({ ...p, pictures: p.pictures.map((x, k) => (k === i ? { ...x, caption } : x)) }));
// Your own photo goes first; the automatic pictures you have not skipped are kept after it
export const addOwnPic = (data, key, pic, pictures) => edit(data, key, (p) => {
  const now = placePics(p, pictures).filter((x) => !x.skipped).map(({ file, img, caption, by }) => (img ? { img, caption } : { file, caption, ...(by ? { by } : {}) }));
  const out = { ...p, pictures: [{ ...pic, caption: pic.caption || p.name }, ...now] }; delete out.skip; return out;
});
export const changePlace = (data, key, fields) => edit(data, key, (p) => tidy({ ...p, ...fields }));

export function newPlace(data, { name, country, words, search }) {
  let key = slug(name) || "place"; const base = key; let n = 2;
  while (data.places.some((p) => p.key === key)) key = `${base}-${n++}`;
  const match = [...new Set([name, ...(words || [])].map((w) => w.trim().toLowerCase()).filter(Boolean))];
  const place = { key, name: name.trim(), country: (country || "").trim(), match, ...(search && search.trim() ? { search: search.trim() } : {}) };
  // keep places of the same country together
  const at = data.places.map((p) => p.country).lastIndexOf(place.country);
  const places = [...data.places]; places.splice(at >= 0 ? at + 1 : places.length, 0, place);
  return { data: { ...data, places }, key };
}

export function deletePlace(data, key) {
  return { ...data, places: data.places.filter((p) => p.key !== key),
    groups: data.groups.map((g) => ({ ...g, places: g.places.filter((k) => k !== key) })) };
}
