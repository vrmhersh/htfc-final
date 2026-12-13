// Talking to the saving program (api/admin.js) and preparing photos before they are uploaded.
import { commonsImg } from "../match.js";

export async function call(action, { method = "GET", body, query = "" } = {}) {
  let r;
  try {
    r = await fetch(`/api/admin?action=${action}${query}`, {
      method, credentials: "same-origin",
      headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw Object.assign(new Error("Could not reach the website. Check your internet connection and try again."), { status: 0 }); }
  let data = {}; try { data = await r.json(); } catch { /* not JSON */ }
  if (!r.ok) {
    const msg = data.error || (r.status === 404 ? "The admin page's saving program is not running on this copy of the website." : `Something went wrong (${r.status}).`);
    throw Object.assign(new Error(msg), { status: r.status, data });
  }
  return data;
}

// Shrinks a photo in the browser (longest side 1800 pixels) and turns it into a small WebP (or JPEG on older Safari).
export async function shrink(file, max = 1800) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { throw new Error(`"${file.name}" could not be opened. Please use a JPG, PNG or WebP photo (iPhone HEIC photos: export as JPG first).`); }
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const asBlob = (type, q) => new Promise((ok) => c.toBlob(ok, type, q));
  let blob = await asBlob("image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await asBlob("image/jpeg", 0.85);
  const dataUrl = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(blob); });
  return { dataUrl, preview: URL.createObjectURL(blob), width: c.width, height: c.height };
}

export async function uploadPhoto(file) {
  const { dataUrl, preview } = await shrink(file);
  const up = await call("upload", { method: "POST", body: { name: file.name, data: dataUrl } });
  return { ...up, preview }; // { path, blob, src, preview }
}

/* ---------- little helpers shared by the tabs ---------- */
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const slug = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export const move = (list, i, d) => { const j = i + d; if (j < 0 || j >= list.length) return list; const out = [...list]; [out[i], out[j]] = [out[j], out[i]]; return out; };

// Where to show a picture from: your own upload ({img}) or the picture library ({file} from Wikimedia Commons)
export function picSrc(p, pictures, width = 480) {
  if (p.img) return p.img;
  const f = ((pictures && pictures.files) || {})[p.file];
  return (f && f.src) || commonsImg(p.file, width);
}

// The pictures a place shows now: its chosen ones, otherwise the ones the Save pictures job found (some may be skipped)
export function placePics(place, pictures) {
  if (place.pictures && place.pictures.length) return place.pictures.map((p, i) => ({ ...p, kind: "chosen", i }));
  const skip = (place.skip || []).map((f) => f.replace(/_/g, " ").toLowerCase());
  return (((pictures && pictures.auto) || {})[place.key] || []).map((p) => ({ ...p, kind: "auto", skipped: skip.includes(p.file.replace(/_/g, " ").toLowerCase()) }));
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function niceDates(t) {
  if (!t.start) return "No dates yet";
  const d = (s) => { const x = new Date(s + "T12:00:00"); return `${x.getDate()} ${MON[x.getMonth()]} ${x.getFullYear()}`; };
  return t.end && t.end !== t.start ? `${d(t.start)} – ${d(t.end)}` : d(t.start);
}
export function length(t) {
  if (!t.start || !t.end) return "";
  const days = Math.round((new Date(t.end + "T12:00:00") - new Date(t.start + "T12:00:00")) / 864e5) + 1;
  if (days < 1) return "";
  return days === 1 ? "1 day" : `${days} days · ${days - 1} night${days === 2 ? "" : "s"}`;
}
