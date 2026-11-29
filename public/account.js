/* SAT Studio Account page: who you are, your plan, your numbers, password, sign out and delete account.
   Loaded by the app after billing.js. Uses the app's globals at call time: shell, esc, $, view, HISTORY, isFull, ME, go, fmtDate, askConfirm, langToggle.
   Guests (no account) see a short page that explains their progress lives in this browser and invites them to sign in. */
(function () {
"use strict";
const PF = () => window.SAT_PLATFORM || {};
const L = (uz, en) => (window.UZ ? window.UZ(uz, en) : en);
let styled = false;
function css() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
.acct{display:grid;gap:18px;max-width:760px}
.acct .who{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.acct .av{width:56px;height:56px;border-radius:50%;background:var(--primary,#1D3F73);color:#fff;display:grid;place-items:center;font:700 22px var(--ui,system-ui);flex:none}
.acct .who .grow{flex:1;min-width:160px}.acct .who b{display:block;font-size:1.1rem}
.acct h2{margin:0 0 12px;font-size:1.05rem}
.acct .row{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;padding:10px 0;border-top:1px solid var(--line,rgba(20,22,26,.1))}
.acct .row:first-of-type{border-top:0}
.acct .row span:first-child{color:var(--muted,#677080)}
.acct .acin{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--line2,rgba(20,22,26,.2));border-radius:12px;background:#fff;color:inherit;box-sizing:border-box}
.acct .acform{display:grid;gap:10px;margin-top:8px}
.acct .acmsg{min-height:1.2em;font-size:.9rem;margin:6px 0 0}.acct .acmsg.err{color:#c2412f}.acct .acmsg.ok{color:#1F7A3A}
.acct .danger{border-color:rgba(194,65,47,.35)}
.acct .btn.bad{background:#c2412f;color:#fff}
.acct .acstats{display:flex;gap:10px;flex-wrap:wrap}.acct .acstats div{border:1px solid var(--line,rgba(20,22,26,.1));border-radius:14px;padding:10px 14px;min-width:110px}.acct .acstats b{display:block;font-size:1.25rem}.acct .acstats span{font-size:.82rem;color:var(--muted,#677080)}
`;
  document.head.appendChild(s);
}
function stats() {
  let H = []; try { H = HISTORY.filter(r => r.kind !== "settings" && r.kind !== "session"); } catch (e) { }
  let q = 0, c = 0; for (const r of H) for (const it of r.items || []) { q++; if (it.ok) c++; }
  const full = H.filter(r => { try { return isFull(r); } catch (e) { return false; } });
  const sc = full.map(r => r.score).filter(x => x > 0);
  const dates = H.map(r => r.date).filter(Boolean).sort();
  return { done: H.length, full: full.length, q, acc: q ? Math.round(100 * c / q) : null, best: sc.length ? Math.max(...sc) : null, last: dates.length ? dates[dates.length - 1] : "" };
}
function planLine() {
  const B = window.BILL;
  try {
    if (ME.owner) return [L("Admin hisobi", "Admin account"), L("Hammasi ochiq.", "Everything is unlocked.")];
    const until = B && B.state && B.state.until;
    if (B && B.enabled && B.enabled() && until > Date.now()) {
      const d = Math.max(1, Math.ceil((until - Date.now()) / 864e5));
      return ["Pro", L(`${fmtDate(new Date(until).toISOString())} gacha, ${d} kun qoldi.`, `Active until ${fmtDate(new Date(until).toISOString())}, ${d} day${d === 1 ? "" : "s"} left.`)];
    }
  } catch (e) { }
  return [L("Bepul", "Free"), L("Birinchi to‘liq test oxirigacha bepul, keyin 1-modullar, Tezkor mashq va lug‘at.", "Your first full test is free to the end, then Module 1 of the free tests, Quick Practice and the word bank.")];
}
function msg(el, t, kind) { if (!el) return; el.textContent = t || ""; el.className = "acmsg" + (kind ? " " + kind : ""); }
const errText = e => { const m = String((e && e.message) || ""); return m || L("Bajarilmadi. Qayta urinib ko‘ring.", "That didn't go through. Try again."); };

async function render() {
  css(); view = "account";
  let me = null; try { if (ME.user) me = await ME.user.me(); } catch (e) { }
  const signedIn = !!(me && me.id), st = stats(), [planName, planNote] = planLine();
  const name = (me && me.name) || ME.name || "", email = (me && me.email) || "";
  const provider = (me && me.provider) || "email";
  const ini = (name || email || "?").trim().charAt(0).toUpperCase();
  const fmt = n => (n == null ? "–" : n);
  const statsCard = `<section class="card"><h2>${L("Natijalaringiz", "Your progress")}</h2><div class="acstats">
    <div><b>${st.done}</b><span>${L("bajarilgan mashq va testlar", "tests and drills done")}</span></div>
    <div><b>${st.full}</b><span>${L("to‘liq testlar", "full tests")}</span></div>
    <div><b>${fmt(st.best)}</b><span>${L("eng yaxshi ball", "best score")}</span></div>
    <div><b>${st.acc == null ? "–" : st.acc + "%"}</b><span>${L("to‘g‘ri javoblar", "correct answers")}</span></div></div>
    ${st.last ? `<p class="fine" style="margin:12px 0 0">${L("Oxirgi mashq: ", "Last practice: ")}${esc(fmtDate(st.last))}</p>` : ""}</section>`;
  const prefs = `<section class="card"><h2>${L("Til", "Language")}</h2>${typeof langToggle === "function" ? langToggle() : ""}</section>`;
  if (!signedIn) {
    shell(`<div class="pagehead"><div><h1>${L("Hisob", "Account")}</h1><p class="muted">${L("Siz mehmon sifatida foydalanyapsiz.", "You're using SAT Studio as a guest.")}</p></div></div>
    <div class="acct"><section class="card"><h2>${L("Natijalar faqat shu brauzerda saqlanadi", "Your progress is saved only in this browser")}</h2>
      <p class="muted" style="margin:0 0 14px">${L("Bepul hisob oching: natijalaringiz telefon, kompyuter va brauzerlar orasida saqlanadi va Pro olish mumkin bo‘ladi.", "Create a free account to keep your results across phone, computer and browsers, and to get Pro.")}</p>
      <button class="btn" id="acIn">${L("Kirish yoki bepul ro‘yxatdan o‘tish", "Sign in or sign up free")}</button></section>${statsCard}${prefs}</div>`);
    const b = $("#acIn"); if (b) b.onclick = () => { try { PF().signIn(); } catch (e) { } };
    return;
  }
  shell(`<div class="pagehead"><div><h1>${L("Hisob", "Account")}</h1><p class="muted">${L("Profil, tarif va xavfsizlik.", "Your profile, plan and security.")}</p></div></div>
  <div class="acct">
  <section class="card"><div class="who"><div class="av" aria-hidden="true">${esc(ini)}</div><div class="grow"><b>${esc(name || L("Ismsiz", "No name yet"))}</b><span class="muted">${esc(email)}</span></div></div></section>
  <section class="card"><h2>${L("Profil", "Profile")}</h2>
    <div class="acform"><label for="acName" class="muted">${L("Ismingiz", "Your name")}</label><input class="acin" id="acName" maxlength="40" value="${esc(name)}" autocomplete="name" placeholder="${L("To‘liq ismingiz", "Your full name")}"></div>
    <div style="margin-top:10px"><button class="btn sm" id="acSaveName">${L("Saqlash", "Save name")}</button></div><p class="acmsg" id="acNameMsg" role="status"></p>
    <div class="row"><span>Email</span><span>${esc(email)}</span></div>
    <div class="row"><span>${L("Kirish usuli", "Sign-in method")}</span><span>${provider === "google" ? "Google" : L("Email va parol", "Email and password")}</span></div>
    ${me.created ? `<div class="row"><span>${L("Hisob ochilgan", "Member since")}</span><span>${esc(fmtDate(me.created))}</span></div>` : ""}
  </section>
  <section class="card"><h2>${L("Tarif", "Plan")}</h2>
    <div class="row"><span>${L("Joriy tarif", "Current plan")}</span><b>${esc(planName)}</b></div>
    <p class="muted" style="margin:6px 0 14px">${esc(planNote)}</p>
    ${window.BILL ? `<button class="btn sm ghost" id="acPlan">${ME.owner ? L("Narxlar sahifasi", "See the pricing page") : (window.BILL.isPro && window.BILL.isPro() ? L("Tarifni boshqarish", "Manage plan") : L("Pro tarifni ko‘rish", "See Pro plans"))}</button>` : ""}
  </section>
  ${statsCard}${prefs}
  ${provider === "email" ? `<section class="card"><h2>${L("Parolni almashtirish", "Change password")}</h2>
    <div class="acform"><input class="acin" id="acPw1" type="password" autocomplete="new-password" placeholder="${L("Yangi parol (kamida 8 belgi)", "New password (at least 8 characters)")}"><input class="acin" id="acPw2" type="password" autocomplete="new-password" placeholder="${L("Yangi parolni takrorlang", "Repeat the new password")}"></div>
    <div style="margin-top:10px"><button class="btn sm" id="acPw">${L("Parolni yangilash", "Update password")}</button></div><p class="acmsg" id="acPwMsg" role="status"></p></section>` : ""}
  <section class="card"><h2>${L("Seans", "Session")}</h2><button class="btn ghost" data-signout>${L("Chiqish", "Sign out")}</button></section>
  ${ME.owner ? "" : `<section class="card danger"><h2>${L("Hisobni o‘chirish", "Delete account")}</h2>
    <p class="muted" style="margin:0 0 12px">${L("Hisobingiz, natijalaringiz va to‘lov yozuvlaringiz butunlay o‘chiriladi. Buni qaytarib bo‘lmaydi.", "This permanently deletes your account, your results and your payment records. It can't be undone.")}</p>
    <div class="acform"><input class="acin" id="acDelTxt" autocomplete="off" placeholder="${L("Tasdiqlash uchun DELETE deb yozing", "Type DELETE to confirm")}"></div>
    <div style="margin-top:10px"><button class="btn sm bad" id="acDel" disabled>${L("Hisobni butunlay o‘chirish", "Delete my account")}</button></div><p class="acmsg" id="acDelMsg" role="status"></p></section>`}
  </div>`);

  const sn = $("#acSaveName"); if (sn) sn.onclick = async () => {
    const v = $("#acName").value.trim(), m = $("#acNameMsg");
    if (v.length < 2) return msg(m, L("Ism kamida 2 ta harf bo‘lsin.", "Enter at least 2 letters."), "err");
    sn.disabled = true; msg(m, "");
    try { await PF().updateName(v); ME.name = v; try { localStorage.setItem("satstudio_dname", v); } catch (e) { } try { pushStudentSoon(); } catch (e) { } msg(m, L("Saqlandi.", "Saved."), "ok"); render(); }
    catch (e) { msg(m, errText(e), "err"); } sn.disabled = false;
  };
  const pl = $("#acPlan"); if (pl) pl.onclick = () => go("billing");
  const pw = $("#acPw"); if (pw) pw.onclick = async () => {
    const a = $("#acPw1").value, b = $("#acPw2").value, m = $("#acPwMsg");
    if (a.length < 8) return msg(m, L("Parol kamida 8 belgi bo‘lsin.", "Use at least 8 characters."), "err");
    if (a !== b) return msg(m, L("Ikkala parol bir xil emas.", "The two passwords don't match."), "err");
    pw.disabled = true; msg(m, "");
    try { await PF().updatePassword(a); $("#acPw1").value = ""; $("#acPw2").value = ""; msg(m, L("Parol yangilandi.", "Password updated."), "ok"); }
    catch (e) { msg(m, errText(e), "err"); } pw.disabled = false;
  };
  const dt = $("#acDelTxt"), db = $("#acDel");
  if (dt && db) {
    dt.oninput = () => { db.disabled = dt.value.trim() !== "DELETE"; };
    db.onclick = async () => {
      const m = $("#acDelMsg"); db.disabled = true; msg(m, "");
      try { await PF().deleteAccount(); }
      catch (e) { db.disabled = false; msg(m, errText(e), "err"); }
    };
  }
}
window.ACCT = { render, icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.6 3.8-5.6 7.5-5.6s6.6 2 7.5 5.6"/></svg>' };
})();
