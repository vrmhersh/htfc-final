import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link, NavLink, Routes, Route, useLocation } from "react-router-dom";
import { Gift, Heart, Menu, X, Linkedin } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { site } from "./content/site.js";
import { WhatsAppLogo } from "./Logos.jsx";
import { GoldButton, GoldLink } from "./ui.jsx";
import { DonatePanel } from "./Donate.jsx";
import Home from "./pages/Home.jsx";
import { NotFound, Region, TourPage, Tours } from "./pages/Tours.jsx";
import { Podcast, Sponsor } from "./pages/Podcast.jsx";
import { About, Lectures, Testimonials, Writings } from "./pages/Pages.jsx";
import Contact from "./pages/Contact.jsx";
import { PodcastMenu, ToursMenu } from "./HeaderMenus.jsx";
const Admin = lazy(() => import("./admin/Admin.jsx")); // the admin page (/admin) is loaded only when someone opens it

const NAV = [["/", "Home"], ["/tours", "Tours"], ["/podcast", "Podcast"], ["/lectures", "Lectures"], ["/writings", "Writings"], ["/testimonials", "Testimonials"], ["/about", "About"], ["/contact", "Contact"]];

function Header({ onDonate }) {
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  const { pathname, hash, key } = useLocation();
  useEffect(() => setOpen(false), [key]); // any link closes the phone menu, even one to the page you are on
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30); on();
    window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on);
  }, []);
  const bar = useRef(null), burger = useRef(null);
  useEffect(() => { // while the phone menu is open: Escape, or a tap outside the header, closes it
    if (!open) return;
    const key = (e) => { if (e.key === "Escape") { setOpen(false); burger.current.focus(); } };
    const tap = (e) => {
      if (bar.current.contains(e.target)) return;
      setOpen(false); // and that tap does nothing else, so it can't open a link by accident
      const swallow = (c) => { c.preventDefault(); c.stopPropagation(); };
      document.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", swallow, true), 400);
    };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", tap);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", tap); };
  }, [open]);
  return (
    <header ref={bar} className={`header${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}>
      <div className="bar">
        <Link to="/" className="logo" aria-label={`${site.name} home`}><img src={site.logo} alt={site.name} /></Link>
        <nav className={open ? "open" : ""} aria-label="Main">
          {NAV.map(([to, t]) => {
            const link = <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>{t}</NavLink>;
            const Drop = { "/tours": ToursMenu, "/podcast": PodcastMenu }[to]; // these two have a dropdown
            return Drop ? <Drop key={to} menuOpen={open}>{link}</Drop> : link;
          })}
          <GoldButton className="donate" aria-haspopup="dialog" onPress={() => { setOpen(false); onDonate(); }}><Gift aria-hidden="true" />Donate</GoldButton>
        </nav>
        {site.thanks && <a className="thanks" href={site.thanks.url} target="_blank" rel="noopener">
          <img src={site.thanks.logo} alt={site.thanks.name} width="360" height="134" /></a>}
        <button ref={burger} type="button" className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

function Supporter() {
  const s = site.thanks; if (!s) return null;
  return (
    <aside className="supporter" aria-label={`With thanks to ${s.name}`}>
      <a className="wrap" href={s.url} target="_blank" rel="noopener">
        <span className="sby"><span>With thanks to</span><img src={s.logo} alt={s.name} width="360" height="134" loading="lazy" /></span>
        <span className="stext"><b>{s.line1}</b><span>{s.line2}</span>
          <img src={s.awards} alt="allAgents Best Lettings Branch awards: silver 2018, gold 2019 to 2024" width="1100" height="104" loading="lazy" /></span>
      </a>
    </aside>
  );
}


function Footer() {
  return (
    <footer className="footer"><div className="wrap">
      <div className="frow"><div className="fbrand"><h3 className="serif">{site.name}</h3>
          <div className="fsocial">
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Join our WhatsApp group"><WhatsAppLogo size={26} /></a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={24} /></a>
          </div></div>
        <div className="flinks">
          {[["/", "Home"], ["/tours", "Tours"], ["/podcast", "Podcast"], ["/lectures", "Lectures"], ["/writings", "Writings"], ["/about", "About"], ["/contact", "Contact"]].map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}
          <GoldLink to="/sponsor" className="fsponsor">Sponsor the podcast</GoldLink>
        </div>
      </div>
      <div className="fbot"><span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span></div>
    </div></footer>
  );
}

// The small Donate button in the bottom right corner. On a computer it glides in once the visitor starts scrolling, and out again at the top of the page.
// On a phone it is always there, because the header's Donate button is tucked inside the menu (.away in styles.css only counts on wide screens).
function FloatingDonate({ onDonate }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 60); on();
    window.addEventListener("scroll", on, { passive: true }); return () => window.removeEventListener("scroll", on);
  }, []);
  return <GoldButton className={`donatefloat${show ? "" : " away"}`} aria-haspopup="dialog" onPress={onDonate}><Heart aria-hidden="true" fill="currentColor" />Donate</GoldButton>;
}

export default function App() {
  const { pathname } = useLocation(); const [giving, setGiving] = useState(false); const donate = () => setGiving(true); // giving: the donate sidebar is open
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return <Suspense fallback={null}><Admin /></Suspense>;
  return (<>
    <Header onDonate={donate} />
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/tours/region/:slug" element={<Region />} />
        <Route path="/tours/:id" element={<TourPage />} />
        <Route path="/podcast" element={<Podcast />} />
        <Route path="/sponsor" element={<Sponsor />} />
        <Route path="/lectures" element={<Lectures />} />
        <Route path="/writings" element={<Writings />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Supporter />
    <Footer />
    <FloatingDonate onDonate={donate} />
    {giving && <DonatePanel onClose={() => setGiving(false)} />}
    <Analytics />
  </>);
}
