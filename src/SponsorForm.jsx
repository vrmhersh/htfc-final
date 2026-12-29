// The form that "Sponsor an episode" and "Sponsor a series" open (its words: src/content/sponsor.js).
// With a form key in site.js the answers go straight to your inbox. Without one, they are handed to the visitor's own email app, filled in.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { site } from "./content/site.js";
import { sponsor } from "./content/sponsor.js";
import { useSidebar } from "./Sidebar.jsx";
import { GoldButton } from "./ui.jsx";

export const EMPTY = { name: "", email: "", phone: "", company: "", kind: "", details: "", botcheck: false };
const F = sponsor.form;

export function SponsorForm({ pack, draft, setDraft, onClose }) { // draft is kept by the page, so closing by accident loses nothing
  const { head, leave, dialog } = useSidebar(onClose);
  const [bad, setBad] = useState({}); const [state, setState] = useState("form"); // form, sending, failed, mail (handed to their email app) or sent
  const form = useRef(null), firstName = useRef(""), was = useRef("form");
  useEffect(() => { if ((state === "sent" || state === "mail") && was.current !== state) head.current.focus(); was.current = state; }, [state]);
  const put = (k) => (e) => { const v = e.target.value; setDraft((d) => ({ ...d, [k]: v })); if (bad[k]) setBad((b) => ({ ...b, [k]: false })); };

  const subject = F.subject.replaceAll("{what}", pack.what);
  const answers = [["Name", draft.name], ["Email", draft.email], ["Phone", draft.phone], ["Company", draft.company], ["Dedication or brand", draft.kind], ["Details", draft.details]].map(([k, v]) => [k, v.trim()]).filter(([, v]) => v);
  const mail = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent([`Sponsorship: ${pack.name}, ${pack.price}`, "", ...answers.map(([k, v]) => `${k}: ${v}`)].join("\n").replace(/\r?\n/g, "\r\n"))}`;

  const send = async () => {
    if (state === "sending") return;
    const wrong = { name: !draft.name.trim(), email: !/^\S+@\S+\.\S+$/.test(draft.email.trim()) }; setBad(wrong);
    const first = Object.keys(wrong).find((k) => wrong[k]); if (first) { form.current.elements[first].focus(); return; }
    if (!site.formKey) { window.location.href = mail; setState("mail"); return; }
    setState("sending");
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000);
    try {
      const { Name, Email, ...rest } = Object.fromEntries(answers);
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: site.formKey, subject, from_name: "History for the Curious website", name: Name, email: Email, Sponsorship: `${pack.name}, ${pack.price}`, ...rest, ...(draft.botcheck && { botcheck: true }) }) });
      const reply = await r.json(); if (!r.ok || !reply.success) throw new Error();
      firstName.current = Name.split(/\s+/)[0]; setDraft(EMPTY); setState("sent");
    } catch { setState("failed"); } finally { clearTimeout(late); }
  };

  const field = (k, label, more = {}, optional = false) => (<div className="sf-field">
    <label className="dn-lab" htmlFor={`sf-${k}`}>{label} {optional && <small>(optional)</small>}</label>
    <input id={`sf-${k}`} name={k} maxLength={150} value={draft[k]} onChange={put(k)} required={!optional} aria-invalid={!!bad[k]} aria-describedby={bad[k] ? `sf-${k}-bad` : undefined} {...more} />
    {bad[k] && <p className="dn-bad" id={`sf-${k}-bad`}>{k === "email" ? "Please enter your email address, so we can reply." : "Please enter your name."}</p>}</div>);
  const done = state === "sent" || state === "mail";

  return (
    <dialog {...dialog()} aria-label={pack.button}>
      <div className="dn-panel"><div className="dn-main">
        <header className="dn-top">
          <button type="button" className="dn-x" onClick={leave} aria-label="Close"><X size={24} /></button>
          <h2 className="serif" ref={head} tabIndex={-1}>{state === "sent" ? `Thank you, ${firstName.current}` : state === "mail" ? "Nearly there" : pack.button}</h2>
          <p>{state === "sent" ? F.sent : state === "mail" ? "Your email app should have opened with your answers filled in. Press send there and they will reach us." : <><b>{pack.price}</b> {pack.per}. {F.intro}</>}</p>
        </header>
        {done ? <div className="dn-body sf-done" key="done">
          {state === "mail" && <p>Did nothing open? Email us at <a href={mail}>{site.email}</a>, or <a href={site.whatsappPm} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.</p>}
          <GoldButton className="btn dn-wide" onPress={leave}>Close</GoldButton>
        </div> : <>
          <div className="dn-body" key="form"><form className="sf" ref={form} noValidate onSubmit={(e) => { e.preventDefault(); send(); }}>
            {field("name", "Your name", { autoComplete: "name" })}
            {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
            {field("phone", "Phone", { type: "tel", autoComplete: "tel" }, true)}
            {field("company", "Company", { autoComplete: "organization" }, true)}
            <fieldset><legend className="dn-lab">{F.kindTitle}</legend>
              <div className="dn-kinds sf-kinds">{F.kinds.map((k) => <label key={k}><input type="radio" name="kind" checked={draft.kind === k} onChange={() => setDraft((d) => ({ ...d, kind: k }))} /><span>{k}</span></label>)}</div></fieldset>
            <div className="sf-field"><label className="dn-lab" htmlFor="sf-details">{F.details} <small>(optional)</small></label>
              <textarea id="sf-details" name="details" rows={4} maxLength={1500} placeholder={F.detailsHint} value={draft.details} onChange={put("details")} /></div>
            <input type="checkbox" name="botcheck" className="sf-trap" tabIndex={-1} aria-hidden="true" checked={draft.botcheck} onChange={(e) => { const v = e.target.checked; setDraft((d) => ({ ...d, botcheck: v })); }} />
            <button type="submit" hidden>Send</button>
          </form></div>
          <div className="dn-foot">
            {state === "failed" && <p className="dn-bad sf-failed" role="alert">Sorry, that did not send. Please try again, or <a href={mail}>send it by email</a>.</p>}
            <GoldButton className="btn dn-wide" aria-busy={state === "sending"} onPress={send}>{state === "sending" ? "Sending…" : site.formKey ? "Send enquiry" : "Continue by email"} {state !== "sending" && <ArrowRight size={18} aria-hidden="true" />}</GoldButton></div>
        </>}
      </div></div>
    </dialog>
  );
}
