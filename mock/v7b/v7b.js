/* 倖存者們 v7 介面樣稿 B — 樣稿用腳本（沒有任何遊戲邏輯）
   1) 把每個舞台縮到容器裡，並把 font-size 設成「舞台寬度的 1%」，
      舞台裡的所有尺寸都用 em，所以整張畫面等比縮放。
   2) 上方分頁列、放大檢視、訓練格資料、長按撤離的試按。 */
(function () {
  'use strict';

  /* ---------- 1. 舞台等比縮放 ---------- */
  function fitOne(wrap) {
    var stage = wrap.querySelector('.stage');
    if (!stage) return;
    var aw = wrap.clientWidth;
    var ah = wrap.clientHeight;
    if (!aw) return;
    var w = ah > 0 ? Math.min(aw, ah * 16 / 9) : aw;
    w = Math.max(240, Math.floor(w));
    stage.style.width = w + 'px';
    stage.style.fontSize = (w / 100) + 'px';
  }
  function fitAll() {
    var list = document.querySelectorAll('.stagewrap');
    for (var i = 0; i < list.length; i++) fitOne(list[i]);
  }
  window.addEventListener('resize', fitAll);
  window.addEventListener('orientationchange', function () { setTimeout(fitAll, 250); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitAll);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function (ents) {
      for (var i = 0; i < ents.length; i++) fitOne(ents[i].target);
    });
    document.querySelectorAll('.stagewrap').forEach(function (w) { ro.observe(w); });
  }

  /* ---------- 2. 分頁列 ---------- */
  var screens = [].slice.call(document.querySelectorAll('.screen'));
  var chips = document.getElementById('chips');
  screens.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b>' + ('0' + (i + 1)).slice(-2) + '</b>' + (s.dataset.title || '');
    b.addEventListener('click', function () {
      s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    chips.appendChild(b);
  });
  if ('IntersectionObserver' in window) {
    var btns = [].slice.call(chips.querySelectorAll('button'));
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = screens.indexOf(e.target);
        btns.forEach(function (b, j) { b.classList.toggle('on', j === i); });
        var b = btns[i];
        if (b) {
          var l = b.offsetLeft - chips.clientWidth / 2 + b.clientWidth / 2;
          chips.scrollTo({ left: l, behavior: 'smooth' });
        }
      });
    }, { threshold: 0.5 });
    screens.forEach(function (s) { io.observe(s); });
  }

  /* ---------- 3. 放大檢視 ---------- */
  document.querySelectorAll('.zoombtn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sc = btn.closest('.screen');
      var on = sc.classList.toggle('zoom');
      btn.textContent = on ? '關閉' : '放大';
      document.body.style.overflow = on ? 'hidden' : '';
      setTimeout(fitAll, 30);
    });
  });

  /* ---------- 4. 訓練格（局外強化一頁） ---------- */
  var TRAIN = [
    ['體能', 'i-vest', 3, 8, 600, 'own'], ['移動', 'i-boot', 2, 8, 400, 'own'],
    ['火力', 'i-pistol', 4, 8, 800, 'own'], ['爆擊', 'i-scope', 1, 8, 300, 'own'],
    ['裝甲', 'i-vest', 0, 8, 300, 'buy'], ['吸取範圍', 'i-crosshair', 0, 8, 250, 'buy'],
    ['經驗獲得', 'i-exp', 2, 8, 500, 'own'], ['金錢獲得', 'i-coin', 1, 8, 450, 'own'],
    ['體力回復', 'i-herb', 0, 8, 350, 'buy'], ['手榴彈', 'i-grenade', 0, 8, 400, 'buy'],
    ['閃光彈', 'i-flash', 0, 8, 400, 'buy'], ['近身', 'i-knife', 1, 8, 350, 'own'],
    ['體術', 'i-fist', 0, 8, 350, 'buy'], ['感染抗性', 'i-virus', 0, 8, 700, 'buy'],
    ['疫苗效果', 'i-vaccine', 0, 8, 500, 'buy'], ['FEVER 時間', 'i-radio', 0, 8, 900, 'buy'],
    ['FEVER 機率', 'i-music', 0, 8, 900, 'buy'], ['選卡張數', 'i-case', 0, 4, 2000, 'buy'],
    ['手槍', 'i-pistol', 0, 5, 500, 'lock'], ['衝鋒槍', 'i-smg', 0, 5, 500, 'lock'],
    ['霰彈槍', 'i-shotgun', 0, 5, 500, 'lock'], ['步槍', 'i-rifle', 0, 5, 500, 'lock'],
    ['麥格農', 'i-magnum', 0, 5, 800, 'lock'], ['刀械', 'i-knife', 0, 5, 500, 'lock'],
    ['起始體力', 'i-herb', 0, 4, 1200, 'lock'], ['起始裝甲', 'i-vest', 0, 4, 1200, 'lock'],
    ['復活', 'i-up', 0, 2, 5000, 'lock'], ['掉落機率', 'i-case', 0, 6, 1500, 'lock'],
    ['首領掉落', 'i-skull', 0, 4, 2500, 'lock'], ['陣營上限', 'i-badge', 0, 1, 9999, 'lock']
  ];
  var grid = document.getElementById('tgrid');
  if (grid) {
    TRAIN.forEach(function (t, i) {
      var name = t[0], icon = t[1], lv = t[2], max = t[3], cost = t[4], st = t[5];
      var cell = document.createElement('div');
      cell.className = 'tcell ' + (st === 'own' ? 'owned' : st === 'lock' ? 'locked' : '');
      if (i === 0) cell.className += ' sel';
      var pips = '';
      var shown = Math.min(max, 8);
      for (var k = 0; k < shown; k++) pips += '<i class="' + (k < lv ? 'on' : '') + '"></i>';
      cell.innerHTML =
        '<svg class="gi"><use href="#' + icon + '"/></svg>' +
        '<span class="tn">' + name + '</span>' +
        '<span class="tp">' + pips + '</span>' +
        (st === 'lock'
          ? '<span class="tc"><svg class="gi" style="width:1.1em;height:1.1em"><use href="#i-lock"/></svg></span>'
          : '<span class="tc">' + cost + '</span>');
      grid.appendChild(cell);
    });
  }

  /* ---------- 5. 長按撤離試按（1.5 秒） ---------- */
  var hold = document.getElementById('holdDemo');
  if (hold) {
    var ring = hold.querySelector('.holdring .fg');
    var LEN = 264, DUR = 1500;   /* 長按 1.5 秒 */
    /* 用 CSS transition 跑進度，不用 requestAnimationFrame：
       頁面退到背景時 rAF 會被節流，進度圈會卡住。 */
    function start(e) {
      if (e) e.preventDefault();
      hold.classList.remove('done');
      hold.classList.add('run');
      ring.style.transition = 'stroke-dashoffset ' + DUR + 'ms linear';
      ring.style.strokeDashoffset = '0';
    }
    function stop() {
      if (!hold.classList.contains('run')) return;
      hold.classList.remove('run');
      /* 放開就立刻歸零，不做收尾動畫：規範要的是「放開即取消」 */
      ring.style.transition = 'none';
      ring.style.strokeDashoffset = String(LEN);
    }
    ring.addEventListener('transitionend', function () {
      if (!hold.classList.contains('run')) return;
      hold.classList.remove('run');
      hold.classList.add('done');
      setTimeout(function () {
        ring.style.transition = 'none';
        ring.style.strokeDashoffset = String(LEN);
        hold.classList.remove('done');
      }, 700);
    });
    hold.addEventListener('pointerdown', start);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  fitAll();
  setTimeout(fitAll, 60);
  window.addEventListener('load', fitAll);
})();
