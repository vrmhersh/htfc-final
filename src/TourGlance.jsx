// The summary strip at the top of a tour page, and the price at the end of its description.
// It is filled in on the admin page: a tour > Summary strip. A strip box with nothing in it is left out.
// It only shows when Summary strip is ticked (advanced: true), so an unticked tour is a regular tour page.
import { LABEL, dates, today } from "./ui.jsx";

const nights = (t) => Math.round((new Date(t.end + "T12:00:00") - new Date(t.start + "T12:00:00")) / 864e5);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
// the price, unless it is switched off on the admin page (off: true keeps what was typed, but shows none of it)
const costOf = (t) => (t.cost && !t.cost.off ? t.cost : {});
export const hasGlance = (t) => !!t.advanced && (["itinerary", "places"].some((k) => (t.glance || {})[k]) || (!!costOf(t).price && t.status !== "private"));
// "Open" follows the tour's status, so a sold-out tour never says Open
export const room = (t) => { const p = (t.glance || {}).places; return p && t.status !== "open" && /^open$/i.test(p.trim()) ? LABEL[t.status] || p : p; };
// The early bird shows while it is ticked and, if it has a last day, until that day has passed (checked each time the page opens)
export const earlyBird = (c) => !!c.earlyBird && (!c.earlyUntil || c.earlyUntil >= today());
export const longDay = (d) => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function Cost({ t }) {
  const c = costOf(t), early = earlyBird(c) && c.earlyPrice;
  if (t.status === "private" || (!c.price && !early)) return null;
  return (<div className="cost">
    {early && <p className="early"><b>Early bird price:</b> {c.earlyPrice}{c.earlyUntil && `, until ${longDay(c.earlyUntil)}`}</p>}
    {c.price && <p><b>Price:</b> {c.price}</p>}
    {c.extra && <p className="xtra">{c.extra}</p>}
  </div>);
}

export function Glance({ t }) {
  const g = t.glance || {}, c = costOf(t), n = t.start && t.end ? nights(t) : 0, priv = t.status === "private";
  const boxes = [["Dates", t.start && t.end ? dates(t) : "", n > 0 ? `${plural(n + 1, "day")}, ${plural(n, "night")}` : ""], ["Itinerary", g.itinerary],
    ["Price", priv ? "" : c.price, c.extra, earlyBird(c) && "Early bird pricing available"], ["Availability", priv ? "" : room(t)]].filter(([, v]) => v);
  return <dl className="glance" style={{ "--n": boxes.length }}>{boxes.map(([k, v, small, gold]) => <div key={k}><dt>{k}</dt>
    <dd><b className="serif">{v}</b>{gold && <em>{gold}</em>}{small && <span>{small}</span>}</dd></div>)}</dl>;
}
