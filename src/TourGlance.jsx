// The summary strip at the top of a tour page.
// It is filled in on the admin page: a tour > Advanced options. A strip box with nothing in it is left out.
// It only shows when Advanced options is ticked (advanced: true), so an unticked tour is a regular tour page.
import { LABEL, dates, today } from "./ui.jsx";

const nights = (t) => Math.round((new Date(t.end + "T12:00:00") - new Date(t.start + "T12:00:00")) / 864e5);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
export const hasGlance = (t) => !!t.advanced && !!t.glance && ["itinerary", "price", "places"].some((k) => t.glance[k]);
// "Open" follows the tour's status, so a sold-out tour never says Open
export const room = (t) => { const p = (t.glance || {}).places; return p && t.status !== "open" && /^open$/i.test(p.trim()) ? LABEL[t.status] || p : p; };
// "Early bird pricing available" shows while it is ticked and, if it has a last day, until that day has passed
export const earlyBird = (g) => !!g.earlyBird && (!g.earlyBirdUntil || g.earlyBirdUntil >= today());

export function Glance({ t }) {
  const g = t.glance || {}, n = t.start && t.end ? nights(t) : 0, priv = t.status === "private";
  const boxes = [["Dates", t.start && t.end ? dates(t) : "", n > 0 ? `${plural(n + 1, "day")}, ${plural(n, "night")}` : ""], ["Itinerary", g.itinerary],
    ["Price", priv ? "" : g.price, g.priceNote, earlyBird(g) && "Early bird pricing available"], ["Availability", priv ? "" : room(t)]].filter(([, v]) => v);
  return <dl className="glance" style={{ "--n": boxes.length }}>{boxes.map(([k, v, small, gold]) => <div key={k}><dt>{k}</dt>
    <dd><b className="serif">{v}</b>{gold && <em>{gold}</em>}{small && <span>{small}</span>}</dd></div>)}</dl>;
}
