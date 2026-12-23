// The website's admin page (/admin): log in, change tours, places and testimonials, then Save and publish.
// Saving goes through api/admin.js, which writes the change to GitHub; Vercel then republishes the website.
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ExternalLink, Loader2, LogOut, RotateCcw, Save, X } from "lucide-react";
import "./admin.css";
import { site } from "../content/site.js";
import { call, clone, placePics } from "./api.js";
import { Ctx } from "./bits.jsx";
import ToursTab, { tourKey, tourProblems } from "./ToursTab.jsx";
import PlacesTab from "./PlacesTab.jsx";
import TestimonialsTab, { quoteProblems } from "./TestimonialsTab.jsx";
import NumbersTab, { numberProblems } from "./NumbersTab.jsx";

const PATHS = { tours: "src/content/tours.json", places: "src/content/places.json", testimonials: "src/content/testimonials.json", numbers: "src/content/numbers.json" };
const TABS = [["tours", "Tours"], ["places", "Places"], ["testimonials", "Testimonials"], ["numbers", "Podcast numbers"]];
// What actually gets saved: helper fields (starting with _) and empty leftovers are taken out
const prepare = {
  tours: (ts) => ts.map((t) => Object.fromEntries(Object.entries(t).filter(([k]) => !k.startsWith("_")))),
  places: (d) => ({ ...d, groups: d.groups.filter((g) => g.match.length && g.places.length) }),
  testimonials: (d) => ({ ...d, testimonials: d.testimonials.filter((y) => y.quotes.length) }),
  numbers: (d) => d,
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function describe(base, next, dirty) { // the commit message, in plain words
  const parts = [];
  if (dirty.tours) {
    const ids = (l) => l.map((t) => t.id);
    const added = next.tours.filter((t) => !ids(base.tours).includes(t.id)).map((t) => t.title);
    const gone = base.tours.filter((t) => !ids(next.tours).includes(t.id)).map((t) => t.title);
    const changed = next.tours.filter((t) => { const o = base.tours.find((x) => x.id === t.id); return o && !same(o, t); }).map((t) => t.title);
    parts.push(`Tours: ${[added.length && `added ${added.join(", ")}`, changed.length && `changed ${changed.join(", ")}`, gone.length && `removed ${gone.join(", ")}`].filter(Boolean).join("; ") || "updated"}`);
  }
  if (dirty.places) {
    const keys = (l) => l.places.map((p) => p.key);
    const added = next.places.places.filter((p) => !keys(base.places).includes(p.key)).map((p) => p.name);
    const gone = base.places.places.filter((p) => !keys(next.places).includes(p.key)).map((p) => p.name);
    const changed = next.places.places.filter((p) => { const o = base.places.places.find((x) => x.key === p.key); return o && !same(o, p); }).map((p) => p.name);
    parts.push(`Places: ${[added.length && `added ${added.join(", ")}`, changed.length && `changed ${changed.join(", ")}`, gone.length && `removed ${gone.join(", ")}`].filter(Boolean).join("; ") || "wider names updated"}`);
  }
  if (dirty.testimonials) parts.push("Testimonials updated");
  if (dirty.numbers) parts.push(`Podcast numbers: ${next.numbers.week}`);
  return parts.join(". ");
}

export default function Admin() {
  const [me, setMe] = useState(undefined); const [setup, setSetup] = useState([]);
  const [base, setBase] = useState(null); const [draft, setDraft] = useState(null); const [loadErr, setLoadErr] = useState("");
  const [tab, setTab] = useState(() => (TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : "tours"));
  const [uploads, setUploads] = useState([]); const [previews, setPreviews] = useState({});
  const [notice, setNotice] = useState(null); const [saving, setSaving] = useState(false); const [track, setTrack] = useState(null);
  const say = (kind, text, extra) => setNotice({ kind, text, extra, at: Date.now() });

  useEffect(() => {
    document.title = `Website admin | ${site.name}`;
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex, nofollow"; document.head.appendChild(m);
    call("me").then((r) => { setSetup(r.setup || []); setMe(r.name || null); }).catch((e) => { setSetup([e.message]); setMe(null); });
    return () => m.remove();
  }, []);
  useEffect(() => { if (me && !draft) load(); }, [me]); // after logging in again, unsaved changes are kept
  useEffect(() => { history.replaceState(null, "", `#${tab}`); }, [tab]);

  async function load(keepDraft) {
    try {
      const d = await call("load"); setLoadErr("");
      setBase(d);
      if (!keepDraft) setDraft({ tours: d.files.tours.map((t) => ({ ...t, _k: tourKey() })), places: clone(d.files.places), testimonials: clone(d.files.testimonials), numbers: clone(d.files.numbers) });
    } catch (e) { if (e.status === 401) setMe(null); else setLoadErr(e.message); }
  }

  const prepared = useMemo(() => draft && { tours: prepare.tours(draft.tours), places: prepare.places(draft.places), testimonials: prepare.testimonials(draft.testimonials), numbers: prepare.numbers(draft.numbers) }, [draft]);
  const dirty = useMemo(() => prepared && base ? Object.fromEntries(Object.keys(PATHS).map((k) => [k, !same(prepared[k], base.files[k])])) : {}, [prepared, base]);
  const anyDirty = Object.values(dirty).some(Boolean);
  const tProblems = useMemo(() => draft ? tourProblems(draft.tours) : [], [draft]);
  const blocking = useMemo(() => !draft ? [] : [
    ...(dirty.tours ? draft.tours.flatMap((t, i) => tProblems[i].map((p) => `${t.title || "New tour"}: ${p}`)) : []),
    ...(dirty.places ? draft.places.places.filter((p) => !p.name.trim()).map(() => "A place has no name.") : []),
    ...(dirty.testimonials ? quoteProblems(draft.testimonials) : []),
    ...(dirty.numbers ? numberProblems(draft.numbers) : []),
  ], [draft, dirty, tProblems]);

  useEffect(() => { // warn before leaving with unsaved changes
    if (!anyDirty) return;
    const stop = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", stop); return () => window.removeEventListener("beforeunload", stop);
  }, [anyDirty]);

  useEffect(() => { // after saving: watch the website being republished and the pictures being found
    if (!track || track.finished) return;
    const id = setTimeout(async () => {
      try {
        const s = await call("status", { query: `&sha=${track.sha}` });
        const next = { ...track, deploy: s.deploy, pictures: s.pictures };
        if (track.pictures !== "done" && s.pictures === "done") { await load(anyDirty); next.found = true; }
        const deployDone = ["success", "failure", "error", "unknown"].includes(s.deploy);
        const picsDone = !track.needPics || ["done", "failed", "unknown"].includes(s.pictures);
        if ((deployDone && picsDone) || Date.now() - track.started > 15 * 60e3) next.finished = true;
        setTrack(next);
      } catch { setTrack({ ...track, finished: true }); }
    }, 8000);
    return () => clearTimeout(id);
  }, [track]);

  async function save() {
    if (blocking.length || !anyDirty || saving) return;
    setSaving(true); setNotice(null);
    const changes = {}, bases = {};
    for (const k of Object.keys(PATHS)) if (dirty[k]) { changes[PATHS[k]] = prepared[k]; bases[PATHS[k]] = base.shas[PATHS[k]]; }
    const text = JSON.stringify(changes); const used = uploads.filter((u) => text.includes(u.src));
    const needPics = dirty.places && prepared.places.places.some((p) => !(p.pictures && p.pictures.length) && placePics(p, base.files.pictures).filter((x) => !x.skipped).length < 3);
    try {
      const r = await call("save", { method: "POST", body: { changes, bases, uploads: used.map(({ path, blob }) => ({ path, blob })), message: describe(base.files, prepared, dirty) } });
      setBase((b) => ({ ...b, head: r.commit, files: { ...b.files, ...Object.fromEntries(Object.keys(PATHS).filter((k) => dirty[k]).map((k) => [k, clone(prepared[k])])) }, shas: { ...b.shas, ...r.shas } }));
      setUploads((us) => us.filter((u) => !used.includes(u)));
      setTrack({ sha: r.commit, started: Date.now(), deploy: "pending", pictures: "none", needPics });
    } catch (e) {
      if (e.status === 401) { say("bad", "You were logged out. Please log in again; your changes on this page are still here until you leave it."); setMe(null); }
      else if (e.status === 409) say("bad", `${e.message} Reload to get the latest version (the changes you made on this page since your last save will be lost).`, "reload");
      else say("bad", e.message);
    } finally { setSaving(false); }
  }

  if (me === undefined) return <div className="adm acenter"><Loader2 className="spin" /> Loading…</div>;
  if (!me) return <Login setup={setup} onIn={(name) => setMe(name)} hasDraft={!!draft} />;

  return (<Ctx.Provider value={{ repo: base?.repo, branch: base?.branch, pictures: base?.files.pictures, previews, say,
    addUpload: (u) => { setUploads((us) => [...us, u]); setPreviews((p) => ({ ...p, [u.src]: u.preview })); } }}>
    <div className="adm">
      <header className="abar">
        <img src={site.logo} alt="" className="alogo" />
        <div className="atitle"><b>Website admin</b><span>Signed in as {me}</span></div>
        <nav className="atabs" aria-label="Sections">{TABS.map(([k, l]) => <button key={k} type="button" className={tab === k ? "on" : ""} onClick={() => setTab(k)}>
          {l}{dirty[k] && <i className="adot" aria-label="unsaved changes" />}</button>)}</nav>
        <div className="aright">
          <a href="/" target="_blank" rel="noopener" className="alink"><ExternalLink size={15} /> View website</a>
          <button type="button" className="alink" onClick={async () => { if (anyDirty && !window.confirm("You have unsaved changes. Log out anyway?")) return; await call("logout", { method: "POST", body: {} }).catch(() => {}); setMe(null); setDraft(null); }}><LogOut size={15} /> Log out</button>
        </div>
      </header>

      {notice && <div className={`atoast ${notice.kind}`} role={notice.kind === "bad" ? "alert" : "status"}>
        {notice.kind === "bad" ? <AlertTriangle size={18} /> : <Check size={18} />}<span>{notice.text}</span>
        {notice.extra === "reload" && <button type="button" className="abtn small" onClick={() => { setNotice(null); load(); }}>Reload</button>}
        <button type="button" className="aicon" aria-label="Close" onClick={() => setNotice(null)}><X size={16} /></button></div>}

      <main className="amain">
        {loadErr && <div className="abox bad"><AlertTriangle size={18} /><div><b>Could not load the website's content.</b> {loadErr}
          <div><button type="button" className="abtn small" onClick={() => load()}>Try again</button></div></div></div>}
        {!draft && !loadErr && <p className="acenter"><Loader2 className="spin" /> Loading the tours, places and testimonials…</p>}
        {draft && tab === "tours" && <ToursTab tours={draft.tours} problems={tProblems} publishedIds={base.files.tours.filter((t) => !t.hidden).map((t) => t.id)}
          setTours={(fn) => setDraft((d) => ({ ...d, tours: typeof fn === "function" ? fn(d.tours) : fn }))}
          placesData={draft.places} setPlacesData={(fn) => setDraft((d) => ({ ...d, places: typeof fn === "function" ? fn(d.places) : fn }))} />}
        {draft && tab === "places" && <PlacesTab placesData={draft.places} tours={draft.tours}
          setPlacesData={(fn) => setDraft((d) => ({ ...d, places: typeof fn === "function" ? fn(d.places) : fn }))}
          setTours={(fn) => setDraft((d) => ({ ...d, tours: typeof fn === "function" ? fn(d.tours) : fn }))} />}
        {draft && tab === "testimonials" && <TestimonialsTab data={draft.testimonials} tours={draft.tours}
          setData={(fn) => setDraft((d) => ({ ...d, testimonials: typeof fn === "function" ? fn(d.testimonials) : fn }))} />}
        {draft && tab === "numbers" && <NumbersTab data={draft.numbers} setData={(fn) => setDraft((d) => ({ ...d, numbers: fn(d.numbers) }))} />}
      </main>

      {draft && <footer className={`asave${anyDirty ? " dirty" : ""}`}>
        <div className="amsg">
          {anyDirty ? <>
            <b>Unsaved changes:</b> {TABS.filter(([k]) => dirty[k]).map(([, l]) => l).join(", ")}
            {blocking.length > 0 && <span className="aerr"><AlertTriangle size={15} /> {blocking[0]}{blocking.length > 1 && ` (and ${blocking.length - 1} more)`}</span>}
          </> : <Progress track={track} />}
        </div>
        {anyDirty && <button type="button" className="abtn ghost" disabled={saving} onClick={() => { if (window.confirm("Undo all the changes you haven't saved?")) setDraft({ tours: base.files.tours.map((t) => ({ ...t, _k: tourKey() })), places: clone(base.files.places), testimonials: clone(base.files.testimonials), numbers: clone(base.files.numbers) }); }}><RotateCcw size={16} /> Undo changes</button>}
        <button type="button" className="abtn gold" disabled={!anyDirty || saving || blocking.length > 0} onClick={save}>
          {saving ? <><Loader2 size={18} className="spin" /> Saving…</> : <><Save size={18} /> Save and publish</>}</button>
      </footer>}
    </div>
  </Ctx.Provider>);
}

function Progress({ track }) {
  if (!track) return <span className="muted">Everything is saved.</span>;
  const live = track.deploy === "success", failed = ["failure", "error"].includes(track.deploy);
  return (<span className="aprog">
    {failed ? <><AlertTriangle size={16} /> Saved, but the website could not be rebuilt. The previous version stays live; check Deployments in Vercel.</>
      : live ? <><Check size={16} /> Saved and live on the website.</>
      : track.deploy === "unknown" ? <><Check size={16} /> Saved. The website updates in about a minute.</>
      : <><Loader2 size={16} className="spin" /> Saved. Publishing to the website (about a minute)…</>}
    {track.needPics && (track.pictures === "done" ? <> <Check size={16} /> New pictures found{track.found ? " and shown below" : ""}; they reach the website about a minute later.</>
      : track.pictures === "failed" ? <> <AlertTriangle size={16} /> The picture search had a problem (see Actions on GitHub).</>
      : track.finished ? null : <> <Loader2 size={16} className="spin" /> Finding pictures for new or skipped places (a few minutes)…</>)}
  </span>);
}

function Login({ setup, onIn, hasDraft }) {
  const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const r = await call("login", { method: "POST", body: { password: pw } }); onIn(r.name); }
    catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  }
  return (<div className="adm alogin">
    <form onSubmit={go} className="acard">
      <img src={site.logo} alt={site.name} className="alogo big" />
      <h1>Website admin</h1>
      {setup.length > 0 ? <div className="abox bad"><AlertTriangle size={18} /><div><b>The admin page is not switched on yet.</b>
        <ul>{setup.map((s) => <li key={s}>{s}</li>)}</ul>The README on GitHub explains the two settings to add in Vercel.</div></div>
        : <>
          {hasDraft && <p className="anote">Log in again to carry on. Your changes on this page are still here.</p>}
          <label className="af"><span className="al">Password</span>
            <input type="password" autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} /></label>
          {err && <p className="aerr">{err}</p>}
          <button className="abtn gold" disabled={!pw || busy}>{busy ? <Loader2 size={18} className="spin" /> : null} Log in</button>
        </>}
      <a href="/" className="alink">Back to the website</a>
    </form>
  </div>);
}
