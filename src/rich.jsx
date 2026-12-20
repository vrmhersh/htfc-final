// Simple text formatting for tour descriptions, stored as plain text:
//   **bold**   *italic*   __underlined__     (one paragraph per item in the "details" list)
// The admin page's description box writes these marks for you (B, I, U buttons).
const MARK = /(\*\*|__|\*)/;
const STYLE = { "**": "b", "*": "i", "__": "u" };

// split a paragraph into runs of text with their formatting
export function runs(text) {
  const on = { b: false, i: false, u: false }; const out = [];
  for (const part of String(text || "").split(MARK)) {
    if (STYLE[part]) { on[STYLE[part]] = !on[STYLE[part]]; continue; }
    if (part) out.push({ text: part, ...on });
  }
  return out;
}

// For the website: a paragraph with its bold / italic / underlined words
export function Rich({ text }) {
  return runs(text).map((r, k) => {
    let el = r.text;
    if (r.u) el = <u>{el}</u>;
    if (r.i) el = <em>{el}</em>;
    if (r.b) el = <strong>{el}</strong>;
    return <span key={k}>{el}</span>;
  });
}
