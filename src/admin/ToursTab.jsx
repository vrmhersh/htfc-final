// The Tours tab: a list of tours on the left, the chosen tour's details on the right.
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Copy, ExternalLink, Plus, Star, Trash2, X } from "lucide-react";
import { site } from "../content/site.js";
import { placesFor } from "../match.js";
import { Field, IconBtn, Paragraphs, PhotoDrop, PlacePictures, Thumb, useAdmin } from "./bits.jsx";
import { length, niceDates, placePics, slug } from "./api.js";
import { newPlace, removePic, reorderPic, skipPic, unskipPic } from "./places.js";
import { NewPlaceForm } from "./PlacesTab.jsx";

const STATUS = [["open", "Open"], ["soldout", "Sold out"], ["waitlist", "Waiting list"], ["private", "Private"]];
const PRICE_LABELS = ["Per person", "Single supplement", "Deposit", "Child"];
const today = () => new Date().toISOString().slice(0, 10);
let counter = 0; export const tourKey = () => `t${++counter}`;

// What must be fixed before tours can be saved, per tour
export function tourProblems(tours) {
  const seen = {};
  return tours.map((t) => {
    const out = [];
    if (!(t.title || "").trim()) out.push("Add a heading.");
    if (!t.id) out.push("Add a web address.");
    else if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(t.id)) out.push("The web address may only use letters, numbers and hyphens.");
    else if (seen[t.id.toLowerCase()]) out.push(`Another tour already uses the web address "${t.id}".`);
    else seen[t.id.toLowerCase()] = true;
    if (!t.start || !t.end) out.push("Add the start and end dates.");
    else if (t.end < t.start) out.push("The end date is before the start date.");
    return out;
  });
}

// Leave optional boxes out of the file when they are empty
function tidy(t) {
  const out = { ...t };
  for (const k of ["note", "summary", "leaders", "image", "price", "flights"]) if (!out[k] || !String(out[k]).trim()) delete out[k];
  for (const k of ["prices", "gallery"]) if (Array.isArray(out[k]) && !out[k].length) delete out[k];
  if (!out.hidden) delete out.hidden; if (!out.priceOnRequest) delete out.priceOnRequest;
  if (!Array.isArray(out.details)) out.details = [];
  return out;
}
const autoId = (t, tours) => {
  const base = [slug(t.title), t.start ? t.start.slice(0, 4) : ""].filter(Boolean).join("-");
  let id = base, n = 2; while (id && tours.some((x) => x !== t && x.id && x.id.toLowerCase() === id)) id = `${base}-${n++}`;
  return id;
};

export default function ToursTab({ tours, setTours, publishedIds, placesData, setPlacesData, problems }) {
  const [sel, setSel] = useState(() => ([...tours].sort((a, b) => (a.start || "").localeCompare(b.start || "")).find((t) => t.end >= today() && !t.hidden) || tours[0] || {})._k);
  const i = tours.findIndex((t) => t._k === sel);
  const groups = useMemo(() => {
    const idx = tours.map((t, k) => k).sort((a, b) => (tours[a].start || "9").localeCompare(tours[b].start || "9"));
    return [
      ["Upcoming", idx.filter((k) => !tours[k].hidden && (!tours[k].end || tours[k].end >= today()))],
      ["Hidden (drafts)", idx.filter((k) => tours[k].hidden)],
      ["Past", idx.filter((k) => !tours[k].hidden && tours[k].end && tours[k].end < today()).reverse()],
    ].filter(([, l]) => l.length);
  }, [tours]);

  // fields can be an object, or a function of the tour as it is now (for changes that arrive later, e.g. uploads)
  const change = (k, fields) => setTours((ts) => ts.map((t) => {
    if (t._k !== k) return t;
    if (typeof fields === "function") fields = fields(t);
    const next = tidy({ ...t, ...fields });
    if (next._auto && ("title" in fields || "start" in fields)) next.id = autoId(next, ts);
    return next;
  }));
  const add = (t) => { setTours((ts) => [...ts, t]); setSel(t._k); setTimeout(() => (innerWidth < 960 ? document.querySelector(".aedit")?.scrollIntoView({ behavior: "smooth" }) : window.scrollTo({ top: 0, behavior: "smooth" })), 50); };
  const newTour = () => add({ _k: tourKey(), _auto: true, id: "", title: "", start: "", end: "", status: "open", details: [] });

  return (<div className="atours">
    <aside className="alist">
      <button type="button" className="abtn gold" onClick={newTour}><Plus size={18} /> New tour</button>
      {groups.map(([name, list]) => <div key={name}><h3>{name}</h3><ul>
        {list.map((k) => { const t = tours[k]; return <li key={t._k}>
          <button type="button" className={t._k === sel ? "on" : ""} onClick={() => { setSel(t._k); if (innerWidth < 960) setTimeout(() => document.querySelector(".aedit")?.scrollIntoView({ behavior: "smooth" }), 50); }}>
            <span className="tl">{t.title || "(no heading yet)"} {problems[k].length > 0 && <AlertTriangle size={15} className="warn" aria-label="Needs fixing" />}</span>
            <span className="td">{niceDates(t)}{t.status !== "open" && ` · ${STATUS.find((s) => s[0] === t.status)?.[1] || t.status}`}</span>
          </button></li>; })}
      </ul></div>)}
    </aside>
    {i >= 0 ? <TourEditor key={sel} t={tours[i]} problems={problems[i]} published={publishedIds.includes(tours[i].id)} all={tours}
      change={(f) => change(sel, f)} placesData={placesData} setPlacesData={setPlacesData}
      duplicate={() => { const { _k, ...rest } = tours[i]; add({ ...JSON.parse(JSON.stringify(rest)), _k: tourKey(), _auto: true, title: `${rest.title} (copy)`, id: autoId({ ...rest, title: `${rest.title} copy` }, tours) }); }}
      remove={() => { setTours((ts) => ts.filter((t) => t._k !== sel)); setSel(tours.find((t) => t._k !== sel)?._k); }} />
      : <div className="aedit"><p>Choose a tour on the left, or press <b>New tour</b>.</p></div>}
  </div>);
}

function TourEditor({ t, problems, published, all, change, duplicate, remove, placesData, setPlacesData }) {
  const { pictures } = useAdmin();
  const [sure, setSure] = useState(false); const [editId, setEditId] = useState(false); const [adding, setAdding] = useState(false); const [pick, setPick] = useState(false);
  const priv = t.status === "private";
  const leaders = [...new Set(all.map((x) => x.leaders).filter(Boolean))];
  const host = site.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const dateErr = t.start && t.end && t.end < t.start ? "The end date is before the start date." : "";

  // places and their pictures
  const mode = Array.isArray(t.places) ? (t.places.length || pick ? "choose" : "none") : "auto";
  const shown = placesFor(t, placesData.places, placesData.groups);
  const setMode = (m) => { setPick(m === "choose"); change({ places: m === "auto" ? undefined : m === "none" ? [] : shown.map((p) => p.key) }); };
  const chosen = Array.isArray(t.places) ? t.places : [];
  const moveChosen = (k, d) => { const out = [...chosen]; const j = k + d; [out[k], out[j]] = [out[j], out[k]]; change({ places: out }); };

  const gallery = (t.gallery || []).map((g) => (typeof g === "string" ? { img: g } : g));
  const setGallery = (list) => change({ gallery: list.map((g) => Object.fromEntries(Object.entries(g).filter(([k, v]) => k === "img" || (v && String(v).trim())))) });
  const lines = t.prices || [];
  const setLine = (k, f) => change({ prices: lines.map((l, j) => (j === k ? { ...l, ...f } : l)) });

  return (<div className="aedit">
    <div className="ahead">
      <h2>{t.title || "New tour"}</h2>
      <div className="aacts">
        {published && !t.hidden && <a className="abtn small ghost" href={`/tours/${t.id}`} target="_blank" rel="noopener"><ExternalLink size={16} /> View on website</a>}
        <button type="button" className="abtn small ghost" onClick={duplicate}><Copy size={16} /> Duplicate</button>
        {sure ? <span className="asure">Delete this tour? <button type="button" className="abtn small danger" onClick={remove}>Yes, delete</button>
          <button type="button" className="abtn small ghost" onClick={() => setSure(false)}>Keep it</button></span>
          : <button type="button" className="abtn small ghost danger" onClick={() => setSure(true)}><Trash2 size={16} /> Delete</button>}
      </div>
    </div>
    {problems.length > 0 && <div className="abox bad"><AlertTriangle size={18} /><div><b>Fix before saving:</b> {problems.join(" ")}</div></div>}

    <section className="asec"><h3>Heading and dates</h3>
      <div className="agrid">
        <Field label="Heading" wide error={!t.title && problems.length ? "Add a heading." : ""}>
          <input value={t.title} placeholder="e.g. Vienna, or Paris & Beyond" onChange={(e) => change({ title: e.target.value })} /></Field>
        <Field label="Small label (optional)" hint='Shown beside the heading, e.g. "With Hatzola USA"'>
          <input value={t.note || ""} onChange={(e) => change({ note: e.target.value })} /></Field>
        <Field label="Accompanied by (optional)">
          <input value={t.leaders || ""} list="aleaders" placeholder="e.g. Rabbi Aubrey Hersh" onChange={(e) => change({ leaders: e.target.value })} />
          <datalist id="aleaders">{leaders.map((l) => <option key={l} value={l} />)}</datalist></Field>
        <Field label="Start date"><input type="date" value={t.start} onChange={(e) => change({ start: e.target.value, ...(!t.end || t.end < e.target.value ? { end: e.target.value } : {}) })} /></Field>
        <Field label="End date" error={dateErr} hint={length(t)}><input type="date" value={t.end} min={t.start || undefined} onChange={(e) => change({ end: e.target.value })} /></Field>
        <Field label="Web address" wide hint={t._auto ? "Made from the heading and year. You can change it." : published ? "Changing it breaks links people have already shared." : ""}>
          {t._auto || editId || !published
            ? <div className="aurl"><span>{host}/tours/</span><input value={t.id} onChange={(e) => change({ id: e.target.value.replace(/\s+/g, "-"), _auto: false })} /></div>
            : <div className="aurl"><span>{host}/tours/<b>{t.id}</b></span><button type="button" className="alink" onClick={() => setEditId(true)}>Change</button></div>}
        </Field>
      </div>
    </section>

    <section className="asec"><h3>Status</h3>
      <div className="aseg" role="radiogroup" aria-label="Status">
        {STATUS.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={t.status === v} className={t.status === v ? "on" : ""} onClick={() => change({ status: v })}>{l}</button>)}
      </div>
      <label className="acheck"><input type="checkbox" checked={!!t.hidden} onChange={(e) => change({ hidden: e.target.checked })} /> Hide this tour from the website (keep it as a draft)</label>
      {priv && <p className="anote">Private tours show the shared private picture and the sentence about future open tours (set in site.js), so the description, price and photos below are not shown.</p>}
    </section>

    {!priv && <>
      <section className="asec"><h3>Description</h3>
        <Field label="One-line summary" hint="Shown in large type at the top of the tour page.">
          <textarea rows={2} value={t.summary || ""} onChange={(e) => change({ summary: e.target.value })} /></Field>
        <Field label="Details"><Paragraphs value={t.details || []} onChange={(details) => change({ details })} /></Field>
      </section>

      <section className="asec"><h3>Price</h3>
        <label className="acheck"><input type="checkbox" checked={!!t.priceOnRequest} onChange={(e) => change({ priceOnRequest: e.target.checked })} /> Price on request</label>
        {!t.priceOnRequest && <>
          {t.price && !lines.length && <Field label="Price (written as one sentence)" hint="You can keep this, or switch to separate lines.">
            <textarea rows={2} value={t.price} onChange={(e) => change({ price: e.target.value })} />
            <button type="button" className="abtn small" onClick={() => change({ price: "", prices: [{ label: "Per person", amount: "" }] })}>Use separate price lines instead</button></Field>}
          {lines.map((l, k) => { const other = !PRICE_LABELS.includes(l.label); return <div key={k} className="aprice">
            <select value={other ? "" : l.label} onChange={(e) => setLine(k, { label: e.target.value })} aria-label="Price for">
              {PRICE_LABELS.map((p) => <option key={p}>{p}</option>)}<option value="">Something else</option></select>
            {other && <input value={l.label} placeholder="What is it for? (optional)" onChange={(e) => setLine(k, { label: e.target.value })} aria-label="What the price is for" />}
            <input value={l.amount} placeholder="e.g. $2,085" onChange={(e) => setLine(k, { amount: e.target.value })} aria-label="Amount" />
            <IconBtn label="Remove this line" className="danger" onClick={() => change({ prices: lines.filter((_, j) => j !== k) })}><X size={16} /></IconBtn>
          </div>; })}
          {(lines.length > 0 || !t.price) && <button type="button" className="abtn small" onClick={() => change({ prices: [...lines, { label: lines.length ? "Single supplement" : "Per person", amount: "" }] })}><Plus size={16} /> Add a price line</button>}
          <Field label="Flights"><select value={t.flights || ""} onChange={(e) => change({ flights: e.target.value })}>
            <option value="">Don't mention flights</option><option value="included">Flights included</option><option value="not included">Flights not included</option></select></Field>
        </>}
      </section>

      <section className="asec"><h3>Places and their pictures</h3>
        <p className="anote">The places' pictures make the slideshow behind the heading and the "Where we go" pictures. Skip a picture you don't like: pictures that were found automatically are replaced after you save. Use the arrows to change the order: the first picture of the first place is the one on the Tours page card (unless you star one of your own photos below). Changes to a place's pictures apply to every tour that visits it.</p>
        <div className="aseg small" role="radiogroup" aria-label="How places are chosen">
          {[["auto", "Find them from the heading and description"], ["choose", "Choose them myself"], ["none", "No place pictures"]].map(([v, l]) =>
            <button key={v} type="button" role="radio" aria-checked={mode === v} className={mode === v ? "on" : ""} onClick={() => setMode(v)}>{l}</button>)}
        </div>
        {mode === "auto" && !shown.length && <p className="anote">No places found yet. Mention a place by name in the heading or description, or choose them yourself.</p>}
        {mode !== "none" && <ul className="aplaces">{shown.map((p, k) => <li key={p.key}>
          <div className="aphead"><b>{p.name}</b>{p.country && <span className="muted"> · {p.country}</span>}
            {mode === "choose" && <span className="tools">
              <IconBtn label="Earlier" onClick={() => moveChosen(k, -1)} disabled={k === 0}><ArrowLeft size={15} /></IconBtn>
              <IconBtn label="Later" onClick={() => moveChosen(k, 1)} disabled={k === shown.length - 1}><ArrowRight size={15} /></IconBtn>
              <IconBtn label={`Take ${p.name} off this tour`} className="danger" onClick={() => change({ places: chosen.filter((x) => x !== p.key) })}><X size={15} /></IconBtn></span>}
          </div>
          <PlacePictures small place={p} pics={placePics(p, pictures)} cardTag={k === 0 && !t.image}
            onMove={(j, d) => setPlacesData((dd) => reorderPic(dd, p.key, j, d, pictures))}
            onSkip={(f) => setPlacesData((d) => skipPic(d, p.key, f))} onUnskip={(f) => setPlacesData((d) => unskipPic(d, p.key, f))}
            onRemove={(n) => setPlacesData((d) => removePic(d, p.key, n))} />
        </li>)}</ul>}
        {mode === "choose" && <div className="aaddplace">
          <select value="" onChange={(e) => e.target.value && change({ places: [...chosen, e.target.value] })} aria-label="Add a place">
            <option value="">Add a place from the list…</option>
            {[...new Set(placesData.places.map((p) => p.country || "Other"))].map((c) => <optgroup key={c} label={c}>
              {placesData.places.filter((p) => (p.country || "Other") === c && !chosen.includes(p.key)).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
            </optgroup>)}
          </select>
          {!adding && <button type="button" className="abtn small" onClick={() => setAdding(true)}><Plus size={16} /> A place that isn't in the list</button>}
        </div>}
        {mode === "choose" && adding && <NewPlaceForm countries={[...new Set(placesData.places.map((p) => p.country).filter(Boolean))]} onCancel={() => setAdding(false)}
          onAdd={(f) => { const r = newPlace(placesData, f); setPlacesData(r.data); change((cur) => ({ places: [...(cur.places || []), r.key] })); setAdding(false); }} />}
      </section>

      <section className="asec"><h3>Your own photos</h3>
        <p className="anote">Shown on the tour page with the other place pictures, with a gold place name and a caption if you add them. Press the star to make one the big banner picture behind the heading and the picture on the Tours page card, instead of the place pictures.</p>
        {t.image && !gallery.some((g) => g.img === t.image) && <div className="abanner"><Thumb p={{ img: t.image }} /><span>Banner picture</span>
          <button type="button" className="askip" onClick={() => change({ image: "" })}><X size={14} /> Stop using it</button></div>}
        {gallery.length > 0 && <ul className="apics">{gallery.map((g, k) => <li key={g.img + k}>
          <Thumb p={g} alt={g.caption || ""} />
          {t.image === g.img && <span className="atag gold">Banner</span>}
          <input className="acap" value={g.place || ""} list="aplacenames" placeholder="Place name (gold, optional)" onChange={(e) => setGallery(gallery.map((x, j) => (j === k ? { ...x, place: e.target.value } : x)))} aria-label="Place name" />
          <input className="acap" value={g.caption || ""} placeholder="Caption (optional)" onChange={(e) => setGallery(gallery.map((x, j) => (j === k ? { ...x, caption: e.target.value } : x)))} aria-label="Caption" />
          <div className="tools">
            <IconBtn label="Move left" onClick={() => setGallery(gallery.map((x, j) => (j === k - 1 ? gallery[k] : j === k ? gallery[k - 1] : x)))} disabled={k === 0}><ArrowLeft size={15} /></IconBtn>
            <IconBtn label="Move right" onClick={() => setGallery(gallery.map((x, j) => (j === k + 1 ? gallery[k] : j === k ? gallery[k + 1] : x)))} disabled={k === gallery.length - 1}><ArrowRight size={15} /></IconBtn>
            <IconBtn label={t.image === g.img ? "Stop using as banner" : "Use as banner"} className={t.image === g.img ? "on" : ""} onClick={() => change({ image: t.image === g.img ? "" : g.img })}><Star size={15} /></IconBtn>
            <IconBtn label="Remove photo" className="danger" onClick={() => change({ gallery: gallery.filter((_, j) => j !== k), ...(t.image === g.img ? { image: "" } : {}) })}><Trash2 size={15} /></IconBtn>
          </div>
        </li>)}</ul>}
        <datalist id="aplacenames">{placesData.places.map((p) => <option key={p.key} value={p.name} />)}</datalist>
        <PhotoDrop onAdd={(g) => change((cur) => ({ gallery: [...(cur.gallery || []), g] }))} />
      </section>
    </>}
  </div>);
}
