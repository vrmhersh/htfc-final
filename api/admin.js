// The saving program behind the website's admin page (/admin). It runs on Vercel, never in the visitor's browser.
// It checks the password, reads the tours, places and testimonials from GitHub, and saves changes back to GitHub
// as one commit, exactly as if they had been edited by hand. Vercel then republishes the website by itself.
//
// It needs two settings in Vercel (Project > Settings > Environment Variables), explained in the README:
//   ADMIN_PASSWORDS  who may log in, e.g.   Avrumi: a-long-password, Giana: another-long-password
//   GITHUB_TOKEN     a GitHub key for this one repository (Contents: read and write; Actions and Commit statuses: read)
// Optional: GITHUB_REPO (default vrmhersh/htfc-final) and GITHUB_BRANCH (default main).
import { createHmac, createHash, timingSafeEqual, randomBytes } from "node:crypto";
import { toFile } from "../src/admin/format.js";

const REPO = process.env.GITHUB_REPO || "vrmhersh/htfc-final";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const API = process.env.GITHUB_API || "https://api.github.com"; // only changed for testing
const DATA = { tours: "src/content/tours.json", places: "src/content/places.json", testimonials: "src/content/testimonials.json", numbers: "src/content/numbers.json", pictures: "src/content/pictures.json" };
const EDITABLE = [DATA.tours, DATA.places, DATA.testimonials, DATA.numbers];
const UPLOAD = /^public\/img\/uploads\/[a-z0-9][a-z0-9-]{0,80}\.(webp|jpg|png)$/;
const COOKIE = "htfc_admin";
const DAYS = 14;

/* ---------- small helpers ---------- */
class Oops extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }
const send = (res, status, body, headers = {}) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
};
async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 4_000_000) throw new Oops(413, "That is too big to send in one go."); chunks.push(c); }
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- who may log in ---------- */
function people() { // "Name: password, Name2: password2"  (a password on its own logs in as "Admin")
  return String(process.env.ADMIN_PASSWORDS || "").split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
    const i = s.indexOf(":");
    return i > 0 ? { name: s.slice(0, i).trim(), password: s.slice(i + 1).trim() } : { name: "Admin", password: s };
  }).filter((p) => p.password.length >= 10);
}
function setupProblems() {
  const out = [];
  if (!process.env.ADMIN_PASSWORDS) out.push("ADMIN_PASSWORDS is not set in Vercel yet.");
  else if (!people().length) out.push("ADMIN_PASSWORDS is set, but every password in it is shorter than 10 characters.");
  if (!process.env.GITHUB_TOKEN) out.push("GITHUB_TOKEN is not set in Vercel yet.");
  return out;
}
const secret = () => createHash("sha256").update(`htfc-admin|${process.env.ADMIN_PASSWORDS}|${process.env.GITHUB_TOKEN}`).digest();
const sign = (text) => createHmac("sha256", secret()).update(text).digest("base64url");
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
function makeSession(name) {
  const body = `${Buffer.from(name).toString("base64url")}.${Date.now() + DAYS * 864e5}`;
  return `${body}.${sign(body)}`;
}
function whoIs(req) {
  const m = String(req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  const [n, exp, sig] = m[1].split(".");
  if (!n || !exp || !sig || !same(sig, sign(`${n}.${exp}`)) || Number(exp) < Date.now()) return null;
  const name = Buffer.from(n, "base64url").toString();
  return people().some((p) => p.name === name) ? name : null; // removing someone from ADMIN_PASSWORDS logs them out
}
const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

/* ---------- GitHub ---------- */
async function gh(method, route, body) {
  const r = await fetch(`${API}/repos/${REPO}${route}`, {
    method, body: body ? JSON.stringify(body) : undefined,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "htfc-website-admin", ...(body ? { "Content-Type": "application/json" } : {}) },
  });
  const data = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401) throw new Oops(502, "GitHub did not accept the GitHub key (GITHUB_TOKEN). It may have expired: make a new one (see the README).");
    if (r.status === 403 || r.status === 404) throw new Oops(502, `GitHub refused (${r.status}). Check that the GitHub key (GITHUB_TOKEN) is for ${REPO} and may read and write its contents.`, { github: data.message, route });
    const e = new Oops(502, `GitHub answered ${r.status}: ${data.message || "unknown problem"}`); e.github = r.status; throw e;
  }
  return data;
}
const fileAt = (path, ref) => gh("GET", `/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(ref)}`);
const decode = (f) => Buffer.from(f.content || "", "base64").toString("utf8");

/* ---------- light checks so a save can never break the website ---------- */
const DAY = /^\d{4}-\d{2}-\d{2}$/;
function check(path, data) {
  const bad = (m) => { throw new Oops(400, m); };
  if (path === DATA.tours) {
    if (!Array.isArray(data)) bad("The tours list is damaged.");
    const ids = new Set();
    for (const t of data) {
      if (!t || typeof t !== "object") bad("A tour is damaged.");
      if (!t.title || typeof t.title !== "string") bad("Every tour needs a heading.");
      if (typeof t.id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(t.id)) bad(`"${t.title}" needs a web address made of letters, numbers and hyphens.`);
      if (ids.has(t.id.toLowerCase())) bad(`Two tours have the web address "${t.id}".`); ids.add(t.id.toLowerCase());
      if (!DAY.test(t.start || "") || !DAY.test(t.end || "")) bad(`"${t.title}" needs a start and an end date.`);
      if (!["open", "soldout", "waitlist", "private"].includes(t.status)) bad(`"${t.title}" has an unknown status.`);
    }
  } else if (path === DATA.places) {
    if (!data || !Array.isArray(data.places) || !Array.isArray(data.groups)) bad("The places list is damaged.");
    const keys = new Set();
    for (const p of data.places) {
      if (!p || typeof p.key !== "string" || !/^[a-z0-9-]+$/.test(p.key) || !p.name) bad("Every place needs a name.");
      if (keys.has(p.key)) bad(`Two places are called "${p.name}".`); keys.add(p.key);
      if (!Array.isArray(p.match) || !p.match.length) bad(`"${p.name}" needs at least one word to look for in tours.`);
    }
  } else if (path === DATA.testimonials) {
    if (!data || !Array.isArray(data.testimonials) || !Array.isArray(data.featuredNames)) bad("The testimonials list is damaged.");
    for (const y of data.testimonials) if (!Number.isInteger(y.year) || !Array.isArray(y.quotes)) bad("A testimonials year is damaged.");
  } else if (path === DATA.numbers) {
    const text = (v) => typeof v === "string" && v.length <= 200;
    if (!data || !text(data.title) || !text(data.week) || !Array.isArray(data.cards) || data.cards.length > 12
      || !data.cards.every((c) => c && text(c.value) && text(c.label) && text(c.change))) bad("The podcast numbers are damaged.");
  }
}

/* ---------- the actions ---------- */
async function load() {
  const head = (await gh("GET", `/git/ref/heads/${BRANCH}`)).object.sha;
  const out = { repo: REPO, branch: BRANCH, head, files: {}, shas: {} };
  await Promise.all(Object.entries(DATA).map(async ([k, path]) => {
    const f = await fileAt(path, head);
    out.files[k] = JSON.parse(decode(f)); out.shas[path] = f.sha;
  }));
  return out;
}

async function upload(body) {
  const m = String(body.data || "").match(/^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Oops(400, "That file is not a picture the website can use.");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 2_800_000) throw new Oops(413, "That picture is too big, even after shrinking.");
  const ok = m[1] === "webp" ? bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP"
    : m[1] === "png" ? bytes[0] === 0x89 && bytes[1] === 0x50 : bytes[0] === 0xff && bytes[1] === 0xd8;
  if (!ok) throw new Oops(400, "That file is not a picture the website can use.");
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const base = String(body.name || "photo").replace(/\.[a-z0-9]+$/i, "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "photo";
  const path = `public/img/uploads/${base}-${randomBytes(3).toString("hex")}.${ext}`;
  const blob = await gh("POST", "/git/blobs", { content: m[2], encoding: "base64" });
  return { path, blob: blob.sha, src: path.replace(/^public/, "") };
}

async function save(body, name) {
  const changes = body.changes || {}, bases = body.bases || {}, uploads = body.uploads || [];
  const paths = Object.keys(changes);
  if (!paths.length && !uploads.length) throw new Oops(400, "There is nothing to save.");
  for (const p of paths) { if (!EDITABLE.includes(p)) throw new Oops(400, `The admin page cannot change ${p}.`); check(p, changes[p]); }
  for (const u of uploads) if (!UPLOAD.test(u.path || "") || !/^[0-9a-f]{40}$/.test(u.blob || "")) throw new Oops(400, "A picture upload is damaged. Please add it again.");
  const message = `${String(body.message || "Update from the admin page").slice(0, 300)}\n\nSaved by ${name} on the website's admin page.`;

  for (let attempt = 1; ; attempt++) {
    const head = (await gh("GET", `/git/ref/heads/${BRANCH}`)).object.sha;
    const tree = (await gh("GET", `/git/commits/${head}`)).tree.sha;
    // Only stop if someone else changed the SAME file since this page loaded it (other changes, e.g. new podcast episodes, are fine)
    const now = await Promise.all(paths.map((p) => fileAt(p, head).then((f) => f.sha)));
    const clash = paths.filter((p, i) => bases[p] && now[i] !== bases[p]);
    if (clash.length) throw new Oops(409, "Someone else saved a change to the same list since you opened this page.", { clash });
    const blobs = await Promise.all(paths.map((p) => gh("POST", "/git/blobs", { content: toFile(changes[p]), encoding: "utf-8" })));
    const entries = [...paths.map((p, i) => ({ path: p, mode: "100644", type: "blob", sha: blobs[i].sha })),
      ...uploads.map((u) => ({ path: u.path, mode: "100644", type: "blob", sha: u.blob }))];
    const newTree = await gh("POST", "/git/trees", { base_tree: tree, tree: entries });
    const commit = await gh("POST", "/git/commits", { message, tree: newTree.sha, parents: [head] });
    try {
      await gh("PATCH", `/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: false });
    } catch (e) {
      if (e.github === 422 && attempt < 4) { await wait(400 * attempt); continue; } // the branch moved on while saving: try again on top of it
      throw e;
    }
    const shas = Object.fromEntries(paths.map((p, i) => [p, blobs[i].sha]));
    return { commit: commit.sha, shas };
  }
}

async function status(sha) {
  if (!/^[0-9a-f]{40}$/.test(sha || "")) throw new Oops(400, "Unknown save.");
  const out = { deploy: "unknown", pictures: "none" };
  try { out.deploy = (await gh("GET", `/commits/${sha}/status`)).state || "unknown"; } catch { /* the key may not be allowed to read statuses */ }
  try {
    const runs = (await gh("GET", `/actions/runs?head_sha=${sha}&per_page=20`)).workflow_runs || [];
    const pic = runs.find((r) => /save pictures/i.test(r.name || ""));
    if (pic) out.pictures = pic.status === "completed" ? (pic.conclusion === "success" ? "done" : "failed") : "working";
  } catch { out.pictures = "unknown"; }
  return out;
}

/* ---------- the door ---------- */
export default async function handler(req, res) {
  const url = new URL(req.url, "http://x"); const action = url.searchParams.get("action") || "";
  try {
    if (req.method === "POST" && !/application\/json/.test(req.headers["content-type"] || "")) throw new Oops(415, "Unexpected request.");
    if (action === "me") {
      const problems = setupProblems();
      return send(res, 200, { name: problems.length ? null : whoIs(req), setup: problems });
    }
    if (action === "login" && req.method === "POST") {
      const problems = setupProblems(); if (problems.length) throw new Oops(503, problems.join(" "));
      const { password } = await readBody(req);
      const who = people().find((p) => same(p.password, String(password || "").trim()));
      if (!who) { await wait(1200); throw new Oops(401, "That password is not right."); }
      return send(res, 200, { name: who.name }, { "Set-Cookie": cookie(makeSession(who.name), DAYS * 86400) });
    }
    if (action === "logout" && req.method === "POST") return send(res, 200, { ok: true }, { "Set-Cookie": cookie("", 0) });

    const name = whoIs(req);
    if (!name) throw new Oops(401, "Please log in again.");
    if (action === "load" && req.method === "GET") return send(res, 200, await load());
    if (action === "upload" && req.method === "POST") return send(res, 200, await upload(await readBody(req)));
    if (action === "save" && req.method === "POST") return send(res, 200, await save(await readBody(req), name));
    if (action === "status" && req.method === "GET") return send(res, 200, await status(url.searchParams.get("sha")));
    throw new Oops(404, "Unknown request.");
  } catch (e) {
    if (!(e instanceof Oops)) console.error(e);
    send(res, e.status || 500, { error: e instanceof Oops ? e.message : "Something went wrong on the server. Please try again.", ...(e.extra || {}) });
  }
}
