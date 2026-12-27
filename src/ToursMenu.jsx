// The four picture boxes that drop down from "Tours" in the header. They choose themselves from the tours list:
// upcoming tours that have a picture, open tours first, then the soonest.
// With a mouse they open on hover; on phones and tablets the arrow beside "Tours" opens and closes them.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { LABEL, dates, upcoming } from "./ui.jsx";
import { cardPic } from "./pictures.js";

const SHOW = 4;
const ORDER = ["open", "waitlist", "soldout", "private"];
const rank = (t) => { const k = ORDER.indexOf(t.status); return k < 0 ? ORDER.length : k; };
const choices = () => upcoming()
  .map((t) => { const { img, pic } = cardPic(t); return { t, src: img || (pic && pic.src(960)) }; })
  .filter((c) => c.src)
  .sort((a, b) => rank(a.t) - rank(b.t)); // upcoming() is already in date order, and sorting keeps that order within each status

const wide = () => window.matchMedia("(min-width:1020px)").matches; // the full header, not the phone menu

export default function ToursMenu({ children, menuOpen }) {
  const [on, setOn] = useState(false);
  const [list, setList] = useState([]); // filled the first time it opens, so its pictures don't slow the page down
  const [bad, setBad] = useState([]);   // a picture that won't load: the next tour takes its place
  const box = useRef(null), timer = useRef(0); const { pathname } = useLocation();
  const show = () => { clearTimeout(timer.current); if (!list.length) setList(choices()); setOn(true); };
  const hide = (wait = 0) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOn(false), wait); };
  useEffect(() => { clearTimeout(timer.current); setOn(false); }, [pathname, menuOpen]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!on) return;
    const key = (e) => { if (e.key === "Escape") setOn(false); };
    const tap = (e) => { if (wide() && !box.current.contains(e.target)) setOn(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", tap);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", tap); };
  }, [on]);
  const boxes = list.filter((c) => !bad.includes(c.t.id)).slice(0, SHOW);
  return (
    <div ref={box} className="tmenu" onClick={() => hide()}
      onPointerEnter={(e) => e.pointerType === "mouse" && wide() && show()} onPointerLeave={(e) => e.pointerType === "mouse" && wide() && hide(180)}
      onFocus={(e) => wide() && e.target.matches(":focus-visible") && show()} onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && hide()}>
      {children}
      <button type="button" className="tmore" aria-label="Show upcoming tours" aria-expanded={on}
        onClick={(e) => { e.stopPropagation(); if (on) hide(); else show(); }}><ChevronDown size={22} aria-hidden="true" /></button>
      {boxes.length > 0 && <div className={`tdrop${on ? " on" : ""}`}>
        {boxes.map(({ t, src }) => (
          <Link key={t.id} to={`/tours/${t.id}`}>
            <span className="timg"><img src={src} alt="" onError={() => setBad((b) => [...b, t.id])} /></span>
            <span className="d">{dates(t)}</span><span className="n serif">{t.title}</span>
            {LABEL[t.status] && <span className={`pill ${t.status}`}>{LABEL[t.status]}</span>}
          </Link>))}
        <Link className="tall" to="/tours">All tours <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>}
    </div>
  );
}
