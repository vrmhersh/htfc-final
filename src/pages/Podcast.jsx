import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { flushSync } from "react-dom";
import { ArrowRight, Check, ExternalLink, Pause, Play } from "lucide-react";
import { Player, toggle } from "../Player.jsx";
import { episodeId } from "../episodes.js";
import { site } from "../content/site.js";
import { WhatsAppLogo } from "../Logos.jsx";
import { EMPTY, SponsorForm } from "../SponsorForm.jsx";
import { podcastIntro, podcastSub, featured, phones } from "../content/podcast.js";
import feed from "../content/episodes.json";
import numbers from "../content/numbers.json";
import { sponsor } from "../content/sponsor.js";
import { Btn, CountUp, GoldButton, Page, Pic, Platforms, Reveal, SponsorBtn } from "../ui.jsx";

const player = (id) => `https://www.podbean.com/player-v2/?i=${id}-pb&from=pb6admin&share=1&download=1&rtl=0&fonts=Arial&skin=1&font-color=auto&btn-skin=7&size=150`;

const episodes = feed.episodes || [];
const count = Math.max(episodes.length, ...episodes.map((e) => e.n || 0)); // the highest episode number, or how many there are
const when = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; // midday, so no time zone shifts it to the day before
const FIRST = 12; // how many episodes show before "Show more"

// /podcast?episode=205 opens the page at the player with that episode in it. The header dropdown links here, and also starts it
const asked = (search) => { const id = new URLSearchParams(search).get("episode"); return id ? episodes.find((e) => String(episodeId(e)) === id) : null; };

export function Podcast() {
  const { search, key, state } = useLocation(); const how = useNavigationType(); const spot = useRef(null);
  const [id, setId] = useState((asked(search) || episodes[0] || {}).link); const [find, setFind] = useState(""); const [more, setMore] = useState(FIRST);
  const cur = episodes.find((e) => e.link === id) || episodes[0];
  const audio = useRef(null); const [playing, setPlaying] = useState(false);
  useEffect(() => { if (asked(search)) spot.current.scrollIntoView({ block: "start" }); }, [search, key]);
  // Both of these run within the visitor's click, because browsers (Safari above all) only let a click start sound.
  const start = useRef(false);
  useLayoutEffect(() => {
    const e = asked(search); if (!e) return;
    start.current = !!(state && state.play) && how !== "POP"; // a shared link, a refresh or the Back button only loads it
    setId(e.link);
  }, [search, key]);
  useLayoutEffect(() => {
    if (!start.current || !audio.current || cur !== asked(search)) return; // not until the right recording is in the player
    start.current = false; if (audio.current.paused) audio.current.play().catch(() => {});
  }, [cur, key]);
  // Pressing an episode plays it (pressing the one already chosen pauses or resumes).
  const pick = (e) => {
    if (e === cur) return toggle(audio.current);
    flushSync(() => setId(e.link)); // swap the recording first, so phones still count this press as "play"
    if (e.audio) toggle(audio.current);
  };
  const words = find.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? episodes.filter((e) => words.every((w) => `#${e.n || ""} ${e.title}`.toLowerCase().includes(w))) : episodes;
  const shown = hits.slice(0, more);
  return (<Page title="Podcast" img={site.pageImages.podcast} hint="site.js → pageImages.podcast">
    <section className="band green center"><div className="wrap">
      <Reveal>
        <h2 className="serif">{podcastIntro}</h2>
        <p className="sub2">{podcastSub.replace("{count}", count)}</p>
        <div className="pgraphic">
          <Pic src={site.podcastGraphic} alt="Some of the episodes: Yishmael vs Yisrael, Ramchal, The French Revolution, Where is the Menorah?, Oral Law, The Rothschilds, Holocaust Shadows, Origins of Christianity, American Beginnings, Rabbi Akiva Eger"
            label="Podcast episode names graphic" hint="site.js → podcastGraphic" ratio="16/9" width="796" height="604" />
        </div>
        {!site.podcastGraphic && <div className="chips">{featured.map((f) => <span key={f}>{f}</span>)}</div>}
        {/* edited on the admin page (Podcast numbers), stored in src/content/numbers.json */}
        <h2 className="serif nhead">{numbers.title}</h2>{numbers.week && <p className="nweek">{numbers.week}</p>}
        <ul className="ncards">{numbers.cards.filter((c) => c.value.trim()).map((c, k) => <li key={k}><b className="serif"><CountUp value={c.value} /></b><span>{c.label}</span>{c.change && <small>{c.change}</small>}</li>)}</ul>
      </Reveal>
    </div></section>

    <section className="band navy"><div className="wrap narrow">
      <h2 className="serif center listen" ref={spot}>Listen here</h2>
      {site.podbeanEmbed
        ? <iframe className="player" title="History for the Curious podcast player" src={site.podbeanEmbed} width="100%" height="315" loading="lazy" allow="autoplay" />
        : cur && <>
          {/* Episodes from the feed play in the site's own player; the older hand-listed ones use the Podbean player. */}
          {cur.audio ? <Player episode={cur} date={when(cur.date)} audioRef={audio} playing={playing} setPlaying={setPlaying} />
            : <>
              {cur.podbeanId && <iframe key={cur.podbeanId} className="player" title={`Podbean player: ${cur.title}`} src={player(cur.podbeanId)} width="100%" height="150" loading="lazy" scrolling="no" allow="autoplay" />}
              <p className="nowplaying">Now showing: <b>{cur.n ? `#${cur.n} ` : ""}{cur.title}</b></p>
            </>}
          {episodes.length > FIRST && <input className="epfind" type="search" value={find} onChange={(e) => { setFind(e.target.value); setMore(FIRST); }}
            placeholder={`Search all ${episodes.length} episodes`} aria-label="Search episodes" />}
          <ul className="eplist" aria-label="Choose an episode">
            {shown.map((e) => <li key={e.link}>
              <button className={e === cur ? "on" : ""} onClick={() => pick(e)} aria-current={e === cur}>
                <em className="ico" aria-hidden="true">{e === cur && playing ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}</em>
                {e.n ? <span>#{e.n}</span> : null}<b>{e.title}</b>{e.date && <i className="epmeta">{when(e.date)}</i>}</button>
              <a href={e.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${e.n ? `episode ${e.n}` : e.title} on Podbean`}><ExternalLink size={16} /></a>
            </li>)}
          </ul>
          {!shown.length && <p className="muted">No episode matches that search.</p>}
          {hits.length > more && <div className="btns mid"><button className="btn ghost" onClick={() => setMore(more + 24)}>Show more episodes</button></div>}
        </>}
      <div className="btns mid"><Btn href={site.podbeanUrl}>All episodes on Podbean <ArrowRight size={18} /></Btn></div>
    </div></section>

    <section className="band green center"><div className="wrap">
      <Reveal><h2 className="serif">Listen on</h2><Platforms />
        <div className="phones"><h3 className="serif">By Telephone</h3>
          <p>{phones.map(([c, n]) => <span key={c}>{c}: <a href={`tel:${n.replace(/\s/g, "")}`}>{n}</a></span>)}</p></div>
      </Reveal>
    </div></section>

    <section className="band navy center"><Reveal className="wrap narrow">
      <h2 className="serif">Sponsor the podcast</h2><p>Reach thousands of curious listeners every week.</p>
      <div className="btns mid"><SponsorBtn>Sponsorship information <ArrowRight size={18} /></SponsorBtn></div>
    </Reveal></section>

    {site.podcastPhoto && <section className="band green"><Reveal className="wrap narrow2">
      <img className="pphoto" src={site.podcastPhoto} alt="Three men recording an episode around a table in the podcast studio, with a poster of hostage Ori Danino" width="1840" height="1427" loading="lazy" />
    </Reveal></section>}
  </Page>);
}

/* ===== /sponsor : edit the words in src/content/sponsor.js ===== */
const enquiry = `mailto:${site.email}?subject=${encodeURIComponent(sponsor.enquiry.subject)}&body=${encodeURIComponent(sponsor.enquiry.body.replace(/\r?\n/g, "\r\n"))}`;
const packWhatsApp = (o) => `${site.whatsappPm}?text=${encodeURIComponent(sponsor.whatsapp.replaceAll("{what}", o.what).replaceAll("{price}", o.price))}`;

export function Sponsor() {
  const [asking, setAsking] = useState(null); const [draft, setDraft] = useState(EMPTY); // the package whose form is open, and what has been typed in it
  // /sponsor#get-involved opens the page at the packages (the donate sidebar's button goes there)
  const { hash, key } = useLocation();
  useEffect(() => { const spot = hash === "#get-involved" && document.getElementById("get-involved"); if (spot) spot.scrollIntoView({ behavior: "instant" }); }, [hash, key]);
  return (<Page title="Sponsor the Podcast" tab="Sponsor the podcast" img={site.pageImages.sponsor} logo hint="site.js → pageImages.sponsor">
    <section className="band navy"><Reveal className="wrap narrow center">
      <p className="lead">{sponsor.intro}</p>
      <ul className="statcards">{sponsor.numbers.map(([n, l]) => <li key={l}><b className="serif"><CountUp value={n.replace("{count}", count)} /></b><span>{l}</span></li>)}</ul>
    </Reveal></section>

    <section className="band green"><div className="wrap">
      <Reveal><h2 className="serif center">Why partner with us</h2></Reveal>
      <div className="cards3 info3">{sponsor.why.map(([t, d], i) => <Reveal key={t} delay={i * 100}><div className="card"><h3 className="serif">{t}</h3><p>{d}</p></div></Reveal>)}</div>
    </div></section>

    <section id="get-involved" className="band navy"><div className="wrap">
      <Reveal><h2 className="serif center">Ways to get involved</h2><p className="lead center splead">{sponsor.optionsIntro}</p></Reveal>
      <div className="packs">{sponsor.options.map((o, i) => <Reveal key={o.name} delay={i * 120}><div className={`pack${o.tag ? " top" : ""}`}>
        {o.tag && <span className="ptag">{o.tag}</span>}
        <h3 className="serif">{o.name}</h3><p>{o.line}</p>
        <p className="price"><b className="serif">{o.price}</b><span>{o.per}</span></p>
        <ul>{o.points.map((t) => <li key={t}><Check size={19} aria-hidden="true" />{t}</li>)}</ul>
        <div className="pbtns"><GoldButton className="btn" aria-haspopup="dialog" onPress={() => setAsking(o)}>{o.button} <ArrowRight size={18} aria-hidden="true" /></GoldButton>
          <a className="packwa" href={packWhatsApp(o)} target="_blank" rel="noopener noreferrer" aria-label={`${o.button}: message us on WhatsApp`} title="Message us on WhatsApp"><WhatsAppLogo size={28} /></a></div>
      </div></Reveal>)}</div>
    </div></section>

    <section className="band green center"><Reveal className="wrap narrow">
      <p className="lead">{sponsor.closing}</p>
      <div className="btns mid"><Btn href={enquiry} target={undefined} rel={undefined}>Enquire about sponsorship <ArrowRight size={18} /></Btn><Btn to="/podcast" className="ghost">Hear the podcast</Btn></div>
    </Reveal></section>
    {asking && <SponsorForm pack={asking} draft={draft} setDraft={setDraft} onClose={() => setAsking(null)} />}
  </Page>);
}
