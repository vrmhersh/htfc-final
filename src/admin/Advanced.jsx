// "Advanced options" at the bottom of a tour: one tick box. Unticked, the tour page is a regular one and nothing here is used.
// Ticked, the summary strip opens up. The description itself is never changed or moved.
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Glance, hasGlance } from "../TourGlance.jsx";
import { detect } from "./detect.js";
import { Field } from "./bits.jsx";

export function Advanced({ t, change, places }) {
  const [read, setRead] = useState(false); const g = t.glance || {}, on = !!t.advanced;
  const set = (f) => change((cur) => ({ glance: { ...(cur.glance || {}), ...f } }));
  const fill = () => { // read the description; boxes you have already filled in are kept
    const f = detect(t, places); setRead(true);
    change((cur) => ({ advanced: true, glance: { ...f.glance, ...Object.fromEntries(Object.entries(cur.glance || {}).filter(([, v]) => v !== "")) }, ...(f.dates && !cur.start && !cur.end ? f.dates : {}) }));
  };
  // the first tick fills the boxes in; after that, what you typed is kept even while it is unticked
  const tick = (yes) => { if (!yes) { setRead(false); change({ advanced: false }); } else if (Object.values(g).some(Boolean)) change({ advanced: true }); else fill(); };
  const said = on ? detect(t, places).dates : null, kept = !on && t.glance;
  return (<section className={`asec aadv${on ? " open" : ""}`}>
    <label className="aadvtick"><input type="checkbox" checked={on} onChange={(e) => tick(e.target.checked)} />
      <span><b>Advanced options</b><small>{on ? "On: this tour has a summary strip. Untick to go back to a regular tour page."
        : kept ? "Off: this is a regular tour page. What you filled in before is kept, and comes back if you tick this." : "Off: this is a regular tour page. Tick to add a summary strip."}</small></span></label>
    {on && <div className="aadvin">
      <h3>Summary strip</h3>
      <p className="anote">{read && <b>Filled in from your description. Please check each box. </b>}Shown across the top of the tour page. The dates and the price come from the sections above. Empty a box to leave it out. Your description stays as it is.</p>
      {said && t.start && (said.start !== t.start || said.end !== t.end) && <div className="abox bad"><AlertTriangle size={18} /><div>The description gives different dates from the ones at the top of this tour. Please check which are right.</div></div>}
      <div className="agrid">
        <Field label="Itinerary" hint="Places or highlights, kept short" wide><input value={g.itinerary || ""} placeholder="e.g. Amsterdam, Leiden & The Hague" onChange={(e) => set({ itinerary: e.target.value })} /></Field>
        <Field label="Availability"><input value={g.places || ""} placeholder="e.g. Open, or Only 8 places left" onChange={(e) => set({ places: e.target.value })} /></Field>
      </div>
      {hasGlance(t) && <div className="aprev"><span>How it will look</span><Glance t={t} /></div>}
    </div>}
  </section>);
}
