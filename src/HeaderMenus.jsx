// The boxes that drop down from "Tours" and "Podcast" in the header. Both fill themselves; there is nothing to edit here.
// With a mouse they open on hover; on phones and tablets the arrow beside the link opens and closes them.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
import { LABEL, dates, upcoming } from "./ui.jsx";
import { cardPic } from "./pictures.js";
import { allEpisodes, episodeId } from "./episodes.js";
import { site } from "./content/site.js";
import { longDay } from "./TourGlance.jsx";

const wide = () => window.matchMedia("(min-width:1020px)").matches; // the full header, not the phone menu

// children = the header link; label = what the arrow does; panel = what drops down
function Menu({ children, menuOpen, label, className = "", panel }) {
  const [on, setOn] = useState(false);
  const [used, setUsed] = useState(false); // filled the first time it opens, so it doesn't slow the page down
  const box = useRef(null), timer = useRef(0); const { pathname } = useLocation();
  const show = () => { clearTimeout(timer.current); setUsed(true); setOn(true); };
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
  return (
    <div ref={box} className="tmenu" onClick={(e) => e.target.closest("a") && hide()}
      onPointerEnter={(e) => e.pointerType === "mouse" && wide() && show()} onPointerLeave={(e) => e.pointerType === "mouse" && wide() && hide(180)}
      onFocus={(e) => wide() && e.target.matches(":focus-visible") && show()} onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && hide()}>
      {children}
      <button type="button" className="tmore" aria-label={label} aria-expanded={on} onClick={() => (on ? hide() : show())}><ChevronDown size={22} aria-hidden="true" /></button>
      {used && <div className={`tdrop ${className}${on ? " on" : ""}`}>{panel}</div>}
    </div>
  );
}

/* ---------- Tours: four upcoming tours that have a picture, open tours first, then the soonest ---------- */
const SHOW = 4;
const ORDER = ["open", "waitlist", "soldout", "private"];
const rank = (t) => { const k = ORDER.indexOf(t.status); return k < 0 ? ORDER.length : k; };
const choices = () => upcoming()
  .map((t) => { const { img, pic } = cardPic(t); return { t, src: img || (pic && pic.src(960)) }; })
  .filter((c) => c.src)
  .sort((a, b) => rank(a.t) - rank(b.t)); // upcoming() is already in date order, and sorting keeps that order within each status

function TourBoxes() {
  const [list] = useState(choices);
  const [bad, setBad] = useState([]); // a picture that won't load: the next tour takes its place
  return (<>
    {list.filter((c) => !bad.includes(c.t.id)).slice(0, SHOW).map(({ t, src }) => (
      <Link key={t.id} to={`/tours/${t.id}`}>
        <span className="timg"><img src={src} alt="" onError={() => setBad((b) => [...b, t.id])} /></span>
        <span className="d">{dates(t)}</span><span className="n serif">{t.title}</span>
        {LABEL[t.status] && <span className={`pill ${t.status}`}>{LABEL[t.status]}</span>}
      </Link>))}
    <Link className="tall" to="/tours">All tours <ArrowRight size={18} aria-hidden="true" /></Link>
  </>);
}
export const ToursMenu = (p) => <Menu {...p} label="Show upcoming tours" panel={<TourBoxes />} />;

/* ---------- Podcast: the two newest episodes. Each bar opens the Podcast page and starts that episode in the player ---------- */
const latest = [...allEpisodes].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 2);
const EpisodeBars = () => latest.map((e) => (
  <Link key={e.link} className="pbar" to={`/podcast?episode=${encodeURIComponent(episodeId(e))}`} state={{ play: true }}>
    <span className="brandpic" aria-hidden="true"><img src={site.logo} alt="" /></span>
    <span className="ptext"><b>{e.n ? `#${e.n} ` : ""}{e.title}</b>{e.date && <small>{longDay(e.date)}</small>}</span>
    <span className="pgo" aria-hidden="true"><Play size={18} fill="currentColor" /></span>
  </Link>));
export const PodcastMenu = (p) => (latest.length ? <Menu {...p} label="Show the latest podcasts" className="pdrop" panel={<EpisodeBars />} /> : p.children);
