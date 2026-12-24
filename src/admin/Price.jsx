// The "Price" section of a tour, under its description. The switch turns the price off altogether (what was typed is kept). The early bird price takes itself off the tour page after its last day.
import { AlertTriangle } from "lucide-react";
import { Cost, earlyBird, longDay } from "../TourGlance.jsx";
import { DatePick, Field } from "./bits.jsx";

export function Price({ t, change }) {
  const c = t.cost || {}, on = !!c.earlyBird, ended = on && !earlyBird(c), priv = t.status === "private";
  const set = (f) => change((cur) => ({ cost: { ...(cur.cost || {}), ...f } }));
  const show = !!t.cost && !c.off;
  return (<section className={`asec aprcsec${show ? "" : " off"}`}>
    <div className="aswhead"><h3>Price</h3>
      <button type="button" role="switch" aria-checked={show} aria-label="Show a price for this tour" className="aswitch" onClick={() => set({ off: show })}><span>{show ? "On" : "Off"}</span><i /></button></div>
    {!show ? <p className="anote">No price is shown for this tour.{c.price ? " What you typed is kept for when you switch it back on." : ""}</p> : <>
    <p className="anote">{priv ? "This is a private tour, so its price is not shown on the website." : "Shown at the end of the description, and in the summary strip if this tour has one."}</p>
    <div className="agrid">
      <Field label="Price"><input value={c.price || ""} placeholder="e.g. $2,180 per person" onChange={(e) => set({ price: e.target.value })} /></Field>
      <Field label="Extra details (optional)" hint="Such as the room, flights and single supplement" wide><input value={c.extra || ""} placeholder="e.g. Twin room, flights not included. Single supplement $445" onChange={(e) => set({ extra: e.target.value })} /></Field>
    </div>
    <label className="acheck"><input type="checkbox" checked={on} onChange={(e) => set({ earlyBird: e.target.checked })} /> This tour has an early bird price</label>
    {on && <div className="agrid aearly">
      <Field label="Early bird price"><input value={c.earlyPrice || ""} placeholder="e.g. $2,060 per person" onChange={(e) => set({ earlyPrice: e.target.value })} /></Field>
      <Field label="Last day of the early bird" hint={ended ? "" : c.earlyUntil ? "After this day the early bird price disappears from the website by itself." : "Choose a day, and the early bird price will disappear by itself afterwards."}>
        <DatePick label="Last day of the early bird" value={c.earlyUntil || ""} onChange={(earlyUntil) => set({ earlyUntil })} /></Field>
    </div>}
    {ended && <div className="abox bad"><AlertTriangle size={18} /><div>The early bird ended on {longDay(c.earlyUntil)}, so it is no longer shown on the website. If you have extended it, choose a new last day.</div></div>}
    {!priv && (c.price || (on && !ended)) && <div className="aprev"><span>How it will look</span><Cost t={t} /></div>}
    </>}
  </section>);
}
