/* SAT Studio visitor counting. Loaded by the app and by /welcome.
   Each browser gets a random id; the app reports a few named events to the database
   (supabase/tracking-2026-11.sql). No names, emails or IP addresses are stored, and
   nothing is sent to any outside company. A visit also carries one coarse device label (phone, tablet or computer; system; browser), never anything that identifies a person. Failures are silent: counting must never break the app. */
(function () {
"use strict";
const CFG = window.SAT_CONFIG || {};
const on = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
const KEY = "satstudio_vid", DAY = "satstudio_seen_";
/* Open any page with ?notrack once on a browser to stop counting it (for the owner's other devices). */
try { if (new URLSearchParams(location.search).has("notrack")) localStorage.setItem("satstudio_owner", "1"); } catch (e) { }
function vid() {
  try {
    let v = localStorage.getItem(KEY);
    if (!/^[a-z0-9]{8,32}$/.test(v || "")) { v = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(""); localStorage.setItem(KEY, v); }
    return v;
  } catch (e) { return ""; }
}
/* Where this visit came from: a ?utm_source= tag wins, then the referring site, then the in-app browser. */
function source() {
  try {
    const sp = new URLSearchParams(location.search), q = sp.get("utm_source") || sp.get("src") || sp.get("ref"); if (q) return q.toLowerCase().slice(0, 40);
    if (sp.has("reel")) return "instagram";
    const ua = navigator.userAgent || "";
    let ref = ""; try { ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (e) {}
    /* In-app browsers name themselves in the user agent even when they send no referring site. */
    if (/Instagram/i.test(ua)) return "instagram";
    if (/FBAN|FBAV|FB_IAB|FBIOS/.test(ua)) return "facebook";
    if (/TikTok|musical_ly|BytedanceWebview|trill/i.test(ua)) return "tiktok";
    if (/Telegram/i.test(ua)) return "telegram";
    if (/Snapchat/i.test(ua)) return "snapchat";
    if (/\bLine\//.test(ua)) return "line";
    /* Referring sites; an Android app arrives as android-app://<package>, whose host is the package name. */
    const map = [[/instagram/, "instagram"], [/(^|\.)t\.me$|telegram/, "telegram"], [/facebook|^fb\.|\.fb\.|^m\.me$/, "facebook"], [/tiktok/, "tiktok"], [/google\./, "google"], [/youtube|youtu\.be/, "youtube"], [/yandex/, "yandex"], [/bing\./, "bing"], [/duckduckgo/, "duckduckgo"], [/whatsapp|wa\.me/, "whatsapp"], [/(^|\.)(twitter|x)\.com$|^t\.co$/, "twitter"], [/(^|\.)vk\.com$/, "vk"], [/snapchat/, "snapchat"]];
    for (const [re, name] of map) if (re.test(ref)) return name;
    if (!ref || ref === location.hostname) return "direct";
    return ref.replace(/^www\./, "");
  } catch (e) { return "direct"; }
}
/* Decide the source once per tab, at load, so the app can read it (e.g. to continue an Instagram reel). */
let SRC = null;
try { SRC = sessionStorage.getItem("satstudio_src") || source(); sessionStorage.setItem("satstudio_src", SRC); } catch (e) { SRC = source(); }
/* Which reel or post brought this visitor: ?utm_campaign=name (or ?reel=name). The first one a browser arrives with sticks, so a later sign-up or payment is still credited to it. */
function campaign() {
  try {
    const sp = new URLSearchParams(location.search), q = (sp.get("utm_campaign") || (sp.get("reel") && sp.get("reel") !== "1" ? sp.get("reel") : "") || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40);
    if (q) { try { sessionStorage.setItem("satstudio_cmp", q); if (!localStorage.getItem("satstudio_cmp")) localStorage.setItem("satstudio_cmp", q); } catch (e) { } return q; }
    return sessionStorage.getItem("satstudio_cmp") || localStorage.getItem("satstudio_cmp") || "";
  } catch (e) { return ""; }
}
const CMP = campaign();
/* AI agents, test browsers and crawlers are not visitors. */
const BOT = (() => { try { return !!navigator.webdriver || /Headless|Playwright|Puppeteer|Selenium|PhantomJS|Lighthouse|bot|crawl|spider|Claude|Anthropic|GPT|OpenAI|Perplexity/i.test(navigator.userAgent || ""); } catch (e) { return false; } })();
function track(name, extra) {
  if (!on || BOT) return;
  const v = vid(); if (!v) return;
  let token = CFG.supabaseAnonKey;
  try { const k = Object.keys(localStorage).find(x => /^sb-.*-auth-token$/.test(x)); const s = k && JSON.parse(localStorage.getItem(k)); if (s && s.access_token && s.expires_at * 1000 > Date.now()) token = s.access_token; } catch (e) { }
  /* The owner's own visits are not counted. Signed in, the event still goes out: the server sees the owner,
     remembers this browser and wipes anything it was counted for. Signed out, nothing is sent. */
  try { if (localStorage.getItem("satstudio_owner") === "1" && token === CFG.supabaseAnonKey) return; } catch (e) { }
  try {
    fetch(CFG.supabaseUrl + "/rest/v1/rpc/track", {
      method: "POST", keepalive: true,
      headers: { "content-type": "application/json", apikey: CFG.supabaseAnonKey, authorization: "Bearer " + token },
      body: JSON.stringify({ p_vid: v, p_name: name, p_src: SRC, p_extra: extra == null ? null : String(extra).slice(0, 40), p_campaign: CMP || null }),
    }).catch(() => { });
  } catch (e) { }
}
/* Events that should count once per browser per day (a visit is a day's visit, not every page load). */
function once(name, extra) {
  const k = DAY + name, today = new Date().toISOString().slice(0, 10);
  try { if (localStorage.getItem(k) === today) return; localStorage.setItem(k, today); } catch (e) { }
  track(name, extra);
}

/* ---------- Admin: Visitors panel on the Students page ---------- */
async function adminPanel(el) {
  const PF = window.SAT_PLATFORM;
  if (!el || !PF || !PF.rpc) return;
  let d;
  try { d = await PF.rpc("admin_stats", { p_days: 14 }); }
  catch (e) { el.innerHTML = `<section class="card" style="margin-bottom:18px"><h2>Visitors</h2><p class="muted" style="margin:0">Not set up yet. Run <b>supabase/tracking-2026-11.sql</b> in the Supabase SQL editor, then refresh.</p></section>`; return; }
  const t = d.total || {}, days = d.days || [], src = d.sources || [], cmp = d.campaigns || [];
  const pc = (a, b) => b ? Math.round(100 * a / b) + "%" : "–";
  const dd = s => { try { return new Date(s + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }); } catch (e) { return s; } };
  const step = (n, label, of) => `<div><b>${n || 0}</b><span>${label}${of != null ? ` · ${pc(n || 0, of)}` : ""}</span></div>`;
  el.innerHTML = `<section class="card" style="margin-bottom:18px"><div class="toolbar"><h2 style="margin:0">Visitors</h2><span class="chip">Last 14 days</span></div>
  <div class="sstats">${step(t.visitors, "visitors")}${step(t.opened_app, "opened the app", t.visitors)}${step(t.started, "started practice", t.opened_app)}${step(t.finished, "finished a round or test", t.started)}${step(t.finished_test, "finished a full test or drill", t.opened_app)}${step(t.returned, "came back another day", t.opened_app)}${step(t.signups, "created an account", t.opened_app)}${step(t.pay_requests, "pressed I've paid", t.opened_app)}</div>
  ${src.length ? `<p class="fine" style="margin:0 0 12px">Where they came from: ${src.map(s => `<b>${esc(s.src)}</b> ${s.visitors}`).join(" · ")}</p>` : ""}
  ${cmp.length ? `<div class="tscroll" style="margin-bottom:12px"><table class="stud"><thead><tr><th>Reel / post</th><th>Visitors</th><th>Started</th><th>Finished</th><th>Saw pricing</th><th>I've paid</th></tr></thead><tbody>${cmp.map(r => `<tr><td>${esc(r.campaign)}</td><td class="n">${r.visitors}</td><td class="n">${r.started}</td><td class="n">${r.finished}</td><td class="n">${r.saw_pricing}</td><td class="n">${r.pay_requests}</td></tr>`).join("")}</tbody></table></div><p class="fine" style="margin:0 0 12px">Add <b>?utm_campaign=name</b> to a reel's link to see it here.</p>` : `<p class="fine" style="margin:0 0 12px">Per-reel numbers: add <b>?utm_campaign=name</b> to each reel's link and it will show up here.</p>`}
  ${days.length ? `<div class="tscroll"><table class="stud"><thead><tr><th>Day</th><th>Visitors</th><th>Opened app</th><th>Started</th><th>Finished</th><th>Tests done</th><th>Sign-ups</th><th>Saw pricing</th></tr></thead><tbody>${days.map(r => `<tr><td>${esc(dd(r.day))}</td><td class="n">${r.visitors}</td><td class="n">${r.opened_app}</td><td class="n">${r.started}</td><td class="n">${r.finished}</td><td class="n">${r.tests_done}</td><td class="n">${r.signups}</td><td class="n">${r.saw_pricing}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted" style="margin:0">No visits recorded yet. Numbers appear here as soon as someone opens the site.</p>`}
  <p class="fine" style="margin-top:12px">A visitor is one browser, counted once a day. Guests are included. No names or emails are collected. Your own visits and AI/automated browsers are not counted.</p></section>`;
}

window.SAT_TRACK = track;
window.SAT_TRACK_ONCE = once;
window.SAT_TRACK_ADMIN = adminPanel;
/* The visit itself: "landing" on /welcome, "visit" in the app. */
/* A coarse label such as "mobile-android-chrome": enough to see whether students use phones, and in which app or browser. */
function device(ua, touch) {
  try {
    ua = ua || navigator.userAgent || ""; touch = touch == null ? navigator.maxTouchPoints || 0 : touch;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
    const os = /Android/.test(ua) ? "android" : ios ? "ios" : /Windows/.test(ua) ? "windows" : /Mac OS/.test(ua) ? "mac" : /Linux|CrOS/.test(ua) ? "linux" : "other";
    const type = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet" : /Mobi|iPhone|iPod|Android/.test(ua) ? "mobile" : "desktop";
    const br = /Instagram/.test(ua) ? "instagram" : /Telegram/i.test(ua) ? "telegram" : /FBAN|FBAV/.test(ua) ? "facebook" : /Edg/.test(ua) ? "edge" : /OPR|Opera/.test(ua) ? "opera" : /SamsungBrowser/.test(ua) ? "samsung" : /Firefox|FxiOS/.test(ua) ? "firefox" : /Chrome|CriOS/.test(ua) ? "chrome" : /Safari/.test(ua) ? "safari" : "other";
    return type + "-" + os + "-" + br;
  } catch (e) { return ""; }
}
once(/welcome/.test(location.pathname) ? "landing" : "visit", device());
})();
