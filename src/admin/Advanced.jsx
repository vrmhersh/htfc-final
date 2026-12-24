// "Advanced options" at the bottom of a tour: one tick box. Unticked, the tour page is a regular one and nothing here is used.
// Ticked, the summary strip opens up. The description itself is never changed or moved.
import { useState } from "react";
import { AlertTriangle, Wand2 } from "lucide-react";
import { Glance, earlyBird, hasGlance } from "../TourGlance.jsx";
import { detect } from "./detect.js";
import { DatePick, Field } from "./bits.jsx";

export function Advanced({ t, change, places }) {
  const [read, setRead] = useState(false); const g = t.glance || {}, on = !!t.advanced;
  const set = (f) => change((cur) => ({ glance: { ...(cur.glance || {}), ...f } }));
  const fill = (extra) => { // read the description; boxes you have already filled in are kept
    const f = detect(t, places); setRead(true);
    change((cur) => ({ ...extra, glance: { ...f.glance, ...Object.fromEntries(Object.entries(cur.glance || {}).filter(([, v]) => v !== "")) }, ...(f.dates && !cur.start && !cur.end ? f.dates : {}) }));
  };
  // the first tick fills the boxes in; after that, what you typed is kept even while it is unticked
  const tick = (yes) => { if (!yes) { setRead(false); change({ advanced: false }); } else if (t.glance) change({ advanced: true }); else fill({ advanced: true }); };
  const said = on ? detect(t, places).dates : null, kept = !on && t.glance;
  return (<section className={`asec aadv${on ? " open" : ""}`}>
    <label className="aadvtick"><input type="checkbox" checked={on} onChange={(e) => tick(e.target.checked)} />
      <span><b>Advanced options</b><small>{on ? "On: this tour has a summary strip. Untick to go back to a regular tour page."
        : kept ? "Off: this is a regular tour page. What you filled in before is kept, and comes back if you tick this." : "Off: this is a regular tour page. Tick to add a summary strip."}</small></span></label>
    {on && <div className="aadvin">
      <h3>Summary strip</h3>
      <p className="anote">{read && <b>Filled in from your description. Please check each box. </b>}Shown across the top of the tour page. The dates come from the tour's own dates. Empty a box to leave it out. Your description stays as it is.</p>
      {said && t.start && (said.start !== t.start || said.end !== t.end) && <div className="abox bad"><AlertTriangle size={18} /><div>The description gives different dates from the ones at the top of this tour. Please check which are right.</div></div>}
      <div className="agrid">
        <Field label="Itinerary" hint="Places or highlights, kept short" wide><input value={g.itinerary || ""} placeholder="e.g. Amsterdam, Leiden & The Hague" onChange={(e) => set({ itinerary: e.target.value })} /></Field>
        <Field label="Price"><input value={g.price || ""} placeholder="e.g. $2,060 per person" onChange={(e) => set({ price: e.target.value })} /></Field>
        <Field label="Small print under the price"><input value={g.priceNote || ""} placeholder="e.g. Double room, flights not included" onChange={(e) => set({ priceNote: e.target.value })} /></Field>
        <Field label="Early bird"><label className="acheck"><input type="checkbox" checked={!!g.earlyBird} onChange={(e) => set({ earlyBird: e.target.checked })} /> Show "Early bird pricing available"</label></Field>
        {g.earlyBird ? <Field label="Last day of the early bird (optional)" hint={g.earlyBirdUntil ? (earlyBird(g) ? "The words disappear by themselves after this day." : "This day has passed, so the words are not showing.") : "Without a date, the words stay until you untick the box."}>
          <DatePick label="Last day of the early bird" value={g.earlyBirdUntil || ""} onChange={(earlyBirdUntil) => set({ earlyBirdUntil })} />
          {g.earlyBirdUntil && <button type="button" className="alink" onClick={() => set({ earlyBirdUntil: "" })}>No last day</button>}</Field> : <span />}
        <Field label="Availability"><input value={g.places || ""} placeholder="e.g. Open, or Only 8 places left" onChange={(e) => set({ places: e.target.value })} /></Field>
      </div>
      {hasGlance(t) && <div className="aprev"><span>How it will look</span><Glance t={t} /></div>}
      <div className="aacts"><button type="button" className="abtn small ghost" onClick={() => fill()}><Wand2 size={15} /> Fill in the empty boxes from the description</button></div>
    </div>}
  </section>);
}
