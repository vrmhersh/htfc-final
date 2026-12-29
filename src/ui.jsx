// Shared building blocks used by every page. You should not need to edit this file to change content.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { Lightbox } from "./Lightbox.jsx";
import { site } from "./content/site.js";
import { tours } from "./content/tours.js";
import { platforms } from "./content/podcast.js";
import { testimonials, featuredNames } from "./content/testimonials.js";
import { norm } from "./match.js";
import { SpotifyLogo, YouTubeLogo, AppleLogo } from "./Logos.jsx";

/* ---------- tours: sorting and dates ---------- */
export const today = () => new Date().toISOString().slice(0, 10);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dates(t) {
  const [a, b] = [t.start, t.end].map((d) => new Date(d + "T12:00:00"));
  const sameM = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  const y = a.getFullYear() !== new Date().getFullYear() ? ` ${a.getFullYear()}` : "";
  return a.getTime() === b.getTime() ? `${a.getDate()} ${MON[a.getMonth()]}${y}`
    : sameM ? `${a.getDate()} – ${b.getDate()} ${MON[b.getMonth()]}${y}`
    : `${a.getDate()} ${MON[a.getMonth()]} – ${b.getDate()} ${MON[b.getMonth()]}${y}`;
}
export const visibleTours = tours.filter((t) => !t.hidden).sort((a, b) => a.start.localeCompare(b.start));
export const upcoming = () => visibleTours.filter((t) => t.end >= today());
export const past = () => visibleTours.filter((t) => t.end < today()).reverse();
export const LABEL = { soldout: "Sold out", private: "Private trip", waitlist: "Waiting list" };

/* ---------- small helpers ---------- */
export const useTitle = (t) => useEffect(() => {
  document.title = t ? `${t} | ${site.name}` : `${site.name} | Jewish Heritage Tours with Rabbi Aubrey Hersh`;
}, [t]);

// A number that counts up from 0 once, when it comes on screen. Keeps whatever is around it: "25,000+" counts 0+ ... 25,000+, and "25.6K" counts 0.0K ... 25.6K.
export function CountUp({ value, ms = 2200 }) {
  const ref = useRef(null); const [part, setPart] = useState(0); // how far along the count is, 0 to 1
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return setPart(1);
    let frame = 0, from = 0;
    const step = (t) => { from = from || t; const p = Math.min((t - from) / ms, 1); setPart(1 - (1 - p) ** 3); if (p < 1) frame = requestAnimationFrame(step); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); frame = requestAnimationFrame(step); } }, { threshold: 0.6 });
    io.observe(ref.current); return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [ms]);
  const text = String(value);
  const now = part === 1 ? text : text.replace(/\d[\d,]*(\.\d+)?/, (n, dec = "") => { const d = Math.max(dec.length - 1, 0); return (+n.replace(/,/g, "") * part).toLocaleString("en-GB", { useGrouping: n.includes(","), minimumFractionDigits: d, maximumFractionDigits: d }); });
  return <span ref={ref} className="countup"><span aria-hidden="true">{now}</span><span className="unseen">{text}</span></span>; // screen readers get the real number only
}

export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null); const [on, setOn] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.12 });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export const Btn = ({ to, href, children, className = "", ...p }) => href
  ? <a className={`btn ${className}`} href={href} target="_blank" rel="noopener noreferrer" {...p}>{children}</a>
  : <Link className={`btn ${className}`} to={to} {...p}>{children}</Link>;

/* ---------- picture placeholders ---------- */
export function Ph({ label, hint, ratio = "4/3", className = "" }) {
  return (
    <div className={`ph ${className}`} style={ratio ? { aspectRatio: ratio } : undefined} role="img" aria-label={label}>
      <ImageIcon size={30} aria-hidden="true" /><b>{label}</b>
      {site.showPlaceholders && hint && <small>{hint}</small>}
    </div>
  );
}
// Shows the picture when a link is set, otherwise a labelled placeholder.
export const Pic = ({ src, alt = "", label, hint, ratio, className = "", ...p }) =>
  src ? <img className={className} src={src} alt={alt} loading="lazy" {...p} /> : <Ph label={label} hint={hint} ratio={ratio} className={className} />;

/* ---------- page banner (the picture behind each page title) ---------- */
const noMotion = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Loads pictures one after another, in order, and returns the ones that really arrived (so the first picture always shows
// first, a missing picture never shows as a broken box, and phones aren't asked to load them all at once).
function useLoaded(urls) {
  const key = urls.join("|"); const [ok, setOk] = useState([]);
  useEffect(() => {
    let live = true; setOk([]);
    const next = (k) => {
      if (!live || k >= urls.length) return;
      const im = new Image();
      im.onload = () => { if (live) { setOk((a) => [...a, urls[k]]); next(k + 1); } };
      im.onerror = () => next(k + 1);
      im.src = urls[k];
    };
    next(0); return () => { live = false; };
  }, [key]);
  return ok;
}
// Seconds each banner picture stays. The first change comes sooner, so people notice that the pictures move.
const FIRST_CHANGE = 4.3, NEXT_CHANGES = 6.5;
// imgs = several pictures: they fade into one another behind the title (used by the tour pages).
// The podcast logo for a navy banner, with the logo's own sound waves spreading out behind it (logo on <Page>; a picture takes its place)
const WAVES = [170, 225, 285, 350, 420, 495, 575, 660, 750, 845, 945, 1050].map((r, k) => { const x = r * 0.94, y = r * 0.34; return { r, k, d: `M${x} ${-y}A${r} ${r} 0 0 1 ${x} ${y}M${-x} ${-y}A${r} ${r} 0 0 0 ${-x} ${y}` }; });
const BannerLogo = () => (<div className="plogo">
  <svg viewBox="-1100 -400 2200 800" aria-hidden="true" focusable="false">{WAVES.map(({ r, k, d }) => <path key={r} d={d} strokeWidth={7 + k * 0.9} opacity={0.42 * (1 - k / 13)} />)}</svg>
  <img src={site.logo} alt={site.name} width="359" height="414" /></div>);

export function Banner({ title, img, imgs, tall, focus, hint, logo, children }) {
  const many = !img && imgs && imgs.length > 0;
  const slides = useLoaded(many ? imgs : []); const n = slides.length; const [i, setI] = useState(0);
  const count = useRef(0); count.current = n; const ready = n > 1; const set = many ? imgs.join("|") : "";
  useEffect(() => {
    setI(0); if (!ready || noMotion()) return;
    let id; const step = () => { setI((x) => (x + 1) % count.current); id = setTimeout(step, NEXT_CHANGES * 1000); };
    id = setTimeout(step, FIRST_CHANGE * 1000); return () => clearTimeout(id);
  }, [ready, set]);
  const has = img || n > 0, mark = logo && !has && !many;
  return (
    <section className={`pagehead${has ? "" : " noimg"}${tall ? " tall" : ""}${mark ? " withlogo" : ""}`} style={img ? { backgroundImage: `url("${img}")`, backgroundPosition: focus } : undefined}>
      {slides.map((u, k) => <div key={u} className={`slide kb${k === i ? " on" : ""}`} style={{ backgroundImage: `url("${u}")` }} />)}
      <div className="shade" />
      <div className="pagehead-in">{mark && <BannerLogo />}<h1 className="serif">{title}</h1>{children}</div>
      {!has && !many && !mark && site.showPlaceholders && hint && <span className="phtag"><ImageIcon size={14} aria-hidden="true" /> Banner picture goes here · {hint}</span>}
    </section>
  );
}
export function Page({ title, tab, img, imgs, tall, focus, hint, logo, children }) {
  useTitle(tab || title);
  return <><Banner title={title} img={img} imgs={imgs} tall={tall} focus={focus} hint={hint} logo={logo} />{children}</>;
}

/* ---------- slideshow (About page) ---------- */
export function Slideshow({ items, label, hint }) {
  const n = items.length; const [i, setI] = useState(0); const [hold, setHold] = useState(false);
  const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (hold || reduce || n < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 5500); return () => clearInterval(id);
  }, [hold, reduce, n]);
  if (!n) return null;
  const go = (d) => setI((x) => (x + d + n) % n);
  return (
    <div className="show" role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="show-stage">
        {items.map((p, k) => (
          <figure key={k} className={`show-slide${k === i ? " on" : ""}`} aria-hidden={k !== i}>
            {p.img ? <img src={p.img} alt={p.caption || ""} loading={k ? "lazy" : "eager"} /> : <Ph label={`Photo ${k + 1}`} hint={hint} ratio={null} className="fill" />}
          </figure>
        ))}
        {n > 1 && <>
          <button className="show-nav prev" aria-label="Previous photo" onClick={() => go(-1)}><ChevronLeft /></button>
          <button className="show-nav next" aria-label="Next photo" onClick={() => go(1)}><ChevronRight /></button></>}
      </div>
      <p className="show-cap" aria-live="polite">{items[i].caption}</p>
      {n > 1 && <div className="dots mid">{items.map((_, k) => <button key={k} aria-label={`Photo ${k + 1}`} aria-current={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>}
    </div>
  );
}

// A normal click opens the picture viewer; Ctrl/Cmd/Shift-click still opens the picture itself in a new tab.
const viewer = (open) => (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(); };

/* ---------- picture gallery with captions (region pages) ---------- */
export function Gallery({ items, hint }) {
  const [at, setAt] = useState(null); const real = items.filter((p) => p.img);
  return (<>
    <ul className="gallery wall">
      {items.map((p, k) => (
        <li key={k}><figure>
          {p.img
            ? <a href={p.img} onClick={viewer(() => setAt(real.indexOf(p)))} aria-label={`Open picture: ${p.caption || k + 1}`}><img src={p.img} alt={p.caption || ""} loading="lazy" /></a>
            : <Ph label={`Photo ${k + 1}`} hint={k === 0 ? hint : undefined} ratio="4/3" />}
          {p.caption && <figcaption>{p.caption}</figcaption>}
        </figure></li>
      ))}
    </ul>
    {at !== null && <Lightbox pics={real.map((p) => ({ src: p.img, caption: p.caption }))} start={at} onClose={() => setAt(null)} />}
  </>);
}

/* ---------- pictures from the picture library (src/content/places.js) ---------- */
// A grid of place pictures with the place name and a caption. A picture that fails to load simply disappears.
export function PlaceGrid({ pics, names = true }) {
  const [bad, setBad] = useState([]); const [at, setAt] = useState(null);
  const shown = pics.filter((p) => !bad.includes(p.key));
  return (<>
    <ul className="gallery places">
      {shown.map((p, k) => (
        <li key={p.key}><figure>
          <a href={p.src(1920)} onClick={viewer(() => setAt(k))} aria-label={`Open picture: ${p.caption || p.place || k + 1}`}>
            <img src={p.src(960)} alt={p.caption} loading="lazy" onError={() => setBad((b) => [...b, p.key])} /></a>
          <figcaption>{names && <b>{p.place}</b>}{p.caption}</figcaption>
        </figure></li>
      ))}
    </ul>
    {at !== null && <Lightbox start={at} onClose={() => setAt(null)} pics={shown.map((p) => ({ src: p.src(1920), caption: p.caption, place: names ? p.place : "",
      credit: p.by ? `Photo: ${p.by}${p.licence ? ` (${p.licence})` : ""}` : "" }))} />}
  </>);
}
// The photographer credits the free-licence pictures require. Your own photos need none, so they are skipped.
export function Credits({ pics }) {
  const list = pics.filter((p, k) => p && !p.own && pics.findIndex((q) => q && q.key === p.key) === k);
  if (!list.length) return null;
  return (
    <p className="credits">Photos: {list.map((p, k) => <span key={p.key}>{k ? " · " : ""}
      <a href={p.page} target="_blank" rel="noopener noreferrer">{p.by || p.caption}</a>
      {p.licence && <> ({p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer">{p.licence}</a> : p.licence})</>}</span>)}
      {" "}via Wikimedia Commons.</p>
  );
}

/* ---------- testimonials shown on the home page and tour pages (edit them in src/content/testimonials.js) ---------- */
export function Voices({ tour, tone = "green" }) {
  const all = testimonials.flatMap((y) => y.quotes.map(([q, name, tag]) => ({ q, name, tag, year: y.year })));
  const text = tour ? norm(`${tour.title} ${tour.id}`) : "";
  const tagged = tour ? all.filter((x) => x.tag && text.includes(norm(x.tag))) : [];
  const featured = featuredNames.map((nm) => all.find((x) => x.name === nm)).filter(Boolean);
  const list = [...tagged, ...featured.filter((x) => !tagged.includes(x))].slice(0, 3);
  if (!list.length) return null;
  return (
    <section className={`band ${tone}`}><div className="wrap">
      <Reveal><h2 className="serif center">{tour ? "What travellers say" : "What our travellers say"}</h2></Reveal>
      <div className="cards3 voices">{list.map((x, k) => <Reveal key={x.name} delay={k * 100}>
        <blockquote className="voice"><p className="serif">“{x.q}”</p><cite>{x.name}, {x.year}</cite></blockquote></Reveal>)}</div>
      <div className="btns mid"><Btn to="/testimonials" className="ghost">More testimonials <ArrowRight size={18} /></Btn></div>
    </div></section>
  );
}

/* ---------- tours ---------- */
export const Status = ({ t }) => <>{t.status !== "open" && LABEL[t.status] && <span className={`pill ${t.status}`}>{LABEL[t.status]}</span>}{t.note && <span className="pill note">{t.note}</span>}</>;
export const TourRow = ({ t }) => (
  <Link className="trow link" to={`/tours/${t.id}`}>
    <span className="d">{dates(t)}</span><span className="n">{t.title} <Status t={t} /></span><ArrowRight size={18} aria-hidden="true" />
  </Link>
);

// A tour as a picture card (Tours page). pic comes from the picture library; without one the card shows a plain colour.
export function TourCard({ t, pic, img }) {
  const [bad, setBad] = useState(false); const src = img || (pic && pic.src(960));
  return (
    <Link className="tcard" to={`/tours/${t.id}`}>
      <span className="timg">{src && !bad ? <img src={src} alt="" loading="lazy" onError={() => setBad(true)} />
        : <span className="brandpic" aria-hidden="true"><img src={site.logo} alt="" /></span>}</span>
      <span className="d">{dates(t)}</span>
      <span className="n serif">{t.title}</span>
      <span className="s"><Status t={t} /><ArrowRight size={18} aria-hidden="true" /></span>
    </Link>
  );
}

/* ---------- writings ---------- */
export const DocList = ({ title, items }) => (
  <div><h2 className="serif">{title}</h2>
    <ul className="doclist">{items.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ul></div>
);

/* ---------- podcast platform buttons with their own logos ---------- */
function Logo24() {
  const [bad, setBad] = useState(!site.logo24);
  return bad ? <span className="plat-name">24Six</span> : <img className="plat24" src={site.logo24} alt="24Six" height="28" onError={() => setBad(true)} />;
}
const LOGO = { youtube: <YouTubeLogo />, apple: <AppleLogo />, spotify: <SpotifyLogo /> };
export const Platforms = () => (
  <div className="plats">
    {platforms.map(([name, url, key]) => (
      <a key={name} className="plat" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Listen on ${name}`}>
        {key === "24six" ? <Logo24 /> : <>{LOGO[key]}<span className="plat-name">{name}</span></>}
      </a>
    ))}
  </div>
);

export const Quote = () => (
  <section className="band navy center"><Reveal className="wrap"><p className="bigq serif">“{site.tagline}”</p><Btn to="/contact">Get in touch <ArrowRight size={18} /></Btn></Reveal></section>
);

// The raised gold buttons (Donate, and every sponsorship button; styles: .gold3d). On a computer black glides across on hover.
// On a phone a tap plays the same glide first, then does its job, so it is seen before the page changes.
const GLIDE = 420;
function useGlide(now, after) { // now: a mouse click or the keyboard; after: a tap, once the glide has played
  const [lit, setLit] = useState(false); const touch = useRef(false), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const off = (ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setLit(false), ms); };
  const onPointerDown = (e) => { touch.current = e.pointerType !== "mouse"; if (touch.current) { clearTimeout(timer.current); setLit(true); } };
  const onClick = (e) => {
    const plain = !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
    if (!touch.current || !e.detail || !plain || matchMedia("(prefers-reduced-motion: reduce)").matches) return now();
    e.preventDefault(); clearTimeout(timer.current);
    timer.current = setTimeout(() => { setLit(false); after(); }, GLIDE);
  };
  return [lit, { onPointerDown, onPointerUp: () => touch.current && off(700), onPointerCancel: () => off(0), onClick }];
}
const goldInside = (children) => <>{children}<span className="dglide" aria-hidden="true"><i><b>{children}</b></i></span></>;
export function GoldLink({ to, className = "", children }) {
  const go = useNavigate(); const { pathname } = useLocation();
  const [lit, hands] = useGlide(() => {}, () => go(to, { replace: pathname === to }));
  return <Link to={to} className={`gold3d ${className}${lit ? " lit" : ""}`} {...hands}>{goldInside(children)}</Link>;
}
// The same button for something that happens on the page (opening the donate sidebar, and the buttons in it).
export function GoldButton({ onPress = () => {}, className = "", children, ...p }) {
  const [lit, hands] = useGlide(onPress, onPress);
  return <button type="button" className={`gold3d ${className}${lit ? " lit" : ""}`} {...p} {...hands}>{goldInside(children)}</button>;
}
export const SponsorBtn = ({ children }) => <GoldLink to="/sponsor" className="btn">{children}</GoldLink>;
