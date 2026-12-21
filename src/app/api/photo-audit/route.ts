import { ISSUE_INFO, runPhotoAudit, type AuditRow, type Issue } from "@/lib/rms/photo-audit";
import { rmsConfigured } from "@/lib/rms/current-rms";

/**
 * Review copies only: one page that sorts every hire shop photo by what needs
 * fixing, with a CSV reshoot list (?format=csv). Reads Current RMS, changes nothing.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 300;

let cached: { at: number; data: Promise<{ at: string; rows: AuditRow[] }> } | null = null;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const RMS = `https://${process.env.CURRENT_RMS_SUBDOMAIN ?? "anobleevent"}.current-rms.com/products/`;
const ORDER: Issue[] = ["missing", "busy", "dark", "colour", "light", "low-res", "duplicate-photo", "duplicate-name", "white"];

export async function GET(req: Request) {
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });
  if (!rmsConfigured()) return new Response("Current RMS is not set up for this deployment", { status: 500 });
  const url = new URL(req.url);
  if (!cached || Date.now() - cached.at > 60 * 60_000 || url.searchParams.has("fresh")) {
    cached = { at: Date.now(), data: runPhotoAudit() };
    cached.data.catch(() => (cached = null));
  }
  const { at, rows } = await cached.data;

  if (url.searchParams.get("format") === "csv") {
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [["Product", "Group", "Issues", "Background", "Photo size", "Same photo as", "Current RMS link"].join(",")];
    for (const r of [...rows].sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name))) {
      if (!r.issues.length) continue;
      lines.push(
        [q(r.name), q(r.group), q(r.issues.map((i) => ISSUE_INFO[i].title).join("; ")), q(r.background ?? ""), q(r.width ? `${r.width}x${r.height}` : ""), q((r.dupWith ?? []).join("; ")), q(RMS + r.id)].join(","),
      );
    }
    return new Response("\ufeff" + lines.join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="photo-reshoot-list.csv"' },
    });
  }

  const count = (i: Issue) => rows.filter((r) => (i === "white" ? r.background === "white" && !r.issues.length : r.issues.includes(i))).length;
  const needs = rows.filter((r) => r.issues.length).length;
  const tile = (r: AuditRow) => `
    <a class="t" href="${RMS + r.id}" target="_blank" rel="noopener">
      <div class="ph">${r.thumb ? `<img loading="lazy" src="${esc(r.thumb)}" alt="">` : "<span>No photo</span>"}</div>
      <b>${esc(r.name)}</b><small>${esc(r.group)}${r.width ? ` · ${r.width}×${r.height}px` : ""}</small>
      ${r.dupWith ? `<small class="d">Same photo as: ${esc(r.dupWith.slice(0, 3).join(", "))}</small>` : ""}
    </a>`;
  const section = (i: Issue) => {
    const list = rows
      .filter((r) => (i === "white" ? r.background === "white" && !r.issues.length : r.issues.includes(i)))
      .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
    if (!list.length) return "";
    return `<section id="${i}"><h2>${esc(ISSUE_INFO[i].title)} <span>${list.length}</span></h2><p>${esc(ISSUE_INFO[i].note)}</p>
      ${i === "white" ? `<details><summary>Show them</summary><div class="g">${list.map(tile).join("")}</div></details>` : `<div class="g">${list.map(tile).join("")}</div>`}</section>`;
  };

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Hire shop photo audit</title>
<style>
body{font:15px/1.45 system-ui,-apple-system,sans-serif;margin:0;color:#111;background:#fff}
header{padding:28px 32px 8px;max-width:1400px;margin:auto}h1{margin:0 0 6px;font-size:28px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}nav a{background:#f3f1ee;border-radius:999px;padding:6px 14px;color:#111;text-decoration:none;font-size:14px}
nav a b{margin-left:6px}.btn{background:#111;color:#fff!important}
section{max-width:1400px;margin:auto;padding:20px 32px;border-top:1px solid #eee}h2{margin:0;font-size:20px}h2 span{color:#888;font-weight:500}
section>p{margin:4px 0 16px;color:#555}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px}
.t{color:#111;text-decoration:none;display:flex;flex-direction:column;gap:3px;font-size:13px}.t b{font-weight:600;line-height:1.25}
.t small{color:#777}.t small.d{color:#b00020}
.ph{aspect-ratio:1;background:#f3f1ee;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:contain;padding:8%;box-sizing:border-box;mix-blend-mode:multiply}
.ph span{color:#999;font-size:12px}summary{cursor:pointer;color:#555}
</style></head><body>
<header><h1>Hire shop photo audit</h1>
<p>${rows.length} products in the hire shop. <b>${needs}</b> have something to fix. Checked ${new Date(at).toLocaleString("en-AU", { timeZone: "Australia/Brisbane" })}. Click any photo to open it in Current RMS.</p>
<nav>${ORDER.map((i) => (count(i) ? `<a href="#${i}">${esc(ISSUE_INFO[i].title.replace(/^Good: /, ""))}<b>${count(i)}</b></a>` : "")).join("")}
<a class="btn" href="?format=csv">Download reshoot list (CSV)</a></nav>
<p style="color:#777;font-size:13px">Sorted by computer, so a few will be in the wrong pile. A product can appear in more than one section.</p></header>
${ORDER.map(section).join("")}
</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
