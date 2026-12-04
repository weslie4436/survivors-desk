/* 倖存者們的入口標誌（本專案自己的，不是玫瑰／李薩如／月標／地鐵 Y／聊標／金標）。
   畫法：深色圓盤＋感染條弧線＋三瓣生化刃。幾何固定，顏色走 :root 的專案色。 */
(function () {
  const hosts = [document.getElementById("sv-mark"), document.getElementById("desk-mark")]
    .filter(function (n) { return !!n; });
  if (!hosts.length) return;
  const blade = (deg) =>
    '<g transform="rotate(' + deg + ' 60 60)">' +
    '<path d="M60 26c7 0 12.6 4 15.2 9.6-4.5 2.3-9.6 3.6-15.2 3.6s-10.7-1.3-15.2-3.6C47.4 30 53 26 60 26z" fill="currentColor"/>' +
    '<circle cx="60" cy="47" r="6.4" fill="none" stroke="currentColor" stroke-width="3.4"/>' +
    "</g>";
  const svg =
    '<svg viewBox="0 0 120 120" role="img" aria-label="倖存者們">' +
    '<circle cx="60" cy="60" r="56" fill="#15181d"/>' +
    '<circle cx="60" cy="60" r="47" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="6"/>' +
    '<circle cx="60" cy="60" r="47" fill="none" stroke="var(--rose, #c13584)" stroke-width="6" ' +
    'stroke-linecap="round" stroke-dasharray="186 295" transform="rotate(-90 60 60)"/>' +
    '<g color="#f2f4f8">' + blade(0) + blade(120) + blade(240) + "</g>" +
    '<circle cx="60" cy="60" r="7.5" fill="#15181d" stroke="#f2f4f8" stroke-width="3.4"/>' +
    "</svg>";
  hosts.forEach(function (n) { n.innerHTML = svg; });
})();
