// Daily trivia: picks today's question by the phone's local date. No backend.
(function () {
  "use strict";
  const C = window.TRIVIA_CONFIG;
  const ed = document.body.dataset.edition;
  const meta = C.editions[ed];
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  // ---- dates (local time) -------------------------------------------------
  const now = new Date();
  const params = new URLSearchParams(location.search);
  // ?date=2027-01-15 previews another day (handy for checking the bank).
  const today = params.get("date") && /^\d{4}-\d{2}-\d{2}$/.test(params.get("date"))
    ? new Date(params.get("date") + "T12:00:00") : now;
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mmdd = `${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const dayNo = Math.round((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
  const todayKey = ymd(today);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);

  // ---- seeded shuffle so everyone sees the same order today ---------------
  function rng(seedStr) {
    let h = 2166136261;
    for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; };
  }
  function shuffled(arr, seed) {
    const a = arr.slice(), r = rng(seed);
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const pick = (list, n) => list.length ? list[((n % list.length) + list.length) % list.length] : null;

  // ---- render one question card --------------------------------------------
  function card(q, label, slot, onDone) {
    const key = `trivia:${ed}:${todayKey}:${slot}`;
    const saved = store.get(key, null);
    const choices = shuffled([q.answer, ...q.wrong], q.id + todayKey);
    const el = document.createElement("section");
    el.className = "card";
    el.innerHTML = `<p class="label"></p><h2 class="q"></h2><div class="choices"></div>
      <div class="reveal" hidden><p class="verdict"></p><p class="dyk"></p>
      <p class="src">Source: <a target="_blank" rel="noopener"></a></p></div>`;
    el.querySelector(".label").textContent = label;
    el.querySelector(".q").textContent = q.question;
    const box = el.querySelector(".choices");
    const buttons = choices.map((c) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c;
      b.addEventListener("click", () => answer(c));
      box.appendChild(b);
      return b;
    });
    function answer(c, silent) {
      const right = c === q.answer;
      buttons.forEach((b) => {
        b.disabled = true;
        if (b.textContent === q.answer) b.classList.add("right");
        else if (b.textContent === c) b.classList.add("wrong");
      });
      const r = el.querySelector(".reveal");
      r.hidden = false;
      r.querySelector(".verdict").textContent = right ? "Correct!" : `Not quite. It's ${q.answer}.`;
      r.querySelector(".verdict").className = "verdict " + (right ? "ok" : "no");
      r.querySelector(".dyk").textContent = "Did you know? " + q.didYouKnow;
      const a = r.querySelector(".src a");
      a.href = q.source.url; a.textContent = q.source.title;
      if (!silent) { store.set(key, { c, right }); onDone && onDone(right); }
    }
    if (saved) answer(saved.c, true);
    return { el, answered: !!saved, right: saved ? saved.right : null };
  }

  // ---- streak ----------------------------------------------------------------
  const sKey = `trivia:${ed}:stats`;
  function recordPlay(right) {
    const s = store.get(sKey, { last: null, streak: 0, best: 0, played: 0, correct: 0 });
    if (s.last === todayKey) return s;
    s.streak = s.last === ymd(yesterday) ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.played += 1; if (right) s.correct += 1;
    s.last = todayKey; s.lastRight = right;
    store.set(sKey, s);
    return s;
  }
  function showStats() {
    const s = store.get(sKey, null);
    const el = $("#stats");
    if (!s || !s.played) { el.hidden = true; return; }
    const live = s.last === todayKey || s.last === ymd(yesterday);
    el.hidden = false;
    el.innerHTML = "";
    [["Streak", live ? s.streak : 0], ["Best", s.best], ["Played", s.played], ["Correct", s.correct]]
      .forEach(([k, v]) => { const d = document.createElement("div"); d.innerHTML = `<b>${v}</b><span>${k}</span>`; el.appendChild(d); });
  }
  function showShare() {
    const s = store.get(sKey, null);
    if (!s || s.last !== todayKey) return;
    const btn = $("#share"); btn.hidden = false;
    btn.onclick = async () => {
      const dateTxt = today.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      const text = `${meta.title} · ${dateTxt}: ${s.lastRight ? "✅ got it" : "❌ missed it"} · 🔥 ${s.streak}-day streak\nplay.delvald.com/${ed}`;
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = "Share my result"), 1500); }
      } catch {}
    };
  }

  // ---- secret word bonus --------------------------------------------------
  async function sha256(t) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  const bonusKey = `trivia:${ed}:bonus`;

  // ---- main -----------------------------------------------------------------
  document.title = `${meta.title} · ${today.toLocaleDateString(undefined, { month: "long", day: "numeric" })}`;
  $("#title").textContent = meta.title;
  $("#sub").textContent = meta.sub;
  $("#date").textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const mug = $("#mug"); mug.href = C.mugUrl[ed]; mug.textContent = meta.mug + " →"; if (!C.mugUrl[ed]) mug.hidden = true;

  fetch(`/data/${ed}.json`).then((r) => r.json()).then((bank) => {
    const main = $("#cards");
    let q = null;
    let label = "Today's question";
    if (ed === "history") {
      q = bank.daily.find((x) => x.date === mmdd);
      label = "Today in History";
      if (!q) {
        q = pick(bank.daily, dayNo);
        const [m, d] = q.date.split("-").map(Number);
        label = "From the archive · " + new Date(2000, m - 1, d).toLocaleDateString(undefined, { month: "long", day: "numeric" });
      }
    } else q = pick(bank.daily, dayNo);
    const first = card(q, label, "main", (right) => { recordPlay(right); showStats(); showShare(); });
    main.appendChild(first.el);

    const extra = (bank.thisday || []).find((x) => x.date === mmdd);
    if (extra) main.appendChild(card(extra, "This day in Philadelphia history", "thisday").el);

    function addBonus() {
      const b = pick(bank.bonus || [], dayNo);
      if (b) main.appendChild(card(b, "Secret-word bonus · hard", "bonus").el);
    }
    if (store.get(bonusKey, false)) addBonus();
    else if ((bank.bonus || []).length) {
      const f = $("#secret"); f.hidden = false; $("#secret-box").hidden = false;
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const word = f.word.value.trim().toLowerCase();
        if (word && (await sha256(word)) === C.secretHash[ed]) {
          store.set(bonusKey, true); $("#secret-box").hidden = true; addBonus();
        } else { f.querySelector(".hint").textContent = "Not quite. Look near the mug's handle."; }
      });
    }
    showStats(); showShare();
  }).catch(() => { $("#cards").textContent = "Couldn't load today's question. Check your connection and try again."; });

  if (C.cfBeaconToken) {
    const s = document.createElement("script");
    s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: C.cfBeaconToken }));
    document.head.appendChild(s);
  }
})();
