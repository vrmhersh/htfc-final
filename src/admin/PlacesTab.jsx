// The Places tab: the cities list (picture library). Each place's pictures are found automatically; skip any you don't want.
import { useMemo, useState } from "react";
import { MapPin, Plus, Search, Trash2, X } from "lucide-react";
import { placesFor } from "../match.js";
import { CommaInput, Field, IconBtn, PhotoDrop, PlacePictures, useAdmin } from "./bits.jsx";
import { norm } from "../match.js";
import { placePics } from "./api.js";
import { addOwnPic, captionPic, changePlace, deletePlace, newPlace, reorderPic, removePic, skipPic, unskipPic } from "./places.js";

export function NewPlaceForm({ countries, onAdd, onCancel, existing = [] }) {
  const [f, setF] = useState({ name: "", country: "", words: "", search: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const dup = existing.find((p) => norm(p.name) === norm(f.name.trim()));
  return (<div className="anew">
    <h4><MapPin size={18} /> New place</h4>
    <div className="agrid">
      <Field label="Name" error={dup ? `${dup.name} is already in the list.` : ""}><input autoFocus value={f.name} placeholder="e.g. Strasbourg" onChange={set("name")} /></Field>
      <Field label="Country or area" hint="Only used to group the list"><input list="acountries" value={f.country} onChange={set("country")} />
        <datalist id="acountries">{countries.map((c) => <option key={c} value={c} />)}</datalist></Field>
      <Field label="Other spellings (optional)" hint="Separated by commas, e.g. Strassburg. Tours mentioning any of these get this place's pictures.">
        <input value={f.words} onChange={set("words")} /></Field>
      <Field label="Picture search (optional)" hint="Words that help find good pictures, e.g. Strasbourg old town">
        <input value={f.search} onChange={set("search")} /></Field>
    </div>
    <div className="aacts">
      <button type="button" className="abtn gold small" disabled={!f.name.trim() || !!dup} onClick={() => onAdd({ ...f, words: f.words.split(",") })}><Plus size={16} /> Add place</button>
      <button type="button" className="abtn ghost small" onClick={onCancel}>Cancel</button>
    </div>
    <p className="anote">After you save, up to 3 free-licence pictures are found for it automatically. This takes a few minutes.</p>
  </div>);
}

export default function PlacesTab({ placesData, setPlacesData, tours, setTours }) {
  const { pictures } = useAdmin();
  const [adding, setAdding] = useState(false); const [q, setQ] = useState(""); const [fresh, setFresh] = useState([]);
  const { places, groups } = placesData;
  const countries = [...new Set(places.map((p) => p.country).filter(Boolean))];
  const used = useMemo(() => {
    const out = {};
    for (const t of tours) for (const p of placesFor(t, places, groups)) (out[p.key] ||= []).push(t.title || "(new tour)");
    return out;
  }, [tours, places, groups]);
  const shown = places.filter((p) => !q || norm([p.name, p.country, ...(p.match || [])].join(" ")).includes(norm(q)));
  const byCountry = [...new Set(shown.map((p) => p.country || "Other"))];

  return (<div className="aplacestab">
    <div className="atop">
      <p className="anote big">These are the places your tours visit. When a tour's heading or description mentions one, its pictures appear on that tour's page. New places get their pictures automatically a few minutes after you save.</p>
      <div className="arow">
        {!adding && <button type="button" className="abtn gold" onClick={() => setAdding(true)}><Plus size={18} /> Add a place</button>}
        <label className="asearch"><Search size={16} /><input value={q} placeholder="Find a place" onChange={(e) => setQ(e.target.value)} aria-label="Find a place" /></label>
      </div>
      {adding && <NewPlaceForm countries={countries} existing={places} onCancel={() => setAdding(false)}
        onAdd={(f) => { const r = newPlace(placesData, f); setPlacesData(r.data); setFresh([...fresh, r.key]); setAdding(false); setQ(""); }} />}
    </div>

    {byCountry.map((c) => <section key={c} className="asec"><h3>{c}</h3>
      {shown.filter((p) => (p.country || "Other") === c).map((p) => <PlaceCard key={p.key} p={p} isNew={fresh.includes(p.key)} usedBy={used[p.key] || []}
        countries={countries} placesData={placesData} setPlacesData={setPlacesData} pictures={pictures}
        onDelete={() => { setPlacesData(deletePlace(placesData, p.key)); setTours((ts) => ts.map((t) => (Array.isArray(t.places) && t.places.includes(p.key) ? { ...t, places: t.places.filter((k) => k !== p.key) } : t))); }} />)}
    </section>)}
    {!shown.length && <p className="anote">No place matches "{q}".</p>}

    <Groups placesData={placesData} setPlacesData={setPlacesData} />
  </div>);
}

function PlaceCard({ p, isNew, usedBy, countries, placesData, setPlacesData, pictures, onDelete }) {
  const [sure, setSure] = useState(false); const [open, setOpen] = useState(isNew);
  const set = (fields) => setPlacesData((d) => changePlace(d, p.key, fields));
  const pics = placePics(p, pictures);
  const skipped = pics.filter((x) => x.skipped).length;
  return (<div className={`acard${isNew ? " fresh" : ""}`} id={`place-${p.key}`}>
    <div className="aphead"><b className="apname">{p.name || "(no name)"}</b>
      <span className="muted">{usedBy.length ? `On: ${[...new Set(usedBy)].join(", ")}` : "Not on any tour at the moment"}</span>
      <button type="button" className="alink apedit" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Hide details" : "Edit name and search words"}</button></div>
    {open && <div className="agrid apdetails">
      <Field label="Name"><input value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
      <Field label="Country or area"><input list="acountries2" value={p.country || ""} onChange={(e) => set({ country: e.target.value })} />
        <datalist id="acountries2">{countries.map((c) => <option key={c} value={c} />)}</datalist></Field>
      <Field label="Words to look for in tours" hint="Separated by commas. Any of these in a tour's heading or description brings in this place.">
        <CommaInput value={p.match} onChange={(match) => set({ match: match.length ? match : [p.name.toLowerCase()] })} /></Field>
      <Field label="Picture search (optional)" hint="Helps the automatic search find better pictures.">
        <input value={p.search || ""} onChange={(e) => set({ search: e.target.value })} /></Field>
    </div>}
    <PlacePictures place={p} pics={pics}
      onSkip={(f) => setPlacesData((d) => skipPic(d, p.key, f))} onUnskip={(f) => setPlacesData((d) => unskipPic(d, p.key, f))}
      onRemove={(i) => setPlacesData((d) => removePic(d, p.key, i))} onMove={(j, dir) => setPlacesData((d) => reorderPic(d, p.key, j, dir, pictures))}
      onCaption={(i, text) => setPlacesData((d) => captionPic(d, p.key, i, text))} />
    {skipped > 0 && <p className="anote">A replacement for {skipped === 1 ? "the skipped picture" : `the ${skipped} skipped pictures`} is found automatically after you save.</p>}
    <div className="aacts spread">
      <PhotoDrop compact label="Add your own photo" onAdd={(pic) => setPlacesData((d) => addOwnPic(d, p.key, pic, pictures))} />
      {sure ? <span className="asure">Delete {p.name}? <button type="button" className="abtn small danger" onClick={onDelete}>Yes, delete</button>
        <button type="button" className="abtn small ghost" onClick={() => setSure(false)}>Keep it</button></span>
        : <button type="button" className="abtn small ghost danger" onClick={() => setSure(true)}><Trash2 size={15} /> Delete place</button>}
    </div>
  </div>);
}

// WIDER NAMES: a country or area ("Provence", "Italy") that stands for several places
function Groups({ placesData, setPlacesData }) {
  const { places, groups } = placesData;
  const setG = (i, f) => setPlacesData((d) => ({ ...d, groups: d.groups.map((g, k) => (k === i ? { ...g, ...f } : g)) }));
  const name = (k) => (places.find((p) => p.key === k) || {}).name || k;
  return (<section className="asec"><h3>Wider names</h3>
    <p className="anote">When a tour names a country or area but none of the places above, these decide which places' pictures it shows.</p>
    {groups.map((g, i) => <div key={i} className="agroup">
      <Field label="Words"><CommaInput value={g.match} onChange={(match) => setG(i, { match })} /></Field>
      <div className="chips">{g.places.map((k) => <span key={k} className="chip">{name(k)}
        <button type="button" aria-label={`Remove ${name(k)}`} onClick={() => setG(i, { places: g.places.filter((x) => x !== k) })}><X size={13} /></button></span>)}
        <select value="" onChange={(e) => e.target.value && setG(i, { places: [...g.places, e.target.value] })} aria-label="Add a place">
          <option value="">Add a place…</option>{places.filter((p) => !g.places.includes(p.key)).map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}</select>
      </div>
      <IconBtn label="Delete this wider name" className="danger" onClick={() => setPlacesData((d) => ({ ...d, groups: d.groups.filter((_, k) => k !== i) }))}><Trash2 size={16} /></IconBtn>
    </div>)}
    <button type="button" className="abtn small" onClick={() => setPlacesData((d) => ({ ...d, groups: [...d.groups, { match: [], places: [] }] }))}><Plus size={16} /> Add a wider name</button>
  </section>);
}
