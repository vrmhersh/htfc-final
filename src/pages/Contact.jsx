import { useSearchParams } from "react-router-dom";
import { ArrowRight, Linkedin, Mail, Phone } from "lucide-react";
import { site } from "../content/site.js";
import { WhatsAppLogo } from "../Logos.jsx";
import { Btn, Page } from "../ui.jsx";

export default function Contact() {
  // Buttons elsewhere (tour enquiry, speaking, sponsorship) pass a subject, which is filled into the email links.
  const [q] = useSearchParams(); const tour = q.get("tour");
  const subject = tour ? `Tour enquiry: ${tour}` : q.get("topic");
  const mail = (a) => `mailto:${a}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

  return (<Page title="Contact" img={site.pageImages.contact} hint="site.js → pageImages.contact">
    <section className="band navy"><div className="wrap two">
      <img className="round cphoto" src="/img/contact.jpg" alt="Rabbi Aubrey Hersh in a History for the Curious cap" />

      <div className="info">
        <h2 className="serif">Get in touch</h2>
        <p className="lead2">Whether you are enquiring about a heritage tour, arranging a speaking engagement or exploring a podcast sponsorship, we would love to hear from you. Reach us directly below.</p>
        <ul className="clist">
          <li><Mail size={20} /><span>Email: <a href={mail(site.email)}>{site.email}</a></span></li>
          <li><Mail size={20} /><span>Speaking arrangements: <a href={mail(site.email)}>{site.email}</a></span></li>
          <li><Mail size={20} /><span>Admin: <a href={mail(site.adminEmail)}>{site.adminEmail}</a></span></li>
          <li><Phone size={20} /><span>Phone: <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></span></li>
          <li><WhatsAppLogo size={22} /><span><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">Join our WhatsApp group</a></span></li>
          <li><WhatsAppLogo size={22} /><span>Message us on WhatsApp: <a href={site.whatsappPm} target="_blank" rel="noopener noreferrer">{site.whatsappPmDisplay}</a></span></li>
          <li><Linkedin size={20} /><span><a href={site.linkedin} target="_blank" rel="noopener noreferrer">Rabbi Aubrey Hersh on LinkedIn</a></span></li>
        </ul>
        <div className="btns"><Btn to="/sponsor" className="ghost sponsorbtn">Sponsor the podcast <ArrowRight size={18} />{[1, 2, 3, 4].map((n) => <span key={n} className={`spk s${n}`} aria-hidden="true">✦</span>)}</Btn></div>
      </div>
    </div></section>
  </Page>);
}
