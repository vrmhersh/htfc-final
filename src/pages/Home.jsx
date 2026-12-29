import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { site } from "../content/site.js";
import { WhatsAppLogo } from "../Logos.jsx";
import { Btn, CountUp, Platforms, Quote, Reveal, TourRow, upcoming, useTitle, Voices } from "../ui.jsx";

// HOW LONG things stay in the banner (seconds): the first picture when the page opens, every picture after that, and a video at most.
const FIRST_SECONDS = 4, PICTURE_SECONDS = 3.5, VIDEO_SECONDS = 6;

// The banner's moving pictures and videos (list: site.js > heroSlides). Each is loaded just before its turn.
function HeroSlides({ i, setI }) {
  const slides = site.heroSlides, n = slides.length; const vids = useRef({}), opening = useRef(true);
  const [seen, setSeen] = useState(1); // how many slides may load
  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => { // the first picture gets the connection to itself for a moment
    const id = setTimeout(() => setSeen((x) => Math.max(x, i + 2)), i ? 0 : 1200); return () => clearTimeout(id);
  }, [i]);
  useEffect(() => {
    const v = vids.current[i], next = () => setI((x) => (x + 1) % n);
    if (still || n < 2) return;
    const stay = opening.current && i === 0 ? FIRST_SECONDS : PICTURE_SECONDS; if (i) opening.current = false;
    let id;
    if (v) { // play from the start; if the browser won't play it, its still picture shows for the usual time
      const giveUp = () => { clearTimeout(id); id = setTimeout(next, PICTURE_SECONDS * 1000); };
      v.currentTime = 0; v.addEventListener("ended", next); id = setTimeout(next, VIDEO_SECONDS * 1000);
      const p = v.play(); if (p && p.catch) p.catch(giveUp);
      return () => { clearTimeout(id); v.removeEventListener("ended", next); setTimeout(() => v.pause(), 1500); };
    }
    id = setTimeout(next, stay * 1000); return () => clearTimeout(id);
  }, [i]);
  return slides.map((s, k) => {
    const cls = `hslide${s.whole ? " whole" : ""}${k === i ? " on" : ""}`, pos = { "--f": s.focus || "center", "--fp": s.focusPhone || s.focus || "center" };
    if (k >= seen && k !== i) return <div key={k} className={cls} />;
    return (<div key={k} className={cls} style={pos} aria-hidden="true">
      {s.whole && <img className="blur" src={s.img} alt="" />}
      {s.video ? <video ref={(el) => { vids.current[k] = el; }} src={s.video} poster={s.img} muted playsInline preload="auto" /> : <img className="pic" src={s.img} alt="" />}
    </div>);
  });
}

export default function Home() {
  useTitle("");
  const [i, setI] = useState(0);
  const next = upcoming().slice(0, 5);

  return (<>
    {/* HERO: the pictures and videos in site.js > heroSlides */}
    <section className="hero">
      <HeroSlides i={i} setI={setI} />
      <div className="shade" />
      <div className="wrap hero-in">
        <p className="eyebrow">Rabbi Aubrey Hersh</p>
        <h1 className="serif">{site.heroTitle}</h1>
        <p className="sub">Jewish heritage tours, lectures and the History for the Curious podcast.</p>
        <div className="btns">
          <Btn to="/tours">View upcoming tours <ArrowRight size={18} /></Btn>
          <Btn href={site.whatsapp} className="ghost"><MessageCircle size={20} fill="#25D366" /> Join our WhatsApp group</Btn>
        </div>
        <div className="dots">{site.heroSlides.map((_, k) => <button key={k} type="button" aria-label={`Banner picture ${k + 1}`} aria-current={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>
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
      <div className="stats">{site.stats.map(([n, l]) => <div key={n}><b className="serif"><CountUp value={n} /></b><span>{l}</span></div>)}</div>
      <Btn to="/about">Find out more <ArrowRight size={18} /></Btn>
    </Reveal></section>

    <section className="band navy center"><Reveal className="wrap">
      <h2 className="serif">Articles and Musings</h2>
      <div className="wpair">{site.homeWritings.map((w) =>
        <Link key={w.title} to="/writings" className="tile"><img src={w.img} style={{ objectPosition: w.focus }} alt={w.alt} loading="lazy" /><h3 className="serif">{w.title}</h3></Link>)}</div>
    </Reveal></section>

    <section className="band green center"><Reveal className="wrap">
      <h2 className="serif"><Link to="/podcast" className="podlink"><span>Listen to the podcast</span> <ArrowRight aria-hidden="true" /></Link></h2><Platforms />
      <div className="btns mid"><Btn to="/podcast">Play episodes <ArrowRight size={18} /></Btn></div>
    </Reveal></section>
    <Quote />
  </>);
}
