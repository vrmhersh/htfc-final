// Choose podcast episodes for a tour: search by word or number, click to add, arrows to reorder.
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { norm } from "../match.js";
import { allEpisodes, episodeId, findEpisode } from "../episodes.js";
import { IconBtn } from "./bits.jsx";
import { move } from "./api.js";

const name = (e) => `${e.n ? `#${e.n} ` : ""}${e.title}`;
// auto = nothing chosen by hand yet: "value" is the automatic choice, and any change turns it into your own list.
export function EpisodePicker({ value, onChange, auto }) {
  const [q, setQ] = useState("");
  const words = norm(q).trim().split(/\s+/).filter(Boolean);
  const hits = words.length ? allEpisodes.filter((e) => e.audio && !value.includes(episodeId(e)) && words.every((w) => norm(name(e)).includes(w))) : [];
  return (<div className="aeps">
    <p className="aepmode">{auto ? (value.length ? <><b>Chosen automatically</b> from the tour's places and heading. Change anything below to make it your own list.</>
        : <><b>No matching episodes found yet.</b> They are looked for by the tour's places and heading. You can also add your own below.</>)
      : <><b>Your own list.</b>{!value.length && " It's empty, so the section won't show on the tour page."} <button type="button" className="alink" onClick={() => onChange(undefined)}>Choose automatically instead</button></>}</p>
    {value.length > 0 && <ol>{value.map((id, k) => { const e = findEpisode(id); return <li key={id}>
      <span>{e ? name(e) : `Episode ${id} (not found, so it won't show)`}</span>
      <span className="tools">
        <IconBtn label="Move up" onClick={() => onChange(move(value, k, -1))} disabled={k === 0}><ArrowUp size={15} /></IconBtn>
        <IconBtn label="Move down" onClick={() => onChange(move(value, k, 1))} disabled={k === value.length - 1}><ArrowDown size={15} /></IconBtn>
        <IconBtn label="Take this episode off" className="danger" onClick={() => onChange(value.filter((x) => x !== id))}><X size={15} /></IconBtn>
      </span></li>; })}</ol>}
    <label className="asearch"><Search size={16} /><input value={q} placeholder="Find an episode, e.g. Prague or 201" onChange={(e) => setQ(e.target.value)} aria-label="Find an episode" /></label>
    {words.length > 0 && <ul className="aephits">{hits.slice(0, 8).map((e) => <li key={e.link}>
      <button type="button" onClick={() => onChange([...value, episodeId(e)])}><Plus size={15} /> {name(e)}</button></li>)}
      {!hits.length && <li className="muted">No other episode matches that.</li>}
      {hits.length > 8 && <li className="muted">{hits.length - 8} more: add another word to narrow it down.</li>}</ul>}
  </div>);
}
