/**
 * 倖存者們 製作台 — 像團隊一樣管理這個專案：收件匣、議題、等我決定。
 * 殼一律用共用件（skill fami-shared-ui）：返回、確認、操作卡、輸入列、繼續、標籤選單、齒輪。
 * 資料來自家裡保險庫 web_vault/serve.py 的 /api/board（同一個 research/board/issues.jsonl，
 * 代理那邊用 tools/desk/board.py 讀寫）。技能庫在 skills.html，門沒變（gate.js 的鑰匙）。
 */
(function () {
  "use strict";
  const G = window.FamiGate;
  const desk = document.getElementById("desk");
  const statusEl = document.getElementById("status");
  const head = document.getElementById("deskHead");
  const nowEl = document.getElementById("deskNow");
  const tabsBar = document.getElementById("tabs");
  const msgEl = document.getElementById("deskMsg");
  const tabInbox = document.getElementById("tab-inbox");
  const tabIssues = document.getElementById("tab-issues");
  const tabAsks = document.getElementById("tab-asks");
  const inboxList = document.getElementById("inboxList");
  const inboxForm = document.getElementById("inboxForm");
  const inboxInput = document.getElementById("inboxInput");
  const filters = document.getElementById("filters");
  const issueList = document.getElementById("issueList");
  const askList = document.getElementById("askList");
  const actMask = document.getElementById("actMask");
  const actTitle = document.getElementById("actTitle");
  const actBody = document.getElementById("actBody");
  const actClose = document.getElementById("actClose");
  const askMask = document.getElementById("askMask");
  const askText = document.getElementById("askText");
  const askNo = document.getElementById("askNo");
  const askOk = document.getElementById("askOk");

  const KEY = window.SV_VIEW_KEY || (G.currentKey && G.currentKey()) || "";
  let ISSUES = [];
  let tab = "asks";           // inbox / issues / asks
  let kindPick = "all";
  let showDone = false;
  let cur = null;             // 操作卡上那一張
  let askGo = null;

  const STATUS_ZH = { inbox: "點子", todo: "待辦", doing: "進行中", review: "待你驗收",
                      done: "完成", hold: "擱置" };
  const KIND_ZH = { bug: "錯誤", feat: "功能", design: "設計", num: "數值", art: "美術",
                    ui: "介面", res: "研究", arch: "架構", text: "文字", pack: "包裝" };
  const PRIO_ZH = ["低", "普通", "高", "緊急"];
  const ORDER = ["review", "doing", "todo", "inbox", "hold", "done"];
  const FILTERS = [
    { id: "all", zh: "全部" },
    { id: "bug", zh: "錯誤" },
    { id: "feat", zh: "功能" },
    { id: "design", zh: "設計" },
    { id: "num", zh: "數值" },
    { id: "ui", zh: "介面" },
    { id: "art", zh: "美術" },
  ];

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
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function when(iso) {
    if (!iso) return "";
    const t = Date.parse(iso);
    if (isNaN(t)) return "";
    const m = Math.floor((Date.now() - t) / 60000);
    if (m < 1) return "剛剛";
    if (m < 60) return m + " 分鐘前";
    if (m < 60 * 24) return Math.floor(m / 60) + " 小時前";
    const d = Math.floor(m / 1440);
    if (d < 30) return d + " 天前";
    return new Date(t).toLocaleDateString("zh-TW", { month: "numeric", day: "numeric" });
  }
  // 還在等使用者回答的問題。已結案（done／hold）的議題不算：它的問題不會再擋在「等我決定」。
  function pendingAsk(r) {
    return !!(r && r.ask && typeof r.ask === "object" && !r.ask.answer &&
      r.status !== "done" && r.status !== "hold");
  }
  // 球在使用者這邊嗎：問題還沒回答，而且最後一則「不是確認」的話不是他自己說的。
  // 他回過話（例如「我還沒聽」「我先玩一場」）→ 暫時沒法推進，先離開「等我決定」；我提出新建議或新問題（不是 ack）才回來。
  function lastSubstantive(r) {
    const th = r.thread || [];
    for (let i = th.length - 1; i >= 0; i--) { if (!th[i].ack) return th[i]; }
    return null;
  }
  function ballWithUser(r) {
    if (!pendingAsk(r)) return false;
    const m = lastSubstantive(r);
    return !(m && m.who === "user");
  }
  function byId(id) {
    return ISSUES.filter(function (r) { return r.id === id; })[0] || null;
  }
  function flash(text) {
    msgEl.textContent = text || "";
    msgEl.hidden = !text;
    if (text) {
      clearTimeout(flash.t);
      flash.t = setTimeout(function () { msgEl.hidden = true; }, 2600);
    }
  }

  /* ---------------------------------------------------------------- 開門 */
  function boot() {
    G.blockWebChrome();
    G.bindKeyboard();
    G.lockSheetPage(actMask);
    if (!KEY) { location.replace("./hey.html"); return; }
    load(true);
  }

  function load(first) {
    return api("/api/board", { timeout: 12000 })
      .then(function (r) {
        if (!r.res || !r.res.ok || !r.j) throw new Error("no");
        ISSUES = r.j.issues || [];
        if (first) enter();
        else paint();
      })
      .catch(function () {
        if (first) statusEl.textContent = "家裡沒有回應，5 分鐘後再試";
        else flash("家裡沒有回應");
      });
  }

  function enter() {
    desk.classList.remove("is-booting");
    statusEl.textContent = "";
    const blobs = document.querySelector(".blobs");
    if (blobs) blobs.hidden = true;
    head.hidden = false;
    tabsBar.hidden = false;
    const asks = ISSUES.filter(ballWithUser).length;
    tab = asks ? "asks" : "issues";
    paint();
  }

  /* ---------------------------------------------------------------- 分頁 */
  function paintTabs() {
    const asks = ISSUES.filter(ballWithUser).length;
    const inbox = ISSUES.filter(function (r) { return r.status === "inbox"; }).length;
    const open = ISSUES.filter(function (r) {
      return r.status === "todo" || r.status === "doing" || r.status === "review";
    }).length;
    const defs = [
      { id: "asks", zh: "等我決定", n: asks },
      { id: "issues", zh: "議題", n: open },
      { id: "inbox", zh: "收件匣", n: inbox },
    ];
    tabsBar.innerHTML = "";
    defs.forEach(function (d) {
      const b = el("button", "mode-btn" + (tab === d.id ? " is-on" : ""));
      b.type = "button";
      b.appendChild(el("span", null, d.zh));
      if (d.n) b.appendChild(el("span", "tab-n", String(d.n)));
      b.addEventListener("click", function () { tab = d.id; paint(); });
      tabsBar.appendChild(b);
    });
  }

  function paint() {
    paintTabs();
    tabInbox.hidden = tab !== "inbox";
    tabIssues.hidden = tab !== "issues";
    tabAsks.hidden = tab !== "asks";
    inboxForm.hidden = tab !== "inbox";
    document.documentElement.classList.toggle("has-inbox-form", tab === "inbox");
    if (tab === "inbox") paintInbox();
    else if (tab === "issues") paintIssues();
    else paintAsks();
    const n = ISSUES.filter(function (r) { return r.status === "doing"; }).length;
    nowEl.textContent = n ? "進行中 " + n + " 件" : "沒有進行中的工作";
  }

  /* ---------------------------------------------------------------- 收件匣 */
  function paintInbox() {
    const rows = ISSUES.filter(function (r) { return r.status === "inbox"; })
      .sort(function (a, b) { return (b.at || "").localeCompare(a.at || ""); });
    inboxList.innerHTML = "";
    inboxList.appendChild(el("p", "desk-hint",
      "想到就打，不用先分類。我開工會把它整理成議題，回話會回在同一條下面。"));
    if (!rows.length) {
      inboxList.appendChild(el("p", "desk-empty", "收件匣是空的"));
      return;
    }
    rows.forEach(function (r) { inboxList.appendChild(issueRow(r, true)); });
  }

  inboxForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const text = (inboxInput.value || "").trim();
    if (!text) return;
    inboxInput.value = "";
    inboxInput.blur();
    post("/api/issue", { title: text, kind: "feat", status: "inbox" })
      .then(function (r) {
        if (!r.res || !r.res.ok) throw new Error("no");
        flash("收到了");
        return load(false);
      })
      .catch(function () {
        flash("沒送出去，再試一次");
        inboxInput.value = text;
      });
  });

  /* ---------------------------------------------------------------- 議題 */
  function paintFilters() {
    filters.innerHTML = "";
    FILTERS.forEach(function (f) {
      const b = el("button", "mode-btn" + (kindPick === f.id ? " is-on" : ""), f.zh);
      b.type = "button";
      b.addEventListener("click", function () { kindPick = f.id; paintIssues(); });
      filters.appendChild(b);
    });
    const b = el("button", "mode-btn" + (showDone ? " is-on" : ""), "含完成");
    b.type = "button";
    b.addEventListener("click", function () { showDone = !showDone; paintIssues(); });
    filters.appendChild(b);
  }

  function paintIssues() {
    paintFilters();
    issueList.innerHTML = "";
    const rows = ISSUES.filter(function (r) {
      if (r.status === "inbox") return false;
      if (!showDone && (r.status === "done" || r.status === "hold")) return false;
      if (kindPick !== "all" && r.kind !== kindPick) return false;
      return true;
    }).sort(function (a, b) {
      const d = ORDER.indexOf(a.status) - ORDER.indexOf(b.status);
      if (d) return d;
      const p = (b.prio || 0) - (a.prio || 0);
      if (p) return p;
      return (a.id || "").localeCompare(b.id || "");
    });
    if (!rows.length) {
      issueList.appendChild(el("p", "desk-empty", "這個分類現在沒有議題"));
      return;
    }
    let group = "";
    rows.forEach(function (r) {
      if (r.status !== group) {
        group = r.status;
        const h = el("p", "issue-group");
        h.appendChild(el("span", "dot dot-" + group));
        h.appendChild(el("span", null, STATUS_ZH[group] || group));
        h.appendChild(el("span", "issue-group-n",
          String(rows.filter(function (x) { return x.status === group; }).length)));
        issueList.appendChild(h);
      }
      issueList.appendChild(issueRow(r));
    });
  }

  function issueRow(r, plain) {
    const row = el("button", "issue-row" + (r.status === "done" ? " is-done" : ""));
    row.type = "button";
    const body = el("div", "issue-main");
    const top = el("p", "issue-title", r.title || "(沒有標題)");
    body.appendChild(top);
    const sub = el("p", "issue-sub");
    const bits = [];
    if (!plain) bits.push(KIND_ZH[r.kind] || r.kind);
    if (r.area) bits.push(r.area);
    if (r.ref) bits.push(r.ref);
    if ((r.prio || 0) >= 2) bits.push(PRIO_ZH[r.prio]);
    bits.push(when(r.up || r.at));
    sub.textContent = bits.join(" · ");
    body.appendChild(sub);
    row.appendChild(body);
    const marks = el("div", "issue-marks");
    if (ballWithUser(r)) marks.appendChild(el("span", "issue-flag", "要你回答"));
    else if (pendingAsk(r)) marks.appendChild(el("span", "issue-flag is-parked", "你回過話"));
    const talk = (r.thread || []).length;
    if (talk) marks.appendChild(el("span", "issue-talk", String(talk)));
    row.appendChild(marks);
    row.addEventListener("click", function () { openIssue(r.id); });
    return row;
  }

  /* ---------------------------------------------------------------- 等我決定 */
  function paintAsks() {
    const rows = ISSUES.filter(ballWithUser).sort(function (a, b) {
      return (b.prio || 0) - (a.prio || 0) || (a.id || "").localeCompare(b.id || "");
    });
    askList.innerHTML = "";
    if (!rows.length) {
      askList.appendChild(el("p", "desk-empty", "沒有等你決定的事"));
      return;
    }
    rows.forEach(function (r) {
      const card = el("div", "decide-card");
      const topline = el("p", "decide-top");
      topline.appendChild(el("span", "dot dot-review"));
      topline.appendChild(el("span", null, (KIND_ZH[r.kind] || r.kind) +
        (r.area ? " · " + r.area : "") + ((r.prio || 0) >= 2 ? " · " + PRIO_ZH[r.prio] : "")));
      card.appendChild(topline);
      card.appendChild(el("p", "decide-title", r.title || ""));
      if (r.body) card.appendChild(el("p", "decide-body", r.body));
      card.appendChild(el("p", "decide-q", r.ask.q || ""));
      const opts = el("div", "decide-opts");
      (r.ask.options || []).forEach(function (o) {
        const b = el("button", "decide-opt", o);
        b.type = "button";
        b.addEventListener("click", function () {
          confirmAsk("要回答「" + o + "」嗎？", function () { answer(r.id, o); });
        });
        opts.appendChild(b);
      });
      const own = el("button", "decide-opt is-own", "我自己說");
      own.type = "button";
      own.addEventListener("click", function () { openIssue(r.id, true); });   // 用自己的話回答
      opts.appendChild(own);
      card.appendChild(opts);
      askList.appendChild(card);
    });
  }

  function answer(id, text) {
    post("/api/issue/answer", { id: id, answer: text })
      .then(function (r) {
        if (!r.res || !r.res.ok) throw new Error("no");
        flash("記下來了");
        return load(false);
      })
      .catch(function () { flash("沒送出去，再試一次"); });
  }

  /* ---------------------------------------------------------------- 操作卡 */
  // answering = true：從「等我決定」按「我自己說」進來，打的字就是這個問題的回答（送出後問題就算回答過）。
  function openIssue(id, answering) {
    const r = byId(id);
    if (!r) return;
    answering = !!(answering && pendingAsk(r));
    cur = r;
    actTitle.textContent = r.id + "　" + (STATUS_ZH[r.status] || r.status);
    actBody.innerHTML = "";

    actBody.appendChild(el("p", "sheet-title", r.title || ""));
    const meta = el("p", "sheet-meta");
    const bits = [KIND_ZH[r.kind] || r.kind];
    if (r.area) bits.push(r.area);
    if (r.ref) bits.push("需求 " + r.ref);
    bits.push("優先度 " + PRIO_ZH[r.prio || 0]);
    if (r.ver) bits.push(r.ver);
    meta.textContent = bits.join(" · ");
    actBody.appendChild(meta);
    if (r.body) actBody.appendChild(el("p", "sheet-body", r.body));

    if (r.ask && r.ask.q) {
      const box = el("div", "sheet-ask");
      box.appendChild(el("p", "sheet-ask-q", r.ask.q));
      if (r.ask.answer) {
        box.appendChild(el("p", "sheet-ask-a", "你答：" + r.ask.answer));
      } else {
        const opts = el("div", "decide-opts");
        (r.ask.options || []).forEach(function (o) {
          const b = el("button", "decide-opt", o);
          b.type = "button";
          b.addEventListener("click", function () {
            confirmAsk("要回答「" + o + "」嗎？", function () { closeAct(); answer(r.id, o); });
          });
          opts.appendChild(b);
        });
        box.appendChild(opts);
      }
      actBody.appendChild(box);
    }

    if (answering) {
      actBody.appendChild(el("p", "sheet-answering", "用自己的話回答上面的問題；送出後這個問題就算已回答。"));
    }
    const thread = el("div", "sheet-thread");
    (r.thread || []).forEach(function (m) {
      const b = el("div", "bubble " + (m.who === "user" ? "is-me" : "is-claude"));
      b.appendChild(el("p", "bubble-text", m.text || ""));
      b.appendChild(el("p", "bubble-at", (m.who === "user" ? "你" : "我") + " · " + when(m.at)));
      thread.appendChild(b);
    });
    actBody.appendChild(thread);

    const form = el("form", "apple-row sheet-say");
    const input = el("input");
    input.maxLength = 800;
    input.placeholder = answering ? "寫下你的回答" : "回一句、補充需求";
    input.autocomplete = "off";
    input.enterKeyHint = "send";
    input.addEventListener("focus", keepInputVisible);
    form.appendChild(input);
    const go = el("button", "apple-next");
    go.type = "submit";
    go.setAttribute("aria-label", "送出");
    go.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="18"/><path d="M15.2 11.5L22.5 18l-7.3 6.5"/></svg>';
    form.appendChild(go);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      const text = (input.value || "").trim();
      if (!text) return;
      input.value = "";
      input.blur();
      post(answering ? "/api/issue/answer" : "/api/issue/say", answering ? { id: r.id, answer: text } : { id: r.id, text: text })
        .then(function (res) {
          if (!res.res || !res.res.ok) throw new Error("no");
          if (answering) { closeAct(); flash("記下來了，這個問題算已回答"); return load(false); }
          return load(false).then(function () { openIssue(r.id); });
        })
        .catch(function () { flash("沒送出去，再試一次"); input.value = text; });
    });
    actBody.appendChild(form);

    const acts = el("div", "sheet-acts");
    const moves = r.status === "review"
      ? [{ s: "done", zh: "驗收通過" }, { s: "todo", zh: "還不行，退回待辦" }]
      : [{ s: "doing", zh: "請你現在做" }, { s: "todo", zh: "放回待辦" },
         { s: "hold", zh: "先擱置" }, { s: "done", zh: "結案" }];
    moves.filter(function (m) { return m.s !== r.status; }).forEach(function (m) {
      const b = el("button", "sheet-act", m.zh);
      b.type = "button";
      b.addEventListener("click", function () {
        confirmAsk("要把這條改成「" + (STATUS_ZH[m.s] || m.s) + "」嗎？", function () {
          closeAct();
          post("/api/issue/set", { id: r.id, status: m.s })
            .then(function (res) {
              if (!res.res || !res.res.ok) throw new Error("no");
              flash("改成「" + STATUS_ZH[m.s] + "」了");
              return load(false);
            })
            .catch(function () { flash("沒改成功，再試一次"); });
        });
      });
      acts.appendChild(b);
    });
    actBody.appendChild(acts);

    actMask.hidden = false;
  }

  // 手機鍵盤要幾百毫秒才升完。共用的 gate.js 只在點下去那一刻檢查一次「輸入框有沒有被擋住」，
  // 那時鍵盤還沒升起，所以判成沒擋住、不捲，結果輸入框藏在鍵盤後面（2026-12-05 使用者在 iPhone 上抓到）。
  // 這裡補：操作卡裡的輸入框取得焦點、以及鍵盤升起造成可視區變化時，都把操作卡捲到底，輸入框就停在鍵盤上方。
  function scrollSheetToEnd() { actBody.scrollTop = actBody.scrollHeight; }
  function inSheetInput() {
    const a = document.activeElement;
    return !!(a && a.tagName === "INPUT" && actBody.contains(a));
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", function () { if (inSheetInput()) scrollSheetToEnd(); });
  }
  function keepInputVisible() {
    scrollSheetToEnd();
    [80, 200, 350, 550, 800].forEach(function (ms) {
      setTimeout(function () { if (inSheetInput()) scrollSheetToEnd(); }, ms);
    });
  }

  function closeAct() {
    actMask.hidden = true;
    cur = null;
  }
  actClose.addEventListener("click", closeAct);
  actMask.addEventListener("click", function (ev) { if (ev.target === actMask) closeAct(); });

  /* ---------------------------------------------------------------- 確認視窗 */
  function confirmAsk(text, go) {
    askText.textContent = text;
    askGo = go;
    askMask.hidden = false;
  }
  askNo.addEventListener("click", function () { askMask.hidden = true; askGo = null; });
  askOk.addEventListener("click", function () {
    const go = askGo;
    askMask.hidden = true;
    askGo = null;
    if (go) go();
  });
  askMask.addEventListener("click", function (ev) {
    if (ev.target === askMask) { askMask.hidden = true; askGo = null; }
  });

  // 回到前景就重抓一次（我在電腦這邊改了狀態，手機不用自己下拉）
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && ISSUES.length) load(false);
  });

  boot();
})();
