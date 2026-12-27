// The donate sidebar (words, amounts and payment links: src/content/donate.js; styles: .dn- in styles.css).
// It slides in from the right, or fills the screen on a phone. Escape, the X, a click beside it or the Back button closes it.
// The browser's own <dialog> keeps the keyboard inside it and returns it to the button that opened it.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown, CreditCard, EyeOff, Flame, Landmark, Lightbulb, Wallet, X } from "lucide-react";
import { donate } from "./content/donate.js";
import { site } from "./content/site.js";
import { GoldButton } from "./ui.jsx";

const ICONS = { wallet: Wallet, card: CreditCard, bank: Landmark };
const SLIDE = 380; // how long the sidebar takes to leave; the same as in styles.css
const show = (cur, n) => cur.sign + n.toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
// "52", "52.50", "£1,000" -> a number; anything else, or less than 1 -> 0
const read = (t) => { const s = t.replace(/[^\d.,-]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(",", "."); return /^\d+(\.\d{1,2})?$/.test(s) && +s >= 1 ? +s : 0; };
const payLink = ({ link }, cur, n) => {
  const l = typeof link === "string" ? link : link[`${cur.code} ${n}`] || link[cur.code] || link.other || "";
  return l.replace(/\{amount\}/g, n).replace(/\{currency\}/g, cur.code);
};

function Extra({ icon: Icon, title, on, set, children }) {
  const ref = useRef(null);
  useEffect(() => { if (on) ref.current.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [on]); // what opened is not left under the Donate bar
  return (<div ref={ref} className={`dn-extra${on ? " on" : ""}`}>
    <label><Icon size={20} aria-hidden="true" /><span>{title}</span><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} /></label>
    {on && children && <div className="dn-more">{children}</div>}
  </div>);
}

export function DonatePanel({ onClose }) {
  const box = useRef(null), head = useRef(null), sum = useRef(null), donateBtn = useRef(null), timer = useRef(0), moved = useRef(false);
  const go = useNavigate(); const { pathname } = useLocation();
  const [code, setCode] = useState(donate.currencies[0].code); const cur = donate.currencies.find((c) => c.code === code);
  const [pick, setPick] = useState(null); // 0, 1, 2 or "other"
  const [other, setOther] = useState(""); const [bad, setBad] = useState(false);
  const [step, setStep] = useState(1); const [paying, setPaying] = useState(false); const [missing, setMissing] = useState(""); const [leaving, setLeaving] = useState(false);
  const [story, setStory] = useState(""); const [ded, setDed] = useState(false); const [kind, setKind] = useState(donate.dedications[0]); const [who, setWho] = useState("");
  const [idea, setIdea] = useState(false); const [topic, setTopic] = useState(""); const [anon, setAnon] = useState(false);
  const amount = pick === "other" ? read(other) : pick === null ? 0 : cur.amounts[pick];

  // ----- opening and closing. Opening adds a step to the browser's history, so Back on a phone closes the sidebar and not the page
  const shut = () => { if (timer.current) return; setLeaving(true); timer.current = setTimeout(() => { if (box.current.open) box.current.close(); onClose(); }, SLIDE); };
  const leave = () => { if (window.history.state && window.history.state.donate) window.history.back(); else shut(); };
  useEffect(() => {
    const root = document.documentElement, bar = window.innerWidth - root.clientWidth, was = [root.style.overflow, document.body.style.paddingRight];
    box.current.showModal(); head.current.focus();
    root.style.overflow = "hidden"; document.body.style.paddingRight = bar ? `${bar}px` : ""; // the page behind stays where it was
    window.history.pushState({ ...window.history.state, donate: true }, "");
    window.addEventListener("popstate", shut);
    return () => { window.removeEventListener("popstate", shut); clearTimeout(timer.current); [root.style.overflow, document.body.style.paddingRight] = was; };
  }, []);
  useEffect(() => { if (moved.current) head.current.focus(); moved.current = true; }, [step]); // a new step: start reading from its heading
  const openSheet = () => { setMissing(""); setPaying(true); setTimeout(() => sum.current && sum.current.focus(), 60); };
  const closeSheet = () => { setPaying(false); setTimeout(() => donateBtn.current && donateBtn.current.querySelector("button").focus(), 60); };
  const choose = (k) => { setPick(k); setBad(false); if (k !== "other") setStep(2); };
  const next = (e) => { e.preventDefault(); if (amount) setStep(2); else setBad(true); };
  const toSponsor = () => {
    if (pathname === "/sponsor") { leave(); setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), SLIDE + 60); return; }
    go("/sponsor", { replace: true }); shut();
  };

  // ----- what the donor added, for the summary and for the email
  const dedication = ded && who.trim() ? `${kind} ${who.trim()}` : "";
  const notes = [dedication && `Dedication: ${dedication}`, story.trim() && `${donate.story} ${story.trim()}`, idea && topic.trim() && `Episode idea: ${topic.trim()}`, anon && "Please keep my name private."].filter(Boolean);
  const mail = (first) => `mailto:${site.email}?subject=${encodeURIComponent(`Donation of ${show(cur, amount)} (${cur.code})`)}&body=${encodeURIComponent([first, ...notes].join("\n\n"))}`;

  return (
    <dialog ref={box} className={`dn${leaving ? " leaving" : ""}`} aria-label="Donate" onCancel={(e) => { e.preventDefault(); if (paying) closeSheet(); else leave(); }}
      onClose={() => { if (!timer.current) leave(); }} onClick={(e) => { if (e.target === box.current) leave(); }}>
      <div className="dn-panel">
        <div className="dn-main" inert={paying ? "" : undefined}>
          <header className="dn-top">
            <button type="button" className="dn-x" onClick={leave} aria-label="Close"><X size={24} /></button>
            {step === 1 ? <><h2 className="serif" ref={head} tabIndex={-1}>{donate.title}</h2><p>{donate.intro}</p></>
              : <><button type="button" className="dn-back" onClick={() => setStep(1)}><ArrowLeft size={18} aria-hidden="true" /> Change amount</button>
                <h2 className="serif" ref={head} tabIndex={-1}>{donate.noteTitle}</h2><p>{donate.noteIntro}</p></>}
          </header>

          {step === 1 && <div className="dn-body" key="1">
            <div className="dn-row"><h3>Choose an amount</h3>
              <span className="dn-cur"><select aria-label="Currency" value={code} onChange={(e) => setCode(e.target.value)}>{donate.currencies.map((c) => <option key={c.code}>{c.code}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span></div>
            <div className="dn-amts">
              {cur.amounts.map((n, k) => <GoldButton key={k} className={`dn-amt${pick === k ? " on" : ""}`} aria-pressed={pick === k} onPress={() => choose(k)}>{show(cur, n)}</GoldButton>)}
              <GoldButton className={`dn-amt dn-other${pick === "other" ? " on" : ""}`} aria-expanded={pick === "other"} onPress={() => choose("other")}>Other</GoldButton>
            </div>
            {pick === "other" && <form className="dn-form" onSubmit={next} noValidate>
              <label htmlFor="dn-own">Your amount</label>
              <div className="dn-own"><span aria-hidden="true">{cur.sign}</span><input id="dn-own" autoFocus inputMode="decimal" autoComplete="off" value={other} aria-invalid={bad} aria-describedby={bad ? "dn-bad" : undefined}
                onChange={(e) => { setOther(e.target.value); setBad(false); }} /></div>
              {bad && <p className="dn-bad" id="dn-bad" role="alert">Please enter an amount of {show(cur, 1)} or more, for example 40.</p>}
              <GoldButton type="submit" className="btn dn-wide">Continue <ArrowRight size={18} aria-hidden="true" /></GoldButton>
            </form>}
            <div className="dn-sponsor"><p>Would you like to support us as a sponsor instead?</p>
              <GoldButton className="btn dn-wide" onPress={toSponsor}>Sponsor the podcast <ArrowRight size={18} aria-hidden="true" /></GoldButton></div>
          </div>}

          {step === 2 && <><div className="dn-body" key="2">
            <label className="dn-lab" htmlFor="dn-story">{donate.story}</label>
            <textarea id="dn-story" rows={3} maxLength={600} placeholder={donate.storyHint} value={story} onChange={(e) => setStory(e.target.value)} />
            <Extra icon={Flame} title="Dedicate this donation" on={ded} set={setDed}>
              <div className="dn-kinds" role="radiogroup" aria-label="Kind of dedication">{donate.dedications.map((d) => <label key={d}><input type="radio" name="dn-kind" checked={kind === d} onChange={() => setKind(d)} /><span>{d}</span></label>)}</div>
              <input aria-label={kind} placeholder="Name or occasion" maxLength={120} value={who} onChange={(e) => setWho(e.target.value)} />
            </Extra>
            <Extra icon={Lightbulb} title="Suggest an episode" on={idea} set={setIdea}>
              <input aria-label="Your episode idea" placeholder="A person, a place or a moment in history" maxLength={200} value={topic} onChange={(e) => setTopic(e.target.value)} />
            </Extra>
            <Extra icon={EyeOff} title="Keep my name private" on={anon} set={setAnon} />
          </div>
          <div className="dn-foot" ref={donateBtn}><GoldButton className="btn dn-wide" onPress={openSheet}>Donate {show(cur, amount)}</GoldButton></div></>}
        </div>

        {paying && <div className="dn-veil" onClick={closeSheet} />}
        {paying && <section className="dn-sheet" aria-labelledby="dn-sum">
          <div className="dn-row"><h3 id="dn-sum" className="serif" ref={sum} tabIndex={-1}>Your donation</h3><button type="button" className="dn-x" onClick={closeSheet} aria-label="Back to the details"><X size={24} /></button></div>
          <p className="dn-total"><span>Total</span><b>{show(cur, amount)} <small>{cur.code}</small></b></p>
          {dedication && <p className="dn-ded">{dedication}</p>}
          <div className="dn-pays">{donate.payments.map((m) => {
            const Icon = ICONS[m.icon] || CreditCard, href = payLink(m, cur, amount), inside = <><Icon size={22} aria-hidden="true" />{m.name}</>;
            return href ? <a key={m.name} className="dn-pay" href={href}>{inside}</a> : <button key={m.name} type="button" className="dn-pay" onClick={() => setMissing(m.name)}>{inside}</button>;
          })}</div>
          {missing ? <p className="dn-note" role="alert">{missing} isn’t available here yet. Please <a href={mail(`I would like to donate ${show(cur, amount)} (${cur.code}).`)}>email us</a> and we will help you donate.</p>
            : notes.length > 0 && <p className="dn-note">We would love to read your note: <a href={mail(`I am donating ${show(cur, amount)} (${cur.code}).`)}>send it to us by email</a>.</p>}
        </section>}
      </div>
    </dialog>
  );
}
