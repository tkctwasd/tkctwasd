/* ============================================================
   Self-hosted profile stat cards.

   Queries the GitHub GraphQL API and renders SVG cards straight
   into assets/generated/. No third-party render service, so
   nothing here can turn into a 402 six months from now.

   env:
     GITHUB_TOKEN  required — a PAT gives richer data (private
                   contribution counts); the Actions token works
                   for everything public.
     LOGIN         the account to describe.
     STATS_FIXTURE optional — path to a saved GraphQL response;
                   renders from it offline (for previewing design).
     OUT           optional — output folder (default assets/generated).
   ============================================================ */

import { mkdir, readFile, writeFile } from "node:fs/promises";

const TOKEN = process.env.GITHUB_TOKEN;
const LOGIN = process.env.LOGIN;
const FIXTURE = process.env.STATS_FIXTURE;
const OUT = process.env.OUT || "assets/generated";

if (!LOGIN || (!TOKEN && !FIXTURE)) {
  console.error("LOGIN plus GITHUB_TOKEN (or STATS_FIXTURE) are required.");
  process.exit(1);
}

/* ── query ────────────────────────────────────────────────── */

const QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false,
                 orderBy: {field: STARGAZERS, direction: DESC}) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 12, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name } }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

async function load() {
  if (FIXTURE) return JSON.parse(await readFile(FIXTURE, "utf8"));

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": `${LOGIN}-profile-stats`,
    },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  });

  if (!res.ok) {
    console.error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  return res.json();
}

const payload = await load();
if (payload.errors) {
  console.error("GraphQL errors:", JSON.stringify(payload.errors, null, 2));
  process.exit(1);
}

const user = payload.data.user;
if (!user) {
  console.error(`No such user: ${LOGIN}`);
  process.exit(1);
}

/* ── derive ───────────────────────────────────────────────── */

const repos = user.repositories;
const cc = user.contributionsCollection;

const stars = repos.nodes.reduce((n, r) => n + r.stargazerCount, 0);

// Language bytes summed across every non-fork repo the user owns.
const byLang = new Map();
for (const repo of repos.nodes) {
  for (const { size, node } of repo.languages.edges) {
    const cur = byLang.get(node.name) || { size: 0 };
    cur.size += size;
    byLang.set(node.name, cur);
  }
}
const langTotal = [...byLang.values()].reduce((n, l) => n + l.size, 0);
const langs = [...byLang.entries()]
  .map(([name, l]) => ({ name, size: l.size }))
  .sort((a, b) => b.size - a.size);

// Colour by rank along the Edge ramp instead of GitHub's per-language colours,
// so the bar reads as one palette with the rest of the profile.
const LANG_RAMP = ["#0c59a4", "#1b9de2", "#35c1f1", "#2bc7a6", "#5ce07a", "#a3e9b4"];
const topLangs = langs.slice(0, 6).map((l, i) => ({ ...l, color: LANG_RAMP[i] }));
const otherSize = langs.slice(6).reduce((n, l) => n + l.size, 0);
if (otherSize > 0) topLangs.push({ name: "Other", size: otherSize, color: "#7b8aa3" });

// Flatten the calendar, oldest first, and trim days that haven't happened yet.
const days = cc.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .filter((d) => d.date <= new Date().toISOString().slice(0, 10));

let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  if (run > longest) longest = run;
}

// A streak stays alive until today is over, so an empty today doesn't break it.
let current = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) current++;
  else if (i === days.length - 1) continue;
  else break;
}

const stats = {
  repos: repos.totalCount,
  stars,
  commits: cc.totalCommitContributions,
  prs: cc.totalPullRequestContributions,
  followers: user.followers.totalCount,
  // The calendar total already includes private contributions when the profile
  // shows them, so restrictedContributionsCount must not be added on top.
  contributions: cc.contributionCalendar.totalContributions,
  current,
  longest,
};

/* ── rendering ────────────────────────────────────────────── */

// One overview card, sized to the README column so nothing wraps.
// Edge-style palette: deep blue → blue → cyan → green.
const EDGE = ["#0c59a4", "#1b9de2", "#35c1f1", "#5ce07a"];

const THEMES = {
  dark: {
    bg0: "#0a1020", bg1: "#0f1830",
    panel: "#111a2e", border: "#22304d", rule: "#1a2540",
    label: "#73819b", value: "#eef3fb", muted: "#4f5d78",
    cell: ["#16213a", "#0c59a4", "#1b9de2", "#35c1f1", "#5ce07a"],
  },
  light: {
    bg0: "#ffffff", bg1: "#f3f7fc",
    panel: "#f6f9fd", border: "#d6e0ec", rule: "#e3eaf3",
    label: "#6b7a92", value: "#0b1a33", muted: "#9aa7bb",
    cell: ["#e5ecf5", "#a8d8f5", "#35c1f1", "#0078d4", "#0c59a4"],
  },
};

const SANS = "'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SF Mono',Menlo,Consolas,monospace";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const compact = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n);

const updated = new Date().toISOString().slice(0, 10);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fade = (delay, inner) => `<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${delay}s" dur=".5s" fill="freeze"/>${inner}</g>`;

const label = (x, y, text, t, anchor = "start") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${MONO}" font-size="11" font-weight="600" letter-spacing="1.6" fill="${t.label}">${esc(text)}</text>`;

function overview(t) {
  const W = 880, PAD = 28, inner = W - PAD * 2;
  const out = [];

  /* header */
  out.push(`<circle cx="${PAD + 5}" cy="36" r="5" fill="url(#edge)"/>`);
  out.push(`<text x="${PAD + 18}" y="41" font-family="${SANS}" font-size="16" font-weight="700" fill="${t.value}">@${esc(LOGIN)}</text>`);
  out.push(`<text x="${W - PAD}" y="41" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.muted}">updated ${updated}</text>`);

  /* stat row */
  const tiles = [
    [stats.contributions, "contributions"],
    [stats.commits, "commits · 1y"],
    [stats.repos, "repositories"],
    [stats.stars, "stars"],
    [stats.current, "current streak"],
    [stats.longest, "longest streak"],
  ];
  const rowY = 64, rowH = 76, tw = inner / tiles.length;
  out.push(`<rect x="${PAD}" y="${rowY}" width="${inner}" height="${rowH}" rx="12" fill="${t.panel}" stroke="${t.border}"/>`);
  tiles.forEach(([v, l], i) => {
    const x = PAD + i * tw;
    if (i) out.push(`<line x1="${x}" y1="${rowY + 16}" x2="${x}" y2="${rowY + rowH - 16}" stroke="${t.border}"/>`);
    out.push(fade((0.1 + i * 0.06).toFixed(2),
      `<text x="${x + tw / 2}" y="${rowY + 38}" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="700" fill="url(#edgeText)">${esc(compact(v))}</text>` +
      `<text x="${x + tw / 2}" y="${rowY + 58}" text-anchor="middle" font-family="${MONO}" font-size="10.5" fill="${t.label}">${esc(l)}</text>`));
  });

  /* languages */
  let y = rowY + rowH + 38;
  out.push(label(PAD, y, "LANGUAGES", t));
  const barY = y + 14, barH = 10;
  if (topLangs.length) {
    let cx = PAD;
    const segs = topLangs.map((l) => {
      const w = Math.max((l.size / langTotal) * inner, 3);
      const r = `<rect x="${cx.toFixed(1)}" y="${barY}" width="${w.toFixed(1)}" height="${barH}" fill="${l.color}"/>`;
      cx += w;
      return r;
    }).join("");
    out.push(`<rect x="${PAD}" y="${barY}" width="${inner}" height="${barH}" rx="5" fill="${t.cell[0]}"/>`);
    out.push(`<g clip-path="url(#barClip)">${segs}</g>`);

    const cols = 4, cw = inner / cols;
    topLangs.forEach((l, i) => {
      const lx = PAD + (i % cols) * cw;
      const ly = barY + barH + 28 + Math.floor(i / cols) * 24;
      const pct = ((l.size / langTotal) * 100).toFixed(1);
      out.push(fade((0.35 + i * 0.05).toFixed(2),
        `<circle cx="${lx + 5}" cy="${ly - 4}" r="4.5" fill="${l.color}"/>` +
        `<text x="${lx + 16}" y="${ly}" font-family="${SANS}" font-size="12.5" fill="${t.value}">${esc(l.name)}</text>` +
        `<text x="${lx + cw - 18}" y="${ly}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.label}">${pct}%</text>`));
    });
    y = barY + barH + 28 + (Math.ceil(topLangs.length / cols) - 1) * 24 + 34;
  } else {
    out.push(`<text x="${PAD}" y="${barY + 10}" font-family="${MONO}" font-size="12" fill="${t.muted}">No public repositories yet.</text>`);
    y = barY + 44;
  }

  /* contributions heatmap */
  out.push(`<line x1="${PAD}" y1="${y - 8}" x2="${W - PAD}" y2="${y - 8}" stroke="${t.rule}"/>`);
  y += 18;
  out.push(label(PAD, y, "CONTRIBUTIONS", t));
  out.push(`<text x="${W - PAD}" y="${y}" text-anchor="end" font-family="${MONO}" font-size="11" fill="${t.muted}">${stats.contributions} in the last year</text>`);

  const weeks = cc.contributionCalendar.weeks;
  const dayW = 30;                                   // room for weekday labels
  const STEP = Math.floor((inner - dayW) / weeks.length);
  const CELL = STEP - 3;
  const gx = PAD + dayW + Math.floor((inner - dayW - STEP * weeks.length) / 2);
  const monthY = y + 26, gy = monthY + 10;

  // Label each month where it starts; skip one that would crowd the previous label.
  let lastMonth = -1, lastLabel = -9;
  weeks.forEach((w, wi) => {
    const first = w.contributionDays[0];
    if (!first) return;
    const m = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
    if (m === lastMonth) return;
    lastMonth = m;
    if (wi - lastLabel < 3 || wi > weeks.length - 2) return;
    out.push(`<text x="${gx + wi * STEP}" y="${monthY}" font-family="${MONO}" font-size="10" fill="${t.muted}">${MONTHS[m]}</text>`);
    lastLabel = wi;
  });
  [["Mon", 1], ["Wed", 3], ["Fri", 5]].forEach(([d, r]) =>
    out.push(`<text x="${PAD}" y="${gy + r * STEP + CELL - 1}" font-family="${MONO}" font-size="10" fill="${t.muted}">${d}</text>`));

  const peak = Math.max(1, ...days.map((d) => d.contributionCount));
  const level = (n) => {
    if (n === 0) return 0;
    const r = n / peak;
    return r > 0.66 ? 4 : r > 0.4 ? 3 : r > 0.15 ? 2 : 1;
  };
  const today = new Date().toISOString().slice(0, 10);
  const cells = weeks.map((w, wi) => w.contributionDays
    .filter((d) => d.date <= today)
    .map((d) => {
      // Row by real weekday: the first week can start mid-week.
      const cx = gx + wi * STEP;
      const cy = gy + new Date(`${d.date}T00:00:00Z`).getUTCDay() * STEP;
      return `<rect x="${cx}" y="${cy}" width="${CELL}" height="${CELL}" rx="2.5" fill="${t.cell[level(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    }).join("")).join("");
  out.push(`<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin=".5s" dur=".8s" fill="freeze"/>${cells}</g>`);

  const legY = gy + 7 * STEP + 18;
  const lx = W - PAD - (t.cell.length * (CELL + 4)) - 34;
  out.push(`<text x="${lx - 8}" y="${legY + CELL - 1}" text-anchor="end" font-family="${MONO}" font-size="10" fill="${t.muted}">less</text>`);
  t.cell.forEach((c, i) => out.push(`<rect x="${lx + i * (CELL + 4)}" y="${legY}" width="${CELL}" height="${CELL}" rx="2.5" fill="${c}"/>`));
  out.push(`<text x="${W - PAD}" y="${legY + CELL - 1}" text-anchor="end" font-family="${MONO}" font-size="10" fill="${t.muted}">more</text>`);

  const H = legY + CELL + 28;
  const stops = EDGE.map((c, i) => `<stop offset="${(i / (EDGE.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="GitHub stats for ${esc(LOGIN)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.bg0}"/><stop offset="1" stop-color="${t.bg1}"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient>
    <linearGradient id="edgeText" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>
    <clipPath id="barClip"><rect x="${PAD}" y="${barY}" width="0" height="${barH}" rx="5">
      <animate attributeName="width" from="0" to="${inner}" begin=".2s" dur="1s" fill="freeze" calcMode="spline" keySplines=".2 .8 .3 1"/>
    </rect></clipPath>
  </defs>
  <rect width="${W}" height="${H}" rx="16" fill="url(#bg)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="15.5" fill="none" stroke="${t.border}"/>
  <rect x="16" y="0" width="${W - 32}" height="3" rx="1.5" fill="url(#edge)"/>
  ${out.join("\n  ")}
</svg>`;
}

/* ── write ────────────────────────────────────────────────── */

await mkdir(OUT, { recursive: true });

for (const theme of ["dark", "light"]) {
  const file = `${OUT}/overview-${theme}.svg`;
  await writeFile(file, overview(THEMES[theme]), "utf8");
  console.log(`wrote ${file}`);
}

console.log(
  `\n${LOGIN}: ${stats.repos} repos · ${stats.stars} stars · ` +
  `${stats.contributions} contributions · streak ${stats.current}/${stats.longest}`
);
