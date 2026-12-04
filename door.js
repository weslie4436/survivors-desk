/**
 * 倖存者們 技能庫（skills.html）— 門面產品層。製作台是 board.js。
 * 殼一律用共用件（skill fami-shared-ui）：首頁頭、標籤選單、格子、返回、齒輪、操作卡、找卡、
 * 工具列、愛心、對話泡、輸入列、繼續、問句卡、等待豆豆。這裡只接產品資料。
 * 資料來自家裡保險庫 web_vault/serve.py（隧道 origin 在 config.js）。
 */
(function () {
  "use strict";
  const G = window.FamiGate;
  const hall = document.getElementById("hall");
  const statusEl = document.getElementById("status");
  const homeHead = document.getElementById("home-head");
  const cabHud = document.getElementById("cab-hud");
  const tagBoard = document.getElementById("tag-board");
  const modeBar = document.getElementById("mode-bar");
  const back = document.getElementById("shelf-back");
  const feed = document.getElementById("feed");
  const todoList = document.getElementById("todoList");
  const chat = document.getElementById("homeChat");
  const playLog = document.getElementById("playLog");
  const playForm = document.getElementById("playForm");
  const playInput = document.getElementById("playInput");
  const playWait = document.getElementById("playWait");
  const rail = document.getElementById("photo-rail");
  const settingsHost = document.getElementById("album-settings");
  const actMask = document.getElementById("actMask");
  const actTitle = document.getElementById("actTitle");
  const actBody = document.getElementById("actBody");
  const actClose = document.getElementById("actClose");
  const askMask = document.getElementById("askMask");
  const askText = document.getElementById("askText");
  const askNo = document.getElementById("askNo");
  const askOk = document.getElementById("askOk");

  const KEY = window.SV_VIEW_KEY || (G.currentKey && G.currentKey()) || "";
  let SK = null;        // skills.json
  let ICONS = [];       // icons.json
  let REQS = [];        // 需求
  let STARS = {};       // 重點
  let mode = "class";   // fav / class / gear / tactic / ammo / infect
  let view = "shelf";   // shelf / skill / todo
  let cur = null;       // 目前這張（技能頁）
  let curTab = "talk";  // talk / art
  let picking = false;
  const picked = new Set();
  let findSheet = null;
  let askGo = null;

  const CAT_ZH = { class: "專精", gear: "裝備", tactic: "戰術", ammo: "彈藥" };
  const COLOR_ZH = { blue: "基礎", red: "倍率", gold: "條件", white: "效果" };

  /* ---------------------------------------------------------------- 小工具 */
  function api(path, opts) { return G.api(path, KEY, opts); }
  function post(path, body) {
    return api(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      timeout: 12000,
    });
  }
  function iconUrl(name) { return G.origin() + "/icon/" + encodeURIComponent(name) + ".png"; }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function byId(id) {
    if (!SK) return null;
    const hit = SK.skills.filter(function (s) { return s.id === id; })[0];
    if (hit) return hit;
    return infectAll().filter(function (s) { return s.id === id; })[0] || null;
  }
  function infectAll() {
    if (!SK || !SK.infection) return [];
    const out = [];
    ["rewards", "penalties", "affixes"].forEach(function (k) {
      (SK.infection[k] || []).forEach(function (it) {
        out.push(Object.assign({ group: k }, it));
      });
    });
    return out;
  }
  function reqsOf(id) { return REQS.filter(function (r) { return r.skill === id; }); }

  /* ---------------------------------------------------------------- 開門 */
  function boot() {
    G.blockWebChrome();
    G.bindKeyboard();
    if (!KEY) { location.replace("./hey.html"); return; }
    Promise.all([api("/api/skills", { timeout: 12000 }), api("/api/icons", { timeout: 12000 }), api("/api/requests", { timeout: 12000 })])
      .then(function (r) {
        const skills = r[0], icons = r[1], reqs = r[2];
        if (!skills.res || !skills.res.ok || !skills.j) throw new Error("no");
        SK = skills.j;
        ICONS = (icons.j && icons.j.icons) || (Array.isArray(icons.j) ? icons.j : []);
        REQS = (reqs.j && reqs.j.requests) || [];
        STARS = (reqs.j && reqs.j.stars) || {};
        enter();
      })
      .catch(function () {
        statusEl.textContent = "維護中，請 5 分鐘後再試";
      });
  }

  function enter() {
    hall.classList.remove("is-booting");
    statusEl.textContent = "";                       // 連上後個人頁白底：收掉狀態句與入口色塊
    const blobs = document.querySelector(".blobs");
    if (blobs) blobs.hidden = true;
    homeHead.hidden = false;
    cabHud.hidden = false;
    tagBoard.hidden = false;
    modeBar.hidden = false;
    document.getElementById("reader-name").textContent = "技能庫 · " + (SK.mod_ver || "");
    buildSettings();
    paintModes();
    paintFeed();
  }

  /* ---------------------------------------------------------------- 標籤選單 */
  function modes() {
    // 分類跟著技能資料走（2026-12-04 戰術卡全部改成裝備，資料裡不再有「戰術」）
    const cats = (SK && SK.cats && SK.cats.length) ? SK.cats : [
      { id: "class", zh: "專精" }, { id: "gear", zh: "裝備" }, { id: "ammo", zh: "彈藥" },
    ];
    return [{ id: "fav", zh: "最愛" }]
      .concat(cats.map(function (c) { return { id: c.id, zh: c.zh }; }))
      .concat([{ id: "infect", zh: "感染" }]);
  }
  function paintModes() {
    modeBar.innerHTML = "";
    if (view === "skill") {
      [{ id: "talk", zh: "需求" }, { id: "art", zh: "換圖" }, { id: "num", zh: "數值" }].forEach(function (m) {
        const b = el("button", "mode-btn" + (curTab === m.id && m.id !== "num" ? " is-on" : ""), m.zh);
        b.type = "button";
        b.addEventListener("click", function () {
          if (m.id === "num") { openNumbers(); return; }
          if (m.id === "art") { openIconFind(); return; }
          curTab = "talk";
          paintModes();
        });
        modeBar.appendChild(b);
      });
      return;
    }
    modes().forEach(function (m) {
      const b = el("button", "mode-btn" + (mode === m.id ? " is-on" : ""), m.zh);
      b.type = "button";
      b.addEventListener("click", function () {
        mode = m.id;
        leavePick();
        paintModes();
        paintFeed();
      });
      modeBar.appendChild(b);
    });
  }

  /* ---------------------------------------------------------------- 技能櫃（格子） */
  function listOf() {
    if (!SK) return [];
    if (mode === "infect") return infectAll();
    if (mode === "fav") {
      const ids = Object.keys(STARS).filter(function (k) { return STARS[k]; });
      return SK.skills.concat(infectAll()).filter(function (s) { return ids.indexOf(s.id) >= 0; });
    }
    return SK.skills.filter(function (s) { return s.cat === mode; });
  }

  function tileOf(s) {
    const t = el("button", "tile tile-card");
    t.type = "button";
    t.dataset.id = s.id;
    if (s.in_pool === false) t.classList.add("is-off");
    const img = el("img");
    img.alt = "";
    img.loading = "lazy";
    img.src = iconUrl(s.icon);
    img.addEventListener("load", function () { img.classList.add("is-on"); });
    t.appendChild(img);
    const name = el("span", "tile-name");
    name.appendChild(el("span", null, s.name));
    t.appendChild(name);
    if (s.no) t.appendChild(el("span", "tile-ep", String(s.no).padStart(3, "0")));
    const tag = s.cat ? COLOR_ZH[s.color] || CAT_ZH[s.cat] : (s.group === "rewards" ? "獎勵" : s.group === "penalties" ? "負面" : "宿主");
    t.appendChild(el("span", "tile-pct", tag));
    const n = reqsOf(s.id).filter(function (r) { return r.status !== "done"; }).length;
    if (n) t.appendChild(el("span", "tile-note", String(n)));
    const heart = el("span", "tile-heart");
    heart.hidden = !STARS[s.id];
    heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5l-1.4-1.3C5.8 15 3 12.4 3 9.2 3 6.7 5 4.8 7.4 4.8c1.4 0 2.8.7 3.6 1.8.8-1.1 2.2-1.8 3.6-1.8C17 4.8 19 6.7 19 9.2c0 3.2-2.8 5.8-7.6 10z"/></svg>';
    t.appendChild(heart);
    t.appendChild(el("span", "tile-shield"));
    bindTile(t, s);
    return t;
  }

  function bindTile(t, s) {
    let timer = null, moved = false;
    t.addEventListener("pointerdown", function () {
      moved = false;
      timer = setTimeout(function () {
        timer = null;
        if (!picking) { picking = true; picked.clear(); }
        togglePick(s.id);
      }, 420);
    });
    t.addEventListener("pointermove", function () { moved = true; });
    t.addEventListener("pointerup", function () {
      if (timer) { clearTimeout(timer); timer = null; if (!moved) tap(); }
    });
    t.addEventListener("pointercancel", function () { if (timer) { clearTimeout(timer); timer = null; } });
    function tap() {
      if (picking) { togglePick(s.id); return; }
      openSkill(s.id);
    }
  }

  function togglePick(id) {
    if (picked.has(id)) picked.delete(id); else picked.add(id);
    if (!picked.size) { leavePick(); return; }
    paintPick();
    paintRail();
  }
  function leavePick() {
    picking = false;
    picked.clear();
    paintPick();
    rail.hidden = true;
  }
  function paintPick() {
    Array.prototype.forEach.call(feed.children, function (t) {
      t.classList.toggle("is-pick", picked.has(t.dataset.id));
    });
  }
  function paintRail() {
    rail.innerHTML = "";
    const on = Array.from(picked).every(function (id) { return STARS[id]; });
    const b = el("button", "ins-icon rail-heart" + (on ? " is-on" : ""));
    b.type = "button";
    b.setAttribute("aria-label", "最愛");
    b.innerHTML = '<span class="ins-ring"></span><span class="ins-face"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5l-1.4-1.3C5.8 15 3 12.4 3 9.2 3 6.7 5 4.8 7.4 4.8c1.4 0 2.8.7 3.6 1.8.8-1.1 2.2-1.8 3.6-1.8C17 4.8 19 6.7 19 9.2c0 3.2-2.8 5.8-7.6 10z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></span>';
    b.addEventListener("click", function () {
      const want = !on;
      const ids = Array.from(picked);
      ids.forEach(function (id) { STARS[id] = want; });
      Promise.all(ids.map(function (id) { return post("/api/star", { skill: id, on: want }); })).catch(function () {});
      leavePick();
      paintFeed();
    });
    rail.appendChild(b);
    rail.hidden = false;
  }

  function paintFeed() {
    view = "shelf";
    hall.classList.remove("is-chat", "is-todo");
    document.documentElement.classList.remove("is-chat");
    chat.hidden = true;
    todoList.hidden = true;
    back.hidden = true;
    feed.innerHTML = "";
    const items = listOf();
    if (!items.length) {
      const p = el("p", "todo-empty", mode === "fav" ? "還沒有標重點的技能（長押格子可以標）" : "這一類沒有東西");
      feed.appendChild(p);
      return;
    }
    items.forEach(function (s) { feed.appendChild(tileOf(s)); });
  }

  /* ---------------------------------------------------------------- 技能頁（需求討論串） */
  function openSkill(id) {
    const s = byId(id);
    if (!s) return;
    cur = s;
    view = "skill";
    curTab = "talk";
    leavePick();
    hall.classList.add("is-chat");
    document.documentElement.classList.add("is-chat");
    chat.hidden = false;
    todoList.hidden = true;
    back.hidden = false;
    paintModes();
    paintThread();
    playInput.placeholder = s.name + " 要怎麼改";
  }

  function bubble(side, nodes) {
    const line = el("div", "play-line " + (side === "me" ? "is-me" : "is-pal"));
    const b = el("div", "play-bubble");
    (Array.isArray(nodes) ? nodes : [nodes]).forEach(function (n) {
      b.appendChild(typeof n === "string" ? el("p", null, n) : n);
    });
    line.appendChild(b);
    return line;
  }

  function paintThread() {
    playLog.innerHTML = "";
    const s = cur;
    const card = el("div", "card-head");
    const img = el("img", "card-icon");
    img.src = iconUrl(s.icon);
    img.alt = "";
    card.appendChild(img);
    const meta = el("div", "card-meta");
    meta.appendChild(el("p", "card-name", (s.no ? String(s.no).padStart(3, "0") + "　" : "") + s.name));
    meta.appendChild(el("p", "card-desc", s.desc || ""));
    if (s.summary) meta.appendChild(el("p", "card-num", "等級 1　" + s.summary.lv1 + "　‧　滿級 " + s.max + "　" + s.summary.max));
    if (s.second) meta.appendChild(el("p", "card-num", "第二效果（" + s.second.at + " 級起）" + (s.second.label || "")));
    if (s.note) meta.appendChild(el("p", "card-note", s.note));
    if (s.in_pool === false) meta.appendChild(el("p", "card-note", "現在抽不到"));
    meta.appendChild(el("p", "card-note", "圖示：" + s.icon));
    card.appendChild(meta);
    playLog.appendChild(bubble("pal", card));

    const rs = reqsOf(s.id);
    if (!rs.length) {
      playLog.appendChild(bubble("pal", "還沒有需求。打字說你要怎麼改，或按上面的「換圖」挑一張新圖。"));
    }
    rs.forEach(function (r) {
      const nodes = [];
      if (r.kind === "icon") {
        nodes.push(el("p", null, "換圖：" + (r.icon || "")));
        const im = el("img", "play-shot is-icon");
        im.src = iconUrl(r.icon);
        im.alt = "";
        nodes.push(im);
        if (r.text) nodes.push(el("p", null, r.text));
      } else {
        nodes.push(el("p", null, r.text || ""));
      }
      nodes.push(el("p", "play-shot-cap", when(r.at) + (r.status === "done" ? " · 已做" : r.status === "doing" ? " · 進行中" : " · 待處理")));
      playLog.appendChild(bubble("me", nodes));
      if (r.reply) playLog.appendChild(bubble("pal", [el("p", null, r.reply), el("p", "play-shot-cap", when(r.reply_at))]));
    });
    playLog.scrollTop = playLog.scrollHeight;
  }

  function when(t) {
    if (!t) return "";
    const d = new Date(t);
    if (isNaN(d.getTime())) return String(t);
    const p = function (n) { return String(n).padStart(2, "0"); };
    return (d.getMonth() + 1) + "/" + d.getDate() + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  playForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (view !== "skill" || !cur) return;
    const text = (playInput.value || "").trim();
    if (!text) return;
    playInput.value = "";
    send({ skill: cur.id, kind: "note", text: text });
  });

  function send(body) {
    playWait.hidden = false;
    post("/api/request", body)
      .then(function (x) {
        playWait.hidden = true;
        if (!x.res || !x.res.ok) throw new Error("no");
        REQS.push(Object.assign({ at: new Date().toISOString(), status: "new" }, body, x.j && x.j.id ? { id: x.j.id } : {}));
        paintThread();
      })
      .catch(function () {
        playWait.hidden = true;
        playLog.appendChild(bubble("pal", "沒送出去，家裡可能沒開。等一下再按一次。"));
        playLog.scrollTop = playLog.scrollHeight;
      });
  }

  /* ---------------------------------------------------------------- 操作卡：各級數值 */
  function openAct(title, build) {
    actTitle.textContent = title;
    actBody.innerHTML = "";
    build(actBody);
    actMask.hidden = false;
    if (G.lockSheetPage) G.lockSheetPage(actMask);
    document.documentElement.classList.add("tag-modal-open");
  }
  function closeAct() {
    actMask.hidden = true;
    document.documentElement.classList.remove("tag-modal-open");
  }
  actClose.addEventListener("click", closeAct);
  (function () {
    let down = false;
    actMask.addEventListener("pointerdown", function (ev) { down = ev.target === actMask; });
    actMask.addEventListener("pointerup", function (ev) {
      if (down && ev.target === actMask) closeAct();
      down = false;
    });
  })();

  function openNumbers() {
    const s = cur;
    if (!s) return;
    openAct(s.name + " 各級數值", function (body) {
      if (!s.levels || !s.levels.length) {
        body.appendChild(el("p", "todo-empty", "這一項沒有等級數值"));
        return;
      }
      body.appendChild(lvGrid(s.levels, s.summary ? "每一級" : ""));
      if (s.second && s.second.levels) {
        body.appendChild(lvGrid(s.second.levels, "第二效果（" + s.second.at + " 級起）" + (s.second.label ? "　" + s.second.label : "")));
      }
    });
  }
  function lvGrid(levels, label) {
    const box = el("div", "lv-box");
    if (label) box.appendChild(el("p", "lv-label", label));
    const grid = el("div", "lv-grid");
    let last = 0;
    levels.forEach(function (l) {
      if (!l.text && l.text !== 0) return;
      const up = l.tier > 1 && l.tier !== last;     // 卡框換色的那一級
      last = l.tier;
      const c = el("span", "lv" + (up ? " is-tier" : ""));
      c.appendChild(el("b", null, String(l.lv)));
      c.appendChild(document.createTextNode(String(l.text)));
      grid.appendChild(c);
    });
    box.appendChild(grid);
    return box;
  }

  /* ---------------------------------------------------------------- 找卡：圖庫 */
  function closeFind() {
    if (findSheet) { findSheet.remove(); findSheet = null; }
    document.documentElement.classList.remove("tag-modal-open");
  }
  function openIconFind() {
    if (findSheet) { closeFind(); return; }
    const s = cur;
    if (!s) return;
    let chosen = null;
    const mask = el("div", "batch-tag-mask list-tag-mask");
    const card = el("div", "batch-tag-sheet list-tag-sheet");
    const head = el("div", "batch-tag-head");
    head.appendChild(el("p", null, "換成哪一張圖？"));
    const close = el("button", "batch-tag-close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "關閉");
    close.addEventListener("click", closeFind);
    head.appendChild(close);
    const body = el("div", "list-tag-body");
    const form = el("form", "tag-picker-form");
    form.autocomplete = "off";
    form.addEventListener("submit", function (ev) { ev.preventDefault(); });
    const input = el("input", "tag-search-input");
    input.placeholder = "找圖示（打名字的一部分）";
    form.appendChild(input);
    const grid = el("div", "icon-grid");
    body.appendChild(form);
    body.appendChild(grid);
    const go = el("button", "tag-apply");
    go.type = "button";
    go.innerHTML = '<span class="tag-apply-face">換成這張圖</span>';
    go.disabled = true;
    go.addEventListener("click", function () {
      if (!chosen) return;
      closeFind();
      ask("把「" + s.name + "」的圖換成 " + chosen + "？", function () {
        send({ skill: s.id, kind: "icon", icon: chosen, text: "" });
      });
    });
    card.appendChild(head);
    card.appendChild(body);
    card.appendChild(go);
    mask.appendChild(card);
    document.body.appendChild(mask);
    findSheet = mask;
    document.documentElement.classList.add("tag-modal-open");
    if (G.lockSheetPage) G.lockSheetPage(mask);
    let down = false;
    mask.addEventListener("pointerdown", function (ev) { down = ev.target === mask; });
    mask.addEventListener("pointerup", function (ev) {
      if (down && ev.target === mask) closeFind();
      down = false;
    });
    input.addEventListener("input", function () { paint(input.value.trim().toLowerCase()); });
    paint("");

    function paint(q) {
      grid.innerHTML = "";
      const list = ICONS.filter(function (ic) {
        const name = typeof ic === "string" ? ic : ic.name;
        return !q || name.toLowerCase().indexOf(q) >= 0;
      }).slice(0, 240);
      list.forEach(function (ic) {
        const name = typeof ic === "string" ? ic : ic.name;
        const b = el("button", "icon-cell" + (chosen === name ? " is-on" : ""));
        b.type = "button";
        const im = el("img");
        im.src = iconUrl(name);
        im.alt = "";
        im.loading = "lazy";
        b.appendChild(im);
        b.appendChild(el("span", null, name.replace(/^ic_(card|u|g|h|affix|buff)_/, "")));
        b.addEventListener("click", function () {
          chosen = name;
          go.disabled = false;
          paint(q);
        });
        grid.appendChild(b);
      });
      if (!list.length) grid.appendChild(el("p", "todo-empty", "沒有這個名字的圖"));
    }
  }

  /* ---------------------------------------------------------------- 問句卡 */
  function ask(text, onOk) {
    askText.textContent = text;
    askGo = onOk;
    askMask.hidden = false;
  }
  askNo.addEventListener("click", function () { askMask.hidden = true; askGo = null; });
  askOk.addEventListener("click", function () {
    askMask.hidden = true;
    const fn = askGo;
    askGo = null;
    if (fn) fn();
  });

  /* ---------------------------------------------------------------- 齒輪 */
  function buildSettings() {
    settingsHost.hidden = false;
    settingsHost.innerHTML = "";
    const gear = el("button", "ins-icon settings-toggle");
    gear.type = "button";
    gear.setAttribute("aria-label", "設定");
    gear.innerHTML = '<span class="ins-ring"></span><span class="ins-face"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19.4 13.5l1.7 1.3-1.7 3-2-.8a7.6 7.6 0 0 1-2 1.2l-.3 2.1h-3.4l-.3-2.1a7.6 7.6 0 0 1-2-1.2l-2 .8-1.7-3 1.7-1.3a7.7 7.7 0 0 1 0-2.3L5.4 10l1.7-3 2 .8a7.6 7.6 0 0 1 2-1.2l.3-2.1h3.4l.3 2.1c.7.3 1.4.7 2 1.2l2-.8 1.7 3-1.7 1.3c.1.8.1 1.5 0 2.3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span>';
    gear.setAttribute("aria-expanded", "false");
    // 齒輪菜單照活標本：fixed 定位在齒輪下方，外面蓋一層 .settings-catch 用 click 關（不要 pointerdown，會點穿到格子）
    const menu = el("div", "settings-menu");
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    const katch = el("div", "settings-catch");
    katch.hidden = true;
    katch.addEventListener("click", closeMenu);
    document.body.appendChild(katch);
    [
      { zh: "待辦（所有需求）", job: "todo" },
      { zh: "重新整理", job: "sync" },
    ].forEach(function (row) {
      const b = el("button", "settings-entry");
      b.type = "button";
      b.dataset.job = row.job;
      b.appendChild(el("span", null, row.zh));
      b.addEventListener("click", function () {
        closeMenu();
        if (row.job === "todo") openTodo();
        if (row.job === "sync") refresh();
      });
      menu.appendChild(b);
    });
    gear.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!menu.hidden) { closeMenu(); return; }
      const box = gear.getBoundingClientRect();
      menu.style.position = "fixed";
      menu.style.right = Math.max(12, window.innerWidth - box.right) + "px";
      menu.style.top = Math.round(box.bottom + 8) + "px";
      menu.hidden = false;
      katch.hidden = false;
      gear.setAttribute("aria-expanded", "true");
      gear.classList.add("is-live");
      document.documentElement.classList.add("settings-open");
    });
    function closeMenu() {
      menu.hidden = true;
      katch.hidden = true;
      gear.setAttribute("aria-expanded", "false");
      gear.classList.remove("is-live");
      document.documentElement.classList.remove("settings-open");
    }
    settingsHost.appendChild(gear);
    document.body.appendChild(menu);   // 掛 body：頭像那層有 filter，掛在裡面 fixed 會以它為基準而跑掉
  }

  function refresh() {
    statusEl.textContent = "正在連接技能庫…";
    Promise.all([api("/api/skills"), api("/api/requests")])
      .then(function (r) {
        if (r[0].j) SK = r[0].j;
        if (r[1].j) { REQS = r[1].j.requests || REQS; STARS = r[1].j.stars || STARS; }
        statusEl.textContent = "";
        if (view === "skill" && cur) { cur = byId(cur.id) || cur; paintThread(); }
        else if (view === "todo") openTodo();
        else paintFeed();
      })
      .catch(function () { statusEl.textContent = "家裡沒有回應"; });
  }

  /* ---------------------------------------------------------------- 待辦頁 */
  function openTodo() {
    view = "todo";
    leavePick();
    hall.classList.remove("is-chat");
    hall.classList.add("is-todo");
    document.documentElement.classList.remove("is-chat");
    chat.hidden = true;
    todoList.hidden = false;
    back.hidden = false;
    modeBar.innerHTML = "";
    todoList.innerHTML = "";
    const rs = REQS.slice().reverse();
    if (!rs.length) {
      todoList.appendChild(el("p", "todo-empty", "還沒有任何需求"));
      return;
    }
    rs.forEach(function (r) {
      const s = byId(r.skill);
      const row = el("button", "todo-row" + (r.status === "done" ? " is-done" : ""));
      row.type = "button";
      const mark = el("span", "todo-mark");
      mark.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.4l3.2 3.2L12 3.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      row.appendChild(mark);
      const bodyBox = el("div", "todo-body");
      bodyBox.appendChild(el("span", "todo-title", (s ? s.name : r.skill) + "：" + (r.kind === "icon" ? "換圖 " + (r.icon || "") : (r.text || ""))));
      bodyBox.appendChild(el("span", "todo-sub", when(r.at) + (r.reply ? " · 我回了" : "")));
      row.appendChild(bodyBox);
      row.addEventListener("click", function () { if (s) openSkill(s.id); });
      todoList.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------- 返回 */
  back.addEventListener("click", function () {
    closeFind();
    closeAct();
    cur = null;
    hall.classList.remove("is-todo");
    paintModes();
    paintFeed();
  });

  boot();
})();
