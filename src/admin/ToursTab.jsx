// The Tours tab: a list of tours on the left, the chosen tour's details on the right.
import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Copy, ExternalLink, Plus, Star, Trash2, X } from "lucide-react";
import { site } from "../content/site.js";
import { placesFor } from "../match.js";
import { DatePick, Field, IconBtn, PhotoDrop, RichBox, PlacePictures, Thumb, useAdmin } from "./bits.jsx";
import { length, niceDates, placePics, slug } from "./api.js";
import { Advanced } from "./Advanced.jsx";
import { Price } from "./Price.jsx";
import { EpisodePicker } from "./EpisodePicker.jsx";
import { episodeId, suggestEpisodes } from "../episodes.js";
import { newPlace, removePic, reorderPic, skipPic, unskipPic } from "./places.js";
import { NewPlaceForm } from "./PlacesTab.jsx";

const STATUS = [["open", "Open"], ["soldout", "Sold out/Waiting list"], ["private", "Private"]];
const DETAILS_HINT = `For example:

Sunday 17th – Wednesday 20th May 2027.

Including Avignon, Arles and the magnificent shul in Marseille. To end, a private boat tour of the Calanques.

Accompanied by: Rabbi Aubrey Hersh & Rabbi Dr Akiva Tatz`;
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
  for (const k of ["note", "summary", "leaders", "image"]) if (!out[k] || !String(out[k]).trim()) delete out[k];
  if (Array.isArray(out.gallery) && !out.gallery.length) delete out.gallery;
  if (out.cost) { out.cost = Object.fromEntries(Object.entries(out.cost).filter(([, v]) => v)); if (!out.cost.earlyBird) { delete out.cost.earlyPrice; delete out.cost.earlyUntil; } if (out.cost.off && Object.keys(out.cost).length === 1) delete out.cost; } // an empty cost stays: the price is switched on, just not typed yet
  if (out.glance) { out.glance = Object.fromEntries(Object.entries(out.glance).filter(([, v]) => v)); if (!Object.keys(out.glance).length) delete out.glance; }
  if (!out.advanced) delete out.advanced;
  if (!out.hidden) delete out.hidden;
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
  const newTour = () => add({ _k: tourKey(), _auto: true, id: "", title: "", start: "", end: "", status: "open", details: [], cost: {} });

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
  const [sure, setSure] = useState(false); const [editId, setEditId] = useState(false); const [adding, setAdding] = useState(false); const openEnd = useRef(null);
  const priv = t.status === "private", status = t.status === "waitlist" ? "soldout" : t.status; // "waitlist" is an older word for the same thing
  const host = site.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const dateErr = t.start && t.end && t.end < t.start ? "The end date is before the start date." : "";

  // places and their pictures
  const mode = Array.isArray(t.places) ? (t.places.length ? "choose" : "none") : "auto";
  const shown = placesFor(t, placesData.places, placesData.groups);
  const setMode = (m) => change({ places: m === "auto" ? undefined : [] });
  const chosen = Array.isArray(t.places) ? t.places : [];
  const moveChosen = (k, d) => { const out = [...chosen]; const j = k + d; [out[k], out[j]] = [out[j], out[k]]; change({ places: out }); };

  const gallery = (t.gallery || []).map((g) => (typeof g === "string" ? { img: g } : g));
  const setGallery = (list) => change({ gallery: list.map((g) => Object.fromEntries(Object.entries(g).filter(([k, v]) => k === "img" || (v && String(v).trim())))) });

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

    <section className="asec"><h3>Dates and heading</h3>
      <div className="agrid">
        <Field label="Start date"><DatePick label="Start date" value={t.start} onChange={(start) => {
          const plus = (n) => { const d = new Date(start + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
          if (!t.end || t.end <= start) { // no end date yet (or it is now before the start): suggest 3 days later and open the end calendar
            change({ start, end: plus(3) }); setTimeout(() => openEnd.current && openEnd.current(), 60);
          } else if (t.start) { // moving the start moves the end too, keeping the same length
            change({ start, end: plus(Math.round((new Date(t.end + "T12:00:00") - new Date(t.start + "T12:00:00")) / 864e5)) });
          } else change({ start });
        }} /></Field>
        <Field label="End date" error={dateErr} hint={length(t)}><DatePick label="End date" value={t.end} from={t.start} min={t.start} openRef={openEnd} onChange={(end) => change({ end })} /></Field>
        <Field label="Heading" wide error={!t.title && problems.length ? "Add a heading." : ""}>
          <input value={t.title} placeholder="e.g. Vienna, or Paris & Beyond" onChange={(e) => change({ title: e.target.value })} /></Field>
        <Field label="Small label (optional)" hint='Shown beside the heading, e.g. "With Hatzola USA"'>
          <input value={t.note || ""} onChange={(e) => change({ note: e.target.value })} /></Field>
        <Field label="Web address" wide hint={t._auto ? "Made from the heading and year. You can change it." : published ? "Changing it breaks links people have already shared." : ""}>
          {t._auto || editId || !published
            ? <div className="aurl"><span>{host}/tours/</span><input value={t.id} onChange={(e) => change({ id: e.target.value.replace(/\s+/g, "-"), _auto: false })} /></div>
            : <div className="aurl"><span>{host}/tours/<b>{t.id}</b></span><button type="button" className="alink" onClick={() => setEditId(true)}>Change</button></div>}
        </Field>
      </div>
    </section>

    <section className="asec"><h3>Status</h3>
      <div className="aseg" role="radiogroup" aria-label="Status">
        {STATUS.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={status === v} className={status === v ? "on" : ""} onClick={() => change({ status: v })}>{l}</button>)}
      </div>
      <label className="acheck"><input type="checkbox" checked={!!t.hidden} onChange={(e) => change({ hidden: e.target.checked })} /> Hide this tour from the website (keep it as a draft)</label>
      {priv && <p className="anote">Private tours show their description, photos and podcast episodes as usual. Instead of the "Register your interest" card, visitors see a message that this is a private trip and how to arrange one. Leave out anything meant only for the group.</p>}
    </section>

    <>
      <section className="asec"><h3>Description</h3>
        <Field label="One-line summary" hint="Shown in large type at the top of the tour page.">
          <textarea rows={2} value={t.summary || ""} onChange={(e) => change({ summary: e.target.value })} /></Field>
        <Field label="Details"><RichBox value={t.details || []} onChange={(details) => change({ details })} placeholder={DETAILS_HINT} /></Field>
      </section>

      <Price t={t} change={change} />

      <section className="asec"><h3>Places and their pictures</h3>
        <p className="anote">The places' pictures make the slideshow behind the heading and the "Where we go" pictures. Skip a picture you don't like: pictures that were found automatically are replaced after you save. Use the arrows to change the order: the first picture of the first place is the one on the Tours page card (unless you star one of your own photos below). Changes to a place's pictures apply to every tour that visits it.</p>
        <div className="aseg small" role="radiogroup" aria-label="How places are chosen">
          {[["auto", "Find them from the heading and description"], ["none", "No place pictures"]].map(([v, l]) =>
            <button key={v} type="button" role="radio" aria-checked={mode === v} className={mode === v ? "on" : ""} onClick={() => setMode(v)}>{l}</button>)}
        </div>
        {mode === "choose" && <p className="anote"><b>This tour uses a list of places picked by hand.</b> You can still change the list here. Pressing one of the two buttons above replaces it.</p>}
        {mode === "auto" && !shown.length && <p className="anote">No places found yet. Mention a place by name in the heading or description, or add your own photos below.</p>}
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
        <p className="anote">Shown on the tour page with the other place pictures, with a gold place name and a caption if you add them. They also join the moving pictures behind the heading. Press the star to make one the first banner picture and the picture on the Tours page card.</p>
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

      <section className="asec"><h3>Podcast episodes</h3>
        <p className="anote">Episodes that go with this tour appear on its page as small players under "Listen before you travel". Two to four works best.</p>
        <EpisodePicker auto={!Array.isArray(t.episodes)} value={(Array.isArray(t.episodes) ? t.episodes : suggestEpisodes(t, { places: placesData.places, groups: placesData.groups, tours: all }).map(episodeId))}
          onChange={(episodes) => change({ episodes })} />
      </section>

      <Advanced t={t} change={change} places={placesData.places} />
    </>
  </div>);
}
