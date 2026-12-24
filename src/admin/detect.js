// Reads a tour's own words and suggests what to put in the summary strip (Advanced options > "Turn on and fill in").
// It only looks for patterns, so its suggestions are always shown for you to check.
import { norm } from "../match.js";

const MON = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DAY = "(?:(?:sun|mon|tues?|wed(?:nes)?|thur?s?|fri|satur)(?:day)?,? )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)?";
const iso = (y, m, d) => { const x = new Date(Date.UTC(y, m, d)); return x.getUTCMonth() === m && x.getUTCDate() === d ? x.toISOString().slice(0, 10) : ""; };
const mon = (s) => MON.indexOf(s.slice(0, 3).toLowerCase());
const shift = (day, n) => { const x = new Date(day + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

// "Monday 17th – Thursday 20th May 2027", "29 March to 1 April 2027"
export function findDates(text) {
  const m = text.match(new RegExp(`\\b${DAY}(?: (?:of )?${MONTH})?(?:,? (\\d{4}))? ?(?:–|—|-|to|until) ?${DAY} (?:of )?${MONTH},? (\\d{4})`, "i"));
  if (!m) return null;
  const y2 = Number(m[6]), m2 = mon(m[5]), m1 = m[2] ? mon(m[2]) : m2, y1 = m[3] ? Number(m[3]) : m1 > m2 ? y2 - 1 : y2;
  const start = iso(y1, m1, Number(m[1])), end = iso(y2, m2, Number(m[4]));
  return start && end && end >= start ? { start, end } : null;
}

function findPrice(text) {
  const main = [], early = [];
  for (const part of text.replace(/\b(excl|incl|p\.p|approx)\./gi, "$1").split(/[;()]|\.(?!\d)|,(?!\d)|\n/)) {
    for (const m of part.matchAll(/([$£€])\s?(\d{1,3}(?:,\d{3})+|\d{3,6})(?:\.\d\d)?/g)) {
      if (/supplement|deposit|surcharge|tip\b|optional|discount|save|saving|child/i.test(part)) continue;
      (/early[\s-]*bird/i.test(part) ? early : main).push(m[1] + Number(m[2].replace(/,/g, "")).toLocaleString("en-GB"));
    }
  }
  const p = main[0] || early[0]; if (!p) return "";
  return /per person|\bp\.?\s?p\b|\beach\b/i.test(text) ? `${p} per person` : p;
}
function findSmallPrint(text) {
  const room = text.match(/\b(twin|double|shared|triple)[ -](?:bed(?:ded)? )?room/i);
  const no = /(?:excl\w*|not incl\w*|without)\.?[^.;\n]{0,25}flights?|flights?[^.;\n]{0,20}(?:not incl|excl|extra)/i.test(text), yes = !no && /(?:incl\w*)\.?[^.;\n]{0,25}flights?|flights?[^.;\n]{0,15}incl/i.test(text);
  const s = [room && `${room[1].toLowerCase()} room`, no ? "flights not included" : yes ? "flights included" : ""].filter(Boolean).join(", ");
  return s && s[0].toUpperCase() + s.slice(1);
}
function findEarlyBird(text, start) {
  const at = text.search(/early[\s-]*bird/i); if (at < 0) return {};
  const m = text.slice(at, at + 200).match(new RegExp(`(until|till|before|by|ends?(?: on)?|to)\\s+${DAY}\\s+(?:of )?${MONTH}(?:,? (\\d{4}))?`, "i"));
  if (!m) return { earlyBird: true };
  const k = mon(m[3]), d = Number(m[2]); let y = Number(m[4]) || Number((start || new Date().toISOString()).slice(0, 4));
  let day = iso(y, k, d); if (!m[4] && start && day > start) day = iso(y - 1, k, d); // the last such day before the tour
  return { earlyBird: true, ...(day ? { earlyBirdUntil: /before/i.test(m[1]) ? shift(day, -1) : day } : {}) };
}

const NOT = new Set(("europe european jewish jews rabbi rabbeinu rav baron dr chief lecturer historian international speakers explorers holocaust torah talmud shul synagogue early price prices our we the this and monday tuesday wednesday thursday friday sunday saturday shabbos january february march april may june july august september october november december roman winter tour tours day single flights hotel " +
  "napoleon rashi rashbam spinoza monet rembrandt vermeer rothschild menorah field marshal history art wine beyond private southern northern eastern western north south east west trip school community scholar residence musee museum hotel place rue cathedral palace castle river lake mount chateau").split(" "));
const good = (w) => w && /^[A-ZÀ-Þ]/.test(w) && !NOT.has(norm(w.replace(/^The /, "")).split(/[\s'’]/)[0]);
const join = (l) => l.length > 1 ? `${l.slice(0, -1).join(", ")} & ${l[l.length - 1]}` : l[0] || "";
const title = (s) => s.toLowerCase().replace(/(^|[\s-])\S/g, (c) => c.toUpperCase());

function findItinerary(t, places) {
  const paras = t.details || [];
  // 1. place names typed as headings: AMSTERDAM, LEIDEN...
  const heads = paras.map((p) => p.replace(/[*_:]/g, "").trim()).filter((p) => p.length > 2 && p.length <= 40 && p === p.toUpperCase() && /[A-Z]{3}/.test(p) && !/\d/.test(p)).map(title);
  if (heads.length > 1) return join(heads.slice(0, 6));
  // 2. a list in the label, heading or summary: "Warsaw, Lublin, Lizhensk & Krakow"
  for (const s of [t.note, t.title, t.summary]) {
    const l = String(s || "").split(/,|&|\band\b/).map((x) => x.trim()).filter(Boolean);
    if (l.length > 1 && l.length <= 7 && l.every((x) => x.split(" ").length <= 3 && good(x))) return join(l);
  }
  // 3. places in the text: those in your Places list, and names that follow words such as "to", "in" or "visit"
  const text = paras.join("\n"), found = new Map();
  const put = (name, at, points) => { const k = norm(name), o = found.get(k); if (o) { o.points += points; o.at = Math.min(o.at, at); } else found.set(k, { name, at, points }); };
  const plain = norm(text);
  for (const p of places) for (const w of [p.name, ...(p.match || [])]) { const m = plain.match(new RegExp(`(^|[^a-z])${norm(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`)); if (m) { put(p.name, m.index, 3); break; } }
  for (const m of text.matchAll(/\b(?:[Tt]o|[Ii]n|[Vv]isit(?:ing)?|(?:village|town|city) of|historic|medieval|ancient|(?:shul|remains) in|surrounding) (?:the )?((?:La |Le |Les )?[A-ZÀ-Þ][\wà-ÿ’'-]+(?: (?:[A-ZÀ-Þ][\wà-ÿ-]+|sur|de|des|la|le)){0,2})/g))
    { const next = text.slice(m.index + m[0].length).match(/^(?:,| and| &) ([A-ZÀ-Þ][\wà-ÿ’'-]+)/); if (next && good(next[1])) put(next[1], m.index + m[0].length, 1); // "Vienna and Bratislava"
      const w = m[1].replace(/ (?:sur|de|des|la|le)$/, "").replace(/['’]s$/, ""); if (good(w)) put(w, m.index, 1); }
  const list = [...found.values()].sort((a, b) => b.points - a.points || a.at - b.at).slice(0, 5).sort((a, b) => a.at - b.at).map((x) => x.name);
  return join(list.length ? list : (t.places || []).map((k) => (places.find((p) => p.key === k) || {}).name).filter(Boolean).slice(0, 5));
}

export function detect(t, places) {
  const text = [t.summary, ...(t.details || [])].filter(Boolean).join("\n").replace(/\*\*|__|\*/g, "");
  const left = String(t.note || "").match(/(only )?\d+ (?:spaces?|places?|spots?|seats?) (?:left|remaining|available)/i);
  const said = findDates(text), start = t.start || (said && said.start);
  const glance = { itinerary: findItinerary(t, places), price: t.priceOnRequest ? "On request" : findPrice(text), priceNote: findSmallPrint(text), ...findEarlyBird(text, start),
    places: left ? left[0][0].toUpperCase() + left[0].slice(1).toLowerCase() : "Open" };
  return { glance, dates: said };
}
