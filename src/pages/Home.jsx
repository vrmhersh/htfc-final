import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle, Image as ImageIcon } from "lucide-react";
import { site } from "../content/site.js";
import { WhatsAppLogo } from "../Logos.jsx";
import { Btn, Platforms, Quote, Reveal, TourRow, Voices, upcoming, useTitle } from "../ui.jsx";

// HOW LONG the poster picture stays on screen before the video fades in over it (seconds):
const POSTER_SECONDS = 3;

// THE PODCAST HEADING: while its gold underline is being drawn, the page holds still. This is how much scrolling
// the pause lasts, as a share of the screen height (0 = no pause):
const UNDERLINE_PAUSE = 0.4;

// The whole home page is "sticky": it stops when the podcast heading reaches the middle of the screen, the underline
// follows the scrolling, and once it is complete the page moves on. (Not used for people who ask for less motion.)
function useUnderlinePause() {
  const hold = useRef(null), page = useRef(null), head = useRef(null);
  useEffect(() => {
    const H = hold.current, P = page.current, A = head.current;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) { A.style.setProperty("--u", 1); return; }
    let stop = 0, extra = 0, raf = 0;
    const draw = () => {
      raf = 0;
      const u = extra ? Math.min(1, Math.max(0, (-H.getBoundingClientRect().top - stop) / extra)) : 1;
      A.style.setProperty("--u", u.toFixed(4));
      A.style.setProperty("--y", (7 * (1 - u) ** 2 + 2 * u * (1 - u) + 6 * u ** 2).toFixed(3)); // height of the curve at the tip
      A.classList.toggle("drawing", u > 0 && u < 1); A.classList.toggle("drawn", u >= 1);
    };
    const measure = () => {
      const vh = document.documentElement.clientHeight;
      let y = A.offsetHeight / 2; for (let n = A; n && n !== P; n = n.offsetParent) y += n.offsetTop;
      stop = Math.min(y - vh * 0.45, P.offsetHeight - vh); // never stops with an empty gap showing under the page
      extra = stop > 0 ? Math.round(vh * UNDERLINE_PAUSE) : 0;
      P.style.top = extra ? `${-stop}px` : "auto"; H.style.height = extra ? `${P.offsetHeight + extra}px` : "auto"; draw();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const ro = new ResizeObserver(measure); ro.observe(P); measure();
    addEventListener("scroll", queue, { passive: true }); addEventListener("resize", measure);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); removeEventListener("scroll", queue); removeEventListener("resize", measure); };
  }, []);
  return { hold, page, head };
}

export default function Home() {
  useTitle(""); const pin = useUnderlinePause();
  const [i, setI] = useState(0); const [pause, setPause] = useState(false);
  const video = !!site.heroVideo;
  // Poster first: the picture stays for POSTER_SECONDS, then the video starts playing and fades in over it.
  const vref = useRef(null); const [wait, setWait] = useState(true); const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!video) return;
    const id = setTimeout(() => setWait(false), POSTER_SECONDS * 1000); return () => clearTimeout(id);
  }, [video]);
  useEffect(() => {
    if (wait || !vref.current) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // keep the still picture
    const p = vref.current.play(); if (p && p.catch) p.catch(() => {}); // if the browser blocks playback, the poster simply stays
  }, [wait]);
  useEffect(() => {
    if (pause || video) return;
    const id = setInterval(() => setI((x) => (x + 1) % site.slides.length), 6000); return () => clearInterval(id);
  }, [pause, video]);
  const next = upcoming().slice(0, 5);

  return (<div ref={pin.hold}><div ref={pin.page} className="homepage">
    {/* HERO: background video if site.heroVideo is set, otherwise the slideshow */}
    <section className="hero" onMouseEnter={() => setPause(true)} onMouseLeave={() => setPause(false)}
      style={video && site.heroPoster ? { backgroundImage: `url("${site.heroPoster}")` } : undefined}>
      {video
        ? <video ref={vref} className="herovid" style={{ opacity: !wait && playing ? 1 : 0, transition: "opacity 1.8s ease" }} src={site.heroVideo} poster={site.heroPoster || undefined} onPlaying={() => setPlaying(true)} muted loop playsInline preload="auto" aria-hidden="true" />
        : site.slides.map((s, k) => <div key={k} className={`slide ${k === i ? "on" : ""}`} style={{ backgroundImage: `url("${s.img}")` }} />)}
      <div className="shade" />
      {!video && site.showPlaceholders && <span className="phtag"><ImageIcon size={14} aria-hidden="true" /> Optional: a short background video can go here · site.js → heroVideo</span>}
      <div className="wrap hero-in">
        <p className="eyebrow">Rabbi Aubrey Hersh</p>
        <h1 className="serif">{video ? site.heroTitle : site.slides[i].text}</h1>
        <p className="sub">Jewish heritage tours, lectures and the History for the Curious podcast.</p>
        <div className="btns">
          <Btn to="/tours">View upcoming tours <ArrowRight size={18} /></Btn>
          <Btn href={site.whatsapp} className="ghost"><MessageCircle size={18} /> Join our WhatsApp group</Btn>
        </div>
        {!video && <div className="dots">{site.slides.map((_, k) => <button key={k} aria-label={`Slide ${k + 1}`} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>}
      </div>
    </section>

    {/* WhatsApp line: the whole sentence is a link, underlined when hovered */}
    <section className="band navy center">
      <Reveal className="wrap narrow2">
        <a className="wa-line serif" href={site.whatsapp} target="_blank" rel="noopener noreferrer">
          Join our exciting new WhatsApp group <WhatsAppLogo size={34} className="wa-ic" /> Weekly eye-opening insights, unique photos and behind the scenes images
        </a>
      </Reveal>
    </section>

    <section className="band green"><div className="wrap cards3 home3">
      {[["Explore", "/tours", "Upcoming and past heritage tours", site.homeCards.explore], ["Listen", "/podcast", "The History for the Curious podcast", site.homeCards.listen], ["Read", "/writings", "Articles and musings", site.homeCards.read]].map(([t, to, d, im], k) =>
        <Reveal key={t} delay={k * 100}><Link to={to} className="tile"><img src={im.img} style={{ objectPosition: im.focus }} alt="" loading="lazy" /><h3 className="serif">{t}</h3><p>{d}</p></Link></Reveal>)}
    </div></section>

    <section className="band navy"><div className="wrap split">
      <Reveal><img className="round" src={site.images.upcoming} alt="Touring a historic synagogue" loading="lazy" /></Reveal>
      <Reveal delay={100}><h2 className="serif">Upcoming tours</h2>
        <div className="tlist">{next.map((t) => <TourRow key={t.id} t={t} />)}</div>
        <Btn to="/tours">All tours <ArrowRight size={18} /></Btn></Reveal>
    </div></section>

    <section className="band green center"><div className="wrap">
      <Reveal><h2 className="serif">Past tours</h2><p className="narrow mx">{site.pastCountries}</p></Reveal>
      <div className="strip">{site.images.pastStrip.map((s) => <img key={s} src={s} alt="" loading="lazy" />)}</div>
    </div></section>

    <Voices tone="navy" />

    <section className="band green"><Reveal className="wrap narrow">
      <h2 className="serif">About</h2><p>{site.about[0]}</p><p>{site.about[1]}</p><p>{site.about[2]}</p>
      <div className="stats">{site.stats.map(([n, l]) => <div key={n}><b className="serif">{n}</b><span>{l}</span></div>)}</div>
      <Btn to="/about">Find out more <ArrowRight size={18} /></Btn>
    </Reveal></section>

    <section className="band navy center"><Reveal className="wrap">
      <h2 className="serif">Articles and Musings</h2>
      <div className="wpair">{site.homeWritings.map((w) =>
        <Link key={w.title} to="/writings" className="tile"><img src={w.img} style={{ objectPosition: w.focus }} alt={w.alt} loading="lazy" /><h3 className="serif">{w.title}</h3></Link>)}</div>
    </Reveal></section>

    <section className="band green center"><Reveal className="wrap">
      <h2 className="serif"><Link to="/podcast" className="podlink" ref={pin.head}>Listen to the podcast
        <span className="uline" aria-hidden="true"><svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 7Q50 1 100 6" /></svg><i /></span></Link></h2><Platforms />
      <div className="btns mid"><Btn to="/podcast">Play episodes <ArrowRight size={18} /></Btn></div>
    </Reveal></section>
    <Quote />
  </div></div>);
}
