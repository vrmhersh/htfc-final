// The Podcast numbers tab: the "Our podcast in numbers" cards near the top of the podcast page.
import { DatePick, Field } from "./bits.jsx";

export function numberProblems(d) {
  const out = d.cards.flatMap((c, k) => (c.value.trim() && !c.label.trim() ? [`Podcast numbers, card ${k + 1}: add what the number is for.`] : []));
  if (!d.title.trim()) out.push("Podcast numbers: add a heading.");
  return out;
}
const weekOf = (iso) => { // "2026-11-09" -> "Week of 9th November 2026"
  const d = new Date(iso + "T12:00:00"), n = d.getDate(), th = n > 10 && n < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th";
  return `Week of ${n}${th} ${d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
};
const isoOf = (text) => { // finds the date in the subtitle, so the calendar opens on it
  const m = String(text).match(/(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})/i); if (!m) return "";
  const k = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ").indexOf(m[2].slice(0, 3).toLowerCase());
  return k < 0 ? "" : `${m[3]}-${String(k + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
};

export default function NumbersTab({ data, setData }) {
  const set = (f) => setData((d) => ({ ...d, ...f }));
  const card = (k, f) => setData((d) => ({ ...d, cards: d.cards.map((c, j) => (j === k ? { ...c, ...f } : c)) }));
  return (<div>
    <p className="anote big">These cards show near the top of the podcast page, under the first picture. Each week, choose the new date and type in the new numbers.</p>
    <section className="asec"><h3>Heading and week</h3>
      <div className="agrid">
        <Field label="Week starting" hint="Choosing a date writes the subtitle for you."><DatePick label="Week starting" value={isoOf(data.week)} onChange={(d) => set({ week: weekOf(d) })} /></Field>
        <Field label="Subtitle" hint="You can also type your own words."><input value={data.week} onChange={(e) => set({ week: e.target.value })} /></Field>
        <Field label="Heading" wide><input value={data.title} onChange={(e) => set({ title: e.target.value })} /></Field>
      </div>
    </section>
    <section className="asec"><h3>The cards</h3>
      <p className="anote">Leave the change empty if there isn't one. Empty a card's number to hide that card.</p>
      <div className="anums">{data.cards.map((c, k) => <div key={k} className="acard">
        <Field label="Number"><input className="anum" value={c.value} placeholder="e.g. 25.6K" onChange={(e) => card(k, { value: e.target.value })} aria-label={`Card ${k + 1} number`} /></Field>
        <Field label="What it is"><input value={c.label} placeholder="e.g. Listens" onChange={(e) => card(k, { label: e.target.value })} aria-label={`Card ${k + 1} label`} /></Field>
        <Field label="Change (optional)"><input value={c.change} placeholder="e.g. +12%" onChange={(e) => card(k, { change: e.target.value })} aria-label={`Card ${k + 1} change`} /></Field>
      </div>)}</div>
    </section>
  </div>);
}
