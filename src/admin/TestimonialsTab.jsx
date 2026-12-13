// The Testimonials tab: quotes by year. Star up to three to show them on the home page and tour pages.
import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { norm } from "../match.js";
import { Field, IconBtn, useAdmin } from "./bits.jsx";

export function quoteProblems(data) {
  const out = [];
  for (const y of data.testimonials) y.quotes.forEach((q, k) => {
    if (!(q[0] || "").trim() || !(q[1] || "").trim()) out.push(`${y.year}, testimonial ${k + 1}: add both the words and the name.`);
  });
  return out;
}

export default function TestimonialsTab({ data, setData, tours }) {
  const { say } = useAdmin();
  const [newYear, setNewYear] = useState(new Date().getFullYear());
  const years = [...data.testimonials].sort((a, b) => b.year - a.year);
  const tags = [...new Set([...tours.flatMap((t) => norm(t.title).split(/[^a-z0-9]+/).filter((w) => w.length >= 4)),
    ...data.testimonials.flatMap((y) => y.quotes.map((q) => q[2]).filter(Boolean))])].sort();

  const setYear = (year, fn) => setData((d) => ({ ...d, testimonials: d.testimonials.map((y) => (y.year === year ? { ...y, quotes: fn(y.quotes) } : y)) }));
  const stillUsed = (d, name) => d.testimonials.some((y) => y.quotes.some((q) => q[1] === name));
  const setQuote = (year, k, i, v) => setData((d) => {
    const old = d.testimonials.find((y) => y.year === year).quotes[k];
    let next = { ...d, testimonials: d.testimonials.map((y) => (y.year !== year ? y : { ...y, quotes: y.quotes.map((q, j) => {
      if (j !== k) return q; const n = [...q]; n[i] = v; if (!n[2]) n.length = 2; return n; }) })) };
    if (i === 1 && d.featuredNames.includes(old[1]) && !stillUsed(next, old[1])) next = { ...next, featuredNames: next.featuredNames.map((f) => (f === old[1] ? v : f)) };
    return next;
  });
  const star = (name) => {
    if (!name) return;
    if (data.featuredNames.includes(name)) return setData((d) => ({ ...d, featuredNames: d.featuredNames.filter((f) => f !== name) }));
    if (data.featuredNames.length >= 3) return say("bad", "Three testimonials are already starred. Unstar one first.");
    setData((d) => ({ ...d, featuredNames: [...d.featuredNames, name] }));
  };
  const remove = (year, k) => setData((d) => {
    const name = d.testimonials.find((y) => y.year === year).quotes[k][1];
    const next = { ...d, testimonials: d.testimonials.map((y) => (y.year === year ? { ...y, quotes: y.quotes.filter((_, j) => j !== k) } : y)) };
    return stillUsed(next, name) ? next : { ...next, featuredNames: next.featuredNames.filter((f) => f !== name) };
  });
  const moveYear = (from, k, to) => setData((d) => {
    const q = d.testimonials.find((y) => y.year === from).quotes[k];
    return { ...d, testimonials: d.testimonials.map((y) => y.year === from ? { ...y, quotes: y.quotes.filter((_, j) => j !== k) } : y.year === to ? { ...y, quotes: [q, ...y.quotes] } : y) };
  });

  return (<div className="atesti">
    <div className="atop">
      <p className="anote big">Press the <Star size={15} className="inl" /> on up to three testimonials to show them on the home page and on tour pages. A tour word (such as <i>provence</i>) also shows that testimonial first on tours whose heading contains the word.</p>
      <div className="arow">
        <input type="number" className="ayear" value={newYear} min="2000" max="2100" onChange={(e) => setNewYear(Number(e.target.value))} aria-label="Year to add" />
        <button type="button" className="abtn" disabled={!newYear || data.testimonials.some((y) => y.year === newYear)}
          onClick={() => setData((d) => ({ ...d, testimonials: [...d.testimonials, { year: newYear, quotes: [["", ""]] }] }))}><Plus size={16} /> Add this year</button>
      </div>
    </div>
    {years.map((y) => <section key={y.year} className="asec"><div className="ayhead"><h3>{y.year}</h3>
      <button type="button" className="abtn small gold" onClick={() => setYear(y.year, (qs) => [["", ""], ...qs])}><Plus size={16} /> Add a testimonial</button>
      {!y.quotes.length && <button type="button" className="abtn small ghost danger" onClick={() => setData((d) => ({ ...d, testimonials: d.testimonials.filter((x) => x.year !== y.year) }))}><Trash2 size={15} /> Remove this year</button>}</div>
      {y.quotes.map((q, k) => { const on = q[1] && data.featuredNames.includes(q[1]); return <div key={k} className={`aquote${on ? " starred" : ""}`}>
        <IconBtn label={on ? "Stop showing on the home page" : "Show on the home page"} className={`astar${on ? " on" : ""}`} onClick={() => star(q[1])}><Star size={20} /></IconBtn>
        <div className="aqbody">
          <textarea rows={2} value={q[0]} placeholder="What they said" onChange={(e) => setQuote(y.year, k, 0, e.target.value)} aria-label="What they said" />
          <div className="agrid three">
            <Field label="Name (and where from)"><input value={q[1]} placeholder="e.g. Sarah Cohen (London)" onChange={(e) => setQuote(y.year, k, 1, e.target.value)} /></Field>
            <Field label="Tour word (optional)"><input value={q[2] || ""} list="atags" placeholder="e.g. provence" onChange={(e) => setQuote(y.year, k, 2, e.target.value.toLowerCase())} /></Field>
            <Field label="Year"><select value={y.year} onChange={(e) => moveYear(y.year, k, Number(e.target.value))}>{years.map((x) => <option key={x.year}>{x.year}</option>)}</select></Field>
          </div>
        </div>
        <div className="tools col">
          <IconBtn label="Move up" disabled={k === 0} onClick={() => setYear(y.year, (qs) => qs.map((x, j) => (j === k - 1 ? qs[k] : j === k ? qs[k - 1] : x)))}><ArrowUp size={16} /></IconBtn>
          <IconBtn label="Move down" disabled={k === y.quotes.length - 1} onClick={() => setYear(y.year, (qs) => qs.map((x, j) => (j === k + 1 ? qs[k] : j === k ? qs[k + 1] : x)))}><ArrowDown size={16} /></IconBtn>
          <IconBtn label="Delete this testimonial" className="danger" onClick={() => remove(y.year, k)}><Trash2 size={16} /></IconBtn>
        </div>
      </div>; })}
    </section>)}
    <datalist id="atags">{tags.map((t) => <option key={t} value={t} />)}</datalist>
  </div>);
}
