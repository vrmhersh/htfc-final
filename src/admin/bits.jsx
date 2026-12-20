// Small building blocks shared by the admin page's tabs.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Calendar, ChevronLeft, ChevronRight, ImagePlus, Loader2, Plus, Trash2, Undo2, X } from "lucide-react";
import { picSrc, uploadPhoto } from "./api.js";
import { runs } from "../rich.jsx";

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

// The description box: one box for all the paragraphs (Enter starts a new one), with Bold, Italic and Underline.
// It is saved as plain paragraphs with **bold**, *italic* and __underlined__ marks (see src/rich.jsx).
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const toHtml = (paras) => paras.map((p) => `<div>${runs(p).map((r) => {
  let h = esc(r.text); if (r.u) h = `<u>${h}</u>`; if (r.i) h = `<i>${h}</i>`; if (r.b) h = `<b>${h}</b>`; return h;
}).join("") || "<br>"}</div>`).join("");
function toMarks(list) {
  const merged = [];
  for (const r of list) { const l = merged[merged.length - 1]; if (l && l.b === r.b && l.i === r.i && l.u === r.u) l.text += r.text; else merged.push({ ...r }); }
  return merged.map((r) => {
    if (!r.text.trim()) return r.text;
    const lead = r.text.match(/^\s*/)[0], tail = r.text.match(/\s*$/)[0], core = r.text.trim();
    return lead + (r.b ? "**" : "") + (r.i ? "*" : "") + (r.u ? "__" : "") + core + (r.u ? "__" : "") + (r.i ? "*" : "") + (r.b ? "**" : "") + tail;
  }).join("");
}
function fromDom(root) {
  const paras = []; let cur = [];
  const flush = () => { paras.push(cur); cur = []; };
  const fmt = (node) => {
    const f = { b: false, i: false, u: false };
    for (let n = node.parentNode; n && n !== root; n = n.parentNode) {
      if (n.nodeType !== 1) continue; const st = n.style || {};
      if (/^(B|STRONG)$/.test(n.tagName) || st.fontWeight === "bold" || Number(st.fontWeight) >= 600) f.b = true;
      if (/^(I|EM)$/.test(n.tagName) || st.fontStyle === "italic") f.i = true;
      if (n.tagName === "U" || /underline/.test(`${st.textDecoration} ${st.textDecorationLine}`)) f.u = true;
    }
    return f;
  };
  const walk = (node) => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) { if (c.nodeValue) cur.push({ text: c.nodeValue, ...fmt(c) }); }
      else if (c.nodeName === "BR") flush();
      else if (/^(DIV|P|LI|H[1-6]|BLOCKQUOTE)$/.test(c.nodeName)) { if (cur.length) flush(); walk(c); if (cur.length) flush(); }
      else walk(c);
    }
  };
  walk(root); if (cur.length) flush();
  return paras.map((p) => toMarks(p).replace(/\u00a0/g, " ").trim()).filter(Boolean);
}
export function RichBox({ value = [], onChange, placeholder }) {
  const ref = useRef(null); const last = useRef(null);
  useEffect(() => { // only rewrite the box when the text changed from outside (e.g. choosing another tour)
    const s = JSON.stringify(value);
    if (s !== last.current) { ref.current.innerHTML = toHtml(value); last.current = s; }
  }, [value]);
  const read = () => { const paras = fromDom(ref.current); last.current = JSON.stringify(paras); onChange(paras); };
  const cmd = (c) => { ref.current.focus(); document.execCommand(c); read(); };
  const Btn = ({ c, label, children }) => <button type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd(c)}>{children}</button>;
  return (<div className="arich">
    <div className="arbar">
      <Btn c="bold" label="Bold (Ctrl+B)"><b>B</b></Btn><Btn c="italic" label="Italic (Ctrl+I)"><i>I</i></Btn><Btn c="underline" label="Underline (Ctrl+U)"><u>U</u></Btn>
      <span>Press Enter for a new paragraph</span>
    </div>
    <div className="aredwrap">
      {!value.length && <div className="aplace" aria-hidden="true">{placeholder}</div>}
      <div ref={ref} className="aredit" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Details"
        onFocus={() => {
          document.execCommand("defaultParagraphSeparator", false, "div");
          const el = ref.current; // start an empty box with a paragraph, so every line is spaced the same
          if (!el.textContent.trim() && !el.querySelector("div")) {
            el.innerHTML = "<div><br></div>"; const r = document.createRange(); r.setStart(el.firstChild, 0); r.collapse(true);
            const s = getSelection(); s.removeAllRanges(); s.addRange(r);
          }
        }} onInput={read}
        onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }} />
    </div>
  </div>);
}

// A friendlier date picker: a box showing the date, and a large calendar that opens just under it.
// value is "YYYY-MM-DD". "from" shades the days between that date and this one (the tour's length).
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function DatePick({ value, onChange, from, min, label, openRef }) {
  const [open, setOpen] = useState(false);
  const start = value || from || iso(new Date());
  const [view, setView] = useState(() => { const d = new Date(start + "T12:00:00"); return { y: d.getFullYear(), m: d.getMonth() }; });
  const box = useRef(null);
  const show = () => { const d = new Date((value || from || iso(new Date())) + "T12:00:00"); setView({ y: d.getFullYear(), m: d.getMonth() }); setOpen(true); };
  if (openRef) openRef.current = show;
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const first = new Date(view.y, view.m, 1); const lead = (first.getDay() + 6) % 7; // weeks start on Monday
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(new Date(view.y, view.m, i + 1)))];
  const step = (n) => setView(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const today = iso(new Date());
  const nice = value ? new Date(value + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "Choose a date";
  return (<div className="adate" ref={box}>
    <button type="button" className={`adatebtn${value ? "" : " empty"}`} onClick={() => (open ? setOpen(false) : show())} aria-label={label} aria-expanded={open}>
      <span>{nice}</span><Calendar size={18} /></button>
    {open && <div className="acal" role="dialog" aria-label={label}>
      <div className="acalhead">
        <button type="button" onClick={() => step(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
        <b>{MONTHS[view.m]} {view.y}</b>
        <button type="button" onClick={() => step(1)} aria-label="Next month"><ChevronRight size={18} /></button>
      </div>
      <div className="acalgrid">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="wd">{d}</span>)}
        {cells.map((d, i) => d === null ? <span key={`x${i}`} /> : <button key={d} type="button" disabled={!!min && d < min}
          className={[d === value && "sel", d === from && "from", from && value && d > from && d < value && "mid", d === today && "today"].filter(Boolean).join(" ")}
          onClick={() => { onChange(d); setOpen(false); }}>{Number(d.slice(8))}</button>)}
      </div>
    </div>}
  </div>);
}
