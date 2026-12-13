// Writes the website's data files (tours.json, places.json, testimonials.json) in a tidy, readable layout:
// anything short enough sits on one line, longer things are spread over several. Used by the admin page's
// saving program (api/admin.js), so files edited by the admin page and by hand look the same.
function inline(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v) ?? "null";
  if (Array.isArray(v)) return `[${v.map(inline).join(", ")}]`;
  const keys = Object.keys(v).filter((k) => v[k] !== undefined);
  return keys.length ? `{ ${keys.map((k) => `${JSON.stringify(k)}: ${inline(v[k])}`).join(", ")} }` : "{}";
}
export function formatJson(value, indent = "") {
  const one = inline(value);
  if (value === null || typeof value !== "object" || indent.length + one.length <= 110) return one;
  const inner = indent + "  ";
  if (Array.isArray(value)) {
    if (!value.length) return "[]";
    return "[\n" + value.map((v) => inner + formatJson(v, inner)).join(",\n") + "\n" + indent + "]";
  }
  const keys = Object.keys(value).filter((k) => value[k] !== undefined);
  if (!keys.length) return "{}";
  return "{\n" + keys.map((k) => `${inner}${JSON.stringify(k)}: ${formatJson(value[k], inner)}`).join(",\n") + "\n" + indent + "}";
}
export const toFile = (value) => formatJson(value) + "\n";
