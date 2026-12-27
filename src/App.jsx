import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link, NavLink, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Gift, Menu, X, Linkedin } from "lucide-react";
import { Analytics } from "@vercel/analytics/react";
import { site } from "./content/site.js";
import { WhatsAppLogo } from "./Logos.jsx";
import Home from "./pages/Home.jsx";
import { NotFound, Region, TourPage, Tours } from "./pages/Tours.jsx";
import { Podcast, Sponsor } from "./pages/Podcast.jsx";
import { About, Lectures, Testimonials, Writings } from "./pages/Pages.jsx";
import Contact from "./pages/Contact.jsx";
const Admin = lazy(() => import("./admin/Admin.jsx")); // the admin page (/admin) is loaded only when someone opens it

const NAV = [["/", "Home"], ["/tours", "Tours"], ["/podcast", "Podcast"], ["/lectures", "Lectures"], ["/writings", "Writings"], ["/testimonials", "Testimonials"], ["/about", "About"], ["/contact", "Contact"]];

// The gold Donate button. On a computer the black glides across on hover (styles: nav a.donate).
// On a phone a tap plays the same glide first, then opens the page, so it is seen before the menu closes.
const GLIDE = 420;
function DonateLink({ onDone }) {
  const [lit, setLit] = useState(false); const touch = useRef(false), timer = useRef(0); const go = useNavigate();
  useEffect(() => () => clearTimeout(timer.current), []);
  const off = (ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => setLit(false), ms); };
  const down = (e) => { touch.current = e.pointerType !== "mouse"; if (touch.current) { clearTimeout(timer.current); setLit(true); } };
  const click = (e) => {
    const plain = !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
    if (!touch.current || !e.detail || !plain || matchMedia("(prefers-reduced-motion: reduce)").matches) { onDone(); return; }
    e.preventDefault(); clearTimeout(timer.current);
    timer.current = setTimeout(() => { setLit(false); onDone(); go("/sponsor"); }, GLIDE);
  };
  return <NavLink to="/sponsor" className={({ isActive }) => `donate${isActive ? " active" : ""}${lit ? " lit" : ""}`}
    onPointerDown={down} onPointerUp={() => touch.current && off(700)} onPointerCancel={() => off(0)} onClick={click}>
    <Gift aria-hidden="true" />Donate<span className="dglide" aria-hidden="true"><i><b><Gift />Donate</b></i></span></NavLink>;
}

function Header() {
  const [open, setOpen] = useState(false); const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => { setOpen(false); if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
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
          {NAV.map(([to, t]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>{t}</NavLink>)}
          <DonateLink onDone={() => setOpen(false)} />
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

// The footer's small version of the gold sponsorship button: fills with gold on hover, or by itself when it comes on screen
function FootSponsor() {
  const ref = useRef(null); const [lit, setLit] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= 0.99) setLit(true); else if (!e.isIntersecting) setLit(false); }, { threshold: [0, 1] });
    io.observe(ref.current); return () => io.disconnect();
  }, []);
  return <Link ref={ref} to="/sponsor" className={`fsponsor${lit ? " lit" : ""}`}>Sponsor the podcast</Link>;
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
          <FootSponsor />
        </div>
      </div>
      <div className="fbot"><span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span></div>
    </div></footer>
  );
}

export default function App() {
  const { pathname } = useLocation();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return <Suspense fallback={null}><Admin /></Suspense>;
  return (<>
    <Header />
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
    <Analytics />
  </>);
}
