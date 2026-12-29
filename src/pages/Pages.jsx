import { ArrowRight } from "lucide-react";
import { site } from "../content/site.js";
import { testimonials } from "../content/testimonials.js";
import { articles, musings } from "../content/writings.js";
import { recordings, links, lectureList, lectureVideo } from "../content/lectures.js";
import library from "../content/pictures.json";
import { commonsPage } from "../match.js";
import { Btn, CountUp, Credits, DocList, Page, Pic, Quote, Slideshow } from "../ui.jsx";
import { MiniPlayer } from "../Player.jsx";

/* ===== Lectures ===== */
export function Lectures() {
  let n = 0; // numbering carries on across the groups
  // Photographer credits for any of the two pictures that come from the picture library (your own photos need none).
  const credits = Object.entries(library.files).filter(([, f]) => site.lectureImages.includes(f.src))
    .map(([file, f]) => ({ ...f, key: file, page: commonsPage(file) }));
  return (<Page title="Lectures" img={site.pageImages.lectures} hint="site.js → pageImages.lectures">
    <section className="band navy"><div className="wrap two cards2">
      {[["Shiurim & Interviews", "#shiurim", 0], ["Lecture List", "#list", 1]].map(([t, h, k]) =>
        <a key={t} href={h} className="tile"><Pic src={site.lectureImages[k]} alt="" label={t} hint="site.js → lectureImages" ratio="16/10" /><h3 className="serif">{t}</h3></a>)}
    </div><div className="wrap"><Credits pics={credits} /></div></section>

    <section id="shiurim" className="band green"><div className="wrap narrow">
      <h2 className="serif">Shiurim & Interviews</h2>
      <div className="minis">{recordings.map((r) => r.src ? <MiniPlayer key={r.title} title={r.title} src={r.src} />
        : <div key={r.title} className="mini"><span className="mbody"><span className="mtitle">{r.title}</span><span className="mtime">Audio coming soon</span></span></div>)}</div>
      <div className="btns mid">{links.map((l) => <Btn key={l.url} href={l.url} className="ghost">{l.title} <ArrowRight size={18} /></Btn>)}</div>
    </div></section>

    <section id="list" className="band navy"><div className="wrap narrow">
      <h2 className="serif">Lecture List</h2>
      {lectureList.map((g) => <div key={g.heading} className="lgroup"><h3 className="serif caps">{g.heading}</h3>
        <ol className="lecs">{g.items.map((it) => <li key={it} value={++n}>{it}</li>)}</ol></div>)}
      <div className="btns"><Btn to="/contact?topic=Speaking%20engagement">Speaking engagements <ArrowRight size={18} /></Btn></div>
      {lectureVideo && <iframe className="lvideo" src={`https://www.youtube-nocookie.com/embed/${lectureVideo}`} title="Video: Rabbi Aubrey Hersh" loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
    </div></section>
  </Page>);
}

/* ===== Writings ===== */
export const Writings = () => (
  <Page title="Writings" img={site.pageImages.writings} hint="site.js → pageImages.writings">
    <section className="band green"><div className="wrap two writings"><DocList title="Articles" items={articles} /><DocList title="Musings" items={musings} /></div></section>
  </Page>
);

/* ===== Testimonials ===== */
export const Testimonials = () => (
  <Page title="Testimonials" img={site.pageImages.testimonials} hint="site.js → pageImages.testimonials">
    <section className="band green"><div className="wrap narrow">
      {[...testimonials].sort((a, b) => b.year - a.year).map((y) => <div key={y.year} className="year"><h2 className="serif">{y.year}</h2>
        {y.quotes.map(([q, nm]) => <blockquote key={q}>“{q}”<cite>{nm}</cite></blockquote>)}</div>)}
    </div></section>
  </Page>
);

/* ===== About (with slideshow) ===== */
export const About = () => (
  <Page title="About" img={site.pageImages.about} hint="site.js → pageImages.about">
    <section className="band navy"><div className="wrap two">
      <div>{site.about.map((p) => <p key={p}>{p}</p>)}
        <div className="stats">{site.stats.map(([n, l]) => <div key={n}><b className="serif"><CountUp value={n} /></b><span>{l}</span></div>)}</div></div>
      <Slideshow items={site.aboutPhotos} label="Photos of Rabbi Aubrey Hersh" hint="site.js → aboutPhotos" />
    </div></section>
    <Quote />
  </Page>
);
