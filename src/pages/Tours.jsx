import { Link, useParams } from "react-router-dom";
import { norm } from "../match.js";
import { Rich } from "../rich.jsx";
import { Glance, hasGlance, room } from "../TourGlance.jsx";
import { MiniPlayer } from "../Player.jsx";
import { tourEpisodes } from "../episodes.js";
import { places, groups } from "../content/places.js";
import { useRef } from "react";
import { ArrowDown, ArrowRight, Mail } from "lucide-react";
import { site } from "../content/site.js";
import { tours } from "../content/tours.js";
import { regions } from "../content/regions.js";
import { WhatsAppLogo } from "../Logos.jsx";
import { Btn, Credits, Gallery, Page, Pic, PlaceGrid, Reveal, Status, TourCard, TourRow, Voices, dates, past, today, upcoming } from "../ui.jsx";
import { tourPictures } from "../pictures.js";

// The picture for a tour on the Tours page: its own image, the shared private picture, or the first one from the picture library.
const cardPic = (t) => { const own = t.image || (t.status === "private" ? site.privateImage : ""); return own ? { img: own } : { pic: tourPictures(t).first }; };

const WaBtn = () => <Btn href={site.whatsapp} className="ghost"><WhatsAppLogo size={20} className="wa-ic" /> Join our WhatsApp group</Btn>;

export function NotFound() {
  return <Page title="Page not found"><section className="band navy"><div className="wrap narrow center">
    <p>Sorry, we could not find that page. It may have moved when the website was rebuilt.</p>
    <div className="btns mid"><Btn to="/">Home</Btn><Btn to="/tours" className="ghost">Tours</Btn></div></div></section></Page>;
}

/* ===== /tours : upcoming tours, then past tours, then the three region pictures ===== */
export function Tours() {
  const up = upcoming(), pa = past();
  const cards = up.map((t) => ({ t, ...cardPic(t) }));
  return (<Page title="Tours" img={site.pageImages.tours} hint="site.js → pageImages.tours">
    <section className="band navy"><div className="wrap">
      <h2 className="serif">Upcoming tours</h2>
      {up.length ? <div className="cards3 tcards">{cards.map((c, k) => <Reveal key={c.t.id} delay={(k % 3) * 100}><TourCard {...c} /></Reveal>)}</div>
        : <p>New tours will be announced soon. Join the WhatsApp group to hear first.</p>}
      <Credits pics={cards.map((c) => c.pic)} />
    </div></section>

    <section className="band green"><div className="wrap narrow">
      <h2 className="serif">Past tours</h2><p>{site.pastCountries}</p>
      {pa.length > 0 && <div className="tlist dim">{pa.map((t) => <TourRow key={t.id} t={t} />)}</div>}
    </div></section>

    <section className="band navy"><div className="wrap"><div className="cards3">
      {regions.map((r, k) =>
        <Reveal key={r.slug} delay={k * 100}>
          <Link to={`/tours/region/${r.slug}`} className="tile">
            <Pic src={r.img} alt="" label={r.title} hint="src/content/regions.js → img" ratio="4/3" />
            <h3 className="serif">{r.title}</h3>
          </Link>
        </Reveal>)}
    </div>
    </div></section>

    <section className="band green"><div className="wrap narrow center">
      {site.toursIntro.map((p) => <p key={p}>{p}</p>)}
      <div className="btns mid"><WaBtn /></div>
    </div></section>
  </Page>);
}

/* ===== /tours/region/western-europe etc : a gallery of pictures with captions, nothing else ===== */
export function Region() {
  const { slug } = useParams(); const r = regions.find((x) => x.slug === slug);
  if (!r) return <NotFound />;
  return (<Page title={r.title} tab={`${r.title} photos`} img={r.img} tall={!!r.focus} focus={r.focus} hint="src/content/regions.js → img">
    <section className="band navy"><div className="wrap">
      <Gallery items={r.gallery} hint="src/content/regions.js → gallery" />
    </div></section>
  </Page>);
}

/* ===== /tours/some-tour : every tour has its own page ===== */
export function TourPage() {
  const { id } = useParams(); const cardRef = useRef(null); const t = tours.find((x) => x.id === id && !x.hidden);
  if (!t) return <NotFound />;
  const priv = t.status === "private"; const over = t.end < today();
  const own = t.image || (priv ? site.privateImage : ""); // the starred picture (private tours may share one: site.js)
  const lib = tourPictures(t);                      // the places' pictures, from the picture library
  // The banner carousel: the starred picture first, then the tour's own photos, then the places' pictures (no star: places first)
  const placeShots = lib.banner.map((p) => p.src(1920)), ownShots = (t.gallery || []).map((g) => (typeof g === "string" ? g : g.img));
  const slides = [...new Set(own ? [own, ...ownShots, ...placeShots] : [...placeShots, ...ownShots])].slice(0, 12);
  const banner = slides.length ? "" : own || site.pageImages.tours;
  const open = !priv && !over; // can people still join? (private tours show everything except the way to join)
  const toCard = () => { cardRef.current.scrollIntoView({ block: "center" }); cardRef.current.focus({ preventScroll: true }); };
  const full = t.status === "soldout" || t.status === "waitlist";
  // Register interest: opens WhatsApp or an email with the message already written (numbers and addresses: site.js)
  const tourName = `${t.title.trim()} (${dates(t)})`;
  const hello = priv ? `Hello, I saw your private tour on the website: ${tourName}. I'm interested in joining an open tour, or arranging one for our community.`
    : full ? `Hello, please add me to the waiting list for this tour: ${tourName}.` : `Hello, I'm interested in this tour: ${tourName}. Please send me more details.`;
  const waLink = `${site.whatsappPm}?text=${encodeURIComponent(hello)}`;
  const mailLink = `mailto:${site.adminEmail}?subject=${encodeURIComponent(`${priv ? "A tour like" : full ? "Waiting list:" : "Tour enquiry:"} ${tourName}`)}&body=${encodeURIComponent(hello)}`;
  // price: "on request", separate lines (admin page), or one written sentence (older tours)
  const priceLines = t.priceOnRequest ? [] : [...(t.prices || []).filter((l) => l.amount).map((l) => (l.label ? `${l.label}: ${l.amount}` : l.amount)), ...(t.flights ? [`Flights ${t.flights}`] : [])];
  // your own photos sit in the same "Where we go" grid as the picture-library photos, after them
  const mine = (t.gallery || []).map((g) => (typeof g === "string" ? { img: g } : g))
    .map((g) => ({ key: g.img, src: () => g.img, caption: g.caption || "", place: g.place || "", own: true }));
  const grid = [...lib.cards, ...mine];
  const eps = tourEpisodes(t, { places, groups, tours }); // podcast episodes: chosen on the admin page, otherwise matched automatically
  let green = false; const tone = () => { green = !green; return green ? "green" : "navy"; }; // the bands under the first one alternate
  const hasInfo = t.summary || (t.details && t.details.length) || t.leaders || t.price || priceLines.length || t.priceOnRequest;
  return (<Page title={t.title} img={banner} imgs={slides} tall={slides.length > 1 || (!own && slides.length > 0)} hint="this tour's image in src/content/tours.js">
    <section className="band navy">{hasGlance(t) && <div className="wrap"><Glance t={t} /></div>}<div className="wrap narrow">
      {hasGlance(t) ? <p className="eyebrow pillsonly"><Status t={{ ...t, note: t.note && room(t) && norm(t.note.trim()) === norm(room(t)) ? "" : t.note }} /></p> : <p className="eyebrow">{dates(t)} <Status t={t} /></p>}
        {t.summary && <p className="lead">{t.summary}</p>}
        {(t.details || []).map((p, k) => <p key={k}><Rich text={p} /></p>)}
        {t.leaders && <p><b>Accompanied by:</b> {t.leaders}</p>}
        {priv ? null : t.priceOnRequest ? <p><b>Price:</b> on request</p>
          : priceLines.length ? <div className="plines"><b>Price</b><ul>{priceLines.map((l) => <li key={l}>{l}</li>)}</ul></div>
          : t.price && <p><b>Price:</b> {t.price}</p>}
        {!hasInfo && !priv && <p>Full details for this tour will be added soon. To ask a question or register your interest, please get in touch.</p>}
        {over && <p className="muted">This tour has taken place.{!priv && " See the upcoming tours for what is next."}</p>}
        {!open && !priv ? null
          : <div className="btns"><button type="button" className="btn" onClick={toCard}>{priv ? "Arrange a tour like this" : full ? "Join the waiting list" : "Register interest"} <ArrowDown size={18} /></button></div>}
      {over && !priv && <div className="btns"><Btn to="/tours" className="ghost">All tours</Btn></div>}
    </div></section>

    {grid.length > 0 && <section className={`band ${tone()}`}><div className="wrap">
      <Reveal><h2 className="serif center">Where we go</h2></Reveal>
      <PlaceGrid pics={grid} /><Credits pics={[...lib.banner, ...lib.cards]} />
    </div></section>}
    {/* register interest: after the last photo; the button at the top scrolls down to it */}
    {(open || priv) && <section className={`band ${tone()}`}><div className="wrap narrow">
      <div className="treg" id="register" ref={cardRef} tabIndex={-1}><h3 className="serif">{priv ? site.privateTitle : full ? "Join the waiting list" : "Register your interest"}</h3>
            <p>{priv ? site.privateText : "Send us a message and we'll reply with the details. There's no commitment."}</p>
            <div className="btns"><Btn href={waLink}><WhatsAppLogo size={20} className="wa-ic dark" /> Message us on WhatsApp</Btn>
              <a className="btn ghost" href={mailLink}><Mail size={18} /> Send an email</a></div>
            <p className="tgroup">{priv && <><Link to="/tours">See our upcoming tours</Link>, or </>}<a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{priv ? "join" : "Join"} our WhatsApp group</a> for news of future tours.</p></div>
    </div></section>}
    {eps.length > 0 && <section className={`band ${tone()} center`}><div className="wrap narrow">
      <Reveal><h2 className="serif">{over || priv ? "The history behind this tour" : "Listen before you travel"}</h2>
        <p className="sub2">From our History for the Curious podcast</p></Reveal>
      <div className="minis">{eps.map((e) => <MiniPlayer key={e.link} preload="none" src={e.audio} title={`${e.n ? `#${e.n} ` : ""}${e.title}`}
        sub={e.date ? new Date(e.date + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "Press play to listen"} />)}</div>
      <div className="btns mid"><Btn to="/podcast" className="ghost">All podcast episodes <ArrowRight size={18} /></Btn></div>
    </div></section>}
    <Voices tour={t} tone={tone()} />
  </Page>);
}
