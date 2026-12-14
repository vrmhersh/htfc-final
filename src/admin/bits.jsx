// Small building blocks shared by the admin page's tabs.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ImagePlus, Loader2, Plus, Trash2, Undo2, X } from "lucide-react";
import { picSrc, uploadPhoto } from "./api.js";

// repo, branch, previews (just-uploaded photos), pictures (pictures.json), addUpload(), say()
export const Ctx = createContext({});
export const useAdmin = () => useContext(Ctx);

export const Field = ({ label, hint, error, children, wide }) => (
  <div className={`af${wide ? " wide" : ""}${error ? " bad" : ""}`}>
    {label && <span className="al">{label}</span>}
    {children}
    {error ? <span className="aerr">{error}</span> : hint && <span className="ahint">{hint}</span>}
  </div>
);

// A picture that may not be on the live website yet: tries the just-uploaded copy, then the website, then GitHub.
export function Thumb({ p, alt = "", className = "" }) {
  const { previews = {}, pictures, repo, branch } = useAdmin();
  const src = picSrc(p, pictures);
  const tries = [previews[src], src, src.startsWith("/") ? `https://raw.githubusercontent.com/${repo}/${branch}/public${src}` : null].filter(Boolean);
  const [n, setN] = useState(0);
  useEffect(() => setN(0), [src]);
  if (n >= tries.length) return <span className={`athumb none ${className}`}>Not available yet</span>;
  return <img className={`athumb ${className}`} src={tries[n]} alt={alt} loading="lazy" onError={() => setN(n + 1)} />;
}

// Text box for a list of words separated by commas (kept as typed until you leave the box)
export function CommaInput({ value, onChange, ...p }) {
  const [text, setText] = useState((value || []).join(", "));
  useEffect(() => setText((value || []).join(", ")), [JSON.stringify(value)]);
  const commit = () => onChange(text.split(",").map((s) => s.trim()).filter(Boolean));
  return <input {...p} value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />;
}

export const IconBtn = ({ label, onClick, children, disabled, className = "" }) => (
  <button type="button" className={`aicon ${className}`} onClick={onClick} disabled={disabled} title={label} aria-label={label}>{children}</button>
);

// Paragraphs you can add, reorder and delete
export function Paragraphs({ value = [], onChange }) {
  const set = (i, v) => onChange(value.map((x, k) => (k === i ? v : x)));
  const mv = (i, d) => { const j = i + d; const out = [...value]; [out[i], out[j]] = [out[j], out[i]]; onChange(out); };
  return (<div className="paras">
    {value.map((p, i) => <div key={i} className="para">
      <textarea rows={3} value={p} onChange={(e) => set(i, e.target.value)} aria-label={`Paragraph ${i + 1}`} />
      <div className="tools">
        <IconBtn label="Move up" onClick={() => mv(i, -1)} disabled={i === 0}><ArrowUp size={16} /></IconBtn>
        <IconBtn label="Move down" onClick={() => mv(i, 1)} disabled={i === value.length - 1}><ArrowDown size={16} /></IconBtn>
        <IconBtn label="Delete paragraph" className="danger" onClick={() => onChange(value.filter((_, k) => k !== i))}><Trash2 size={16} /></IconBtn>
      </div>
    </div>)}
    <button type="button" className="abtn small" onClick={() => onChange([...value, ""])}><Plus size={16} /> Add a paragraph</button>
  </div>);
}

// Choose or drop photos: each is shrunk in the browser, uploaded, and handed back as { img } through onAdd
export function PhotoDrop({ onAdd, label = "Add photos", multiple = true, compact = false }) {
  const { addUpload, say } = useAdmin();
  const [busy, setBusy] = useState(0); const [over, setOver] = useState(false); const input = useRef(null);
  async function take(files) {
    const list = [...files].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name));
    if (!list.length) return;
    setBusy((b) => b + list.length);
    for (const f of list) {
      try { const up = await uploadPhoto(f); addUpload(up); onAdd({ img: up.src }); }
      catch (e) { say("bad", e.message); }
      finally { setBusy((b) => b - 1); }
    }
  }
  return (<div className={`adrop${over ? " over" : ""}${compact ? " compact" : ""}`}
    onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
    onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}>
    <button type="button" className="abtn small" onClick={() => input.current.click()} disabled={busy > 0}>
      {busy ? <><Loader2 size={16} className="spin" /> Uploading {busy}…</> : <><ImagePlus size={16} /> {label}</>}</button>
    {!compact && <span>or drop them here. Photos are made web-sized for you.</span>}
    <input ref={input} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
  </div>);
}

// A row of a place's pictures with Skip / Remove buttons (works on the places list)
export function PlacePictures({ place, pics, onSkip, onUnskip, onRemove, onMove, onCaption, small, cardTag }) {
  const live = pics.filter((x) => !x.skipped);
  if (!pics.length) return <p className="anote">{place.pictures && place.pictures.length === 0 ? "No pictures." : "No pictures yet: they are found automatically a few minutes after you save."}</p>;
  return (<ul className={`apics${small ? " small" : ""}`}>
    {pics.map((p, k) => <li key={(p.file || p.img) + k} className={p.skipped ? "skipped" : ""}>
      <Thumb p={p} alt={p.caption || place.name} />
      {p.skipped && <span className="atag">Skipped</span>}
      {live[0] === p && (cardTag ? <span className="atag gold">Tour card</span> : !small && <span className="atag gold">Main picture</span>)}
      {onCaption && p.kind === "chosen" && !small
        ? <input className="acap" value={p.caption || ""} placeholder="Caption" onChange={(e) => onCaption(p.i, e.target.value)} aria-label="Caption" />
        : !small && <span className="acapt">{p.caption}</span>}
      <div className="tools">
        {onMove && !p.skipped && live.length > 1 && <>
          <IconBtn label="Move earlier" onClick={() => onMove(live.indexOf(p), -1)} disabled={live[0] === p}><ArrowLeft size={15} /></IconBtn>
          <IconBtn label="Move later" onClick={() => onMove(live.indexOf(p), 1)} disabled={live[live.length - 1] === p}><ArrowRight size={15} /></IconBtn></>}
        {p.kind === "auto" && (p.skipped
          ? <button type="button" className="askip" onClick={() => onUnskip(p.file)}><Undo2 size={14} /> Keep</button>
          : <button type="button" className="askip" onClick={() => onSkip(p.file)}><X size={14} /> Skip</button>)}
        {p.kind === "chosen" && <button type="button" className="askip" onClick={() => onRemove(p.i)}><X size={14} /> Remove</button>}
      </div>
    </li>)}
  </ul>);
}
