// 倖存者們 v7 介面樣稿：十個畫面，全部用 1600x900 的舞台畫，再依寬度縮放。
(function(){
'use strict';

// ---------- 白色線條圖示（示意，正式版換成 G4/G5 圖示字型） ----------
const P = {
  hg:'<path d="M6 14h24l2 4H20l-2 10h-6l2-10H6z" fill="#fff"/>',
  smg:'<path d="M4 13h28v5H22v4h-4v8h-5v-8H8v-4H4z" fill="#fff"/><rect x="24" y="8" width="3" height="5" fill="#fff"/>',
  rf:'<path d="M2 15h32v4H24l-3 3h-5l-1 8h-5l1-8H8l-2-3H2z" fill="#fff"/>',
  sg:'<path d="M2 14h34v3H14l-4 4v9H5v-9l-3-3z" fill="#fff"/>',
  mg:'<path d="M6 12h22v6h-6l-2 3h-4l-3 10H8l2-10H6z" fill="#fff"/><circle cx="20" cy="15" r="3" fill="#0b1316"/>',
  knife:'<path d="M4 30L26 8l6 2-20 22zM8 32l-4 2 2-4z" fill="#fff"/>',
  gren:'<circle cx="18" cy="22" r="10" fill="#fff"/><rect x="15" y="6" width="7" height="6" fill="#fff"/><path d="M22 8l8-3" stroke="#fff" stroke-width="2"/>',
  flash:'<rect x="11" y="10" width="14" height="22" rx="3" fill="#fff"/><path d="M14 4h8v6h-8z" fill="#fff"/><path d="M30 8l4-3M31 16h5M30 24l4 3" stroke="#fff" stroke-width="2"/>',
  herb:'<path d="M18 34V18M18 20c-8-2-11-8-10-14 7 1 11 6 10 14zM18 22c6-2 10-7 10-13-7 1-10 6-10 13z" fill="#fff" stroke="#fff" stroke-width="2"/>',
  vac:'<path d="M8 28l14-14 4 4-14 14H8zM22 10l4-4 4 4-4 4M27 5l4 4" stroke="#fff" stroke-width="3" fill="none"/>',
  vest:'<path d="M10 4l4 4h8l4-4 6 6-3 6v18H7V16l-3-6z" fill="#fff"/>',
  money:'<rect x="4" y="10" width="28" height="16" fill="#fff"/><circle cx="18" cy="18" r="4" fill="#0b1316"/>',
  xp:'<path d="M18 3l12 7v16l-12 7-12-7V10z" fill="#fff"/>',
  fever:'<path d="M20 2L6 20h10l-4 14 16-20H18z" fill="#fff"/>',
  case:'<rect x="3" y="11" width="30" height="20" fill="#fff"/><rect x="12" y="6" width="12" height="5" fill="none" stroke="#fff" stroke-width="2"/><rect x="15" y="18" width="6" height="5" fill="#0b1316"/>',
  skull:'<path d="M18 4c-8 0-12 5-12 12 0 4 2 6 4 7v5h16v-5c2-1 4-3 4-7 0-7-4-12-12-12z" fill="#fff"/><circle cx="13" cy="16" r="3" fill="#0b1316"/><circle cx="23" cy="16" r="3" fill="#0b1316"/>',
  boot:'<path d="M10 4h10v18l12 4v6H6v-6l4-2z" fill="#fff"/>',
  heart:'<path d="M18 32L5 18a7 7 0 0 1 13-8 7 7 0 0 1 13 8z" fill="#fff"/>',
  magnet:'<path d="M8 6v12a10 10 0 0 0 20 0V6h-6v12a4 4 0 0 1-8 0V6z" fill="#fff"/>',
  dice:'<rect x="6" y="6" width="24" height="24" rx="3" fill="#fff"/><circle cx="13" cy="13" r="2.5" fill="#0b1316"/><circle cx="23" cy="23" r="2.5" fill="#0b1316"/><circle cx="18" cy="18" r="2.5" fill="#0b1316"/>',
  shield:'<path d="M18 3l13 5v9c0 8-6 13-13 16C11 30 5 25 5 17V8z" fill="#fff"/>',
  clock:'<circle cx="18" cy="18" r="13" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 10v9l6 4" stroke="#fff" stroke-width="3" fill="none"/>',
  revive:'<path d="M18 6a12 12 0 1 0 12 12h-4a8 8 0 1 1-8-8v5l7-7-7-7z" fill="#fff"/>',
};
const ic = (k, sz) => `<svg viewBox="0 0 36 36"${sz?` width="${sz}" height="${sz}"`:''}>${P[k]||''}</svg>`;

const FAC = {
  USS:  {c:'var(--uss)',  w:'衝鋒槍・步槍',  t:'感染'},
  BSAA: {c:'var(--bsaa)', w:'麥格農・霰彈槍', t:'攻擊・手榴彈'},
  TerraSave:{c:'var(--terra)', w:'步槍・麥格農', t:'保命・閃光彈'},
  'R.P.D.':{c:'var(--rpd)', w:'手槍・霰彈槍', t:'FEVER'},
  FBI:  {c:'var(--fbi)',  w:'手槍・刀',      t:'輔助'},
};
const Q = {blue:'#4f8fe0', red:'#e0484f', gold:'#e8c547', white:'#d9eef0'};
const pips = (n, on, nx) => Array.from({length:n},(_,i)=>`<i class="${i<on?'on':(i===on&&nx?'nx':'')}"></i>`).join('');

const DROPS = [
  {k:'xp',   n:'經驗',   c:'#5fd4e0', d:'升級用。走近自動吸過來'},
  {k:'herb', n:'體力',   c:'#7fd08a', d:'回復體力'},
  {k:'fever',n:'FEVER',  c:'#e8c547', d:'撿到立刻發動 FEVER'},
  {k:'vac',  n:'疫苗',   c:'#c58be6', d:'感染下降'},
  {k:'vest', n:'防彈衣', c:'#7fb8e8', d:'直接加上護甲'},
  {k:'gren', n:'手榴彈', c:'#e08a4f', d:'自動丟向最近的敵人'},
  {k:'flash',n:'閃光彈', c:'#f0f0f0', d:'自動丟出，周圍敵人暈眩'},
  {k:'money',n:'比塞塔', c:'#e8c547', d:'局外強化用的錢'},
  {k:'case', n:'高級武器箱', c:'#e0484f', d:'只有首領掉。進化或換槍'},
];
const drop = (d, x, y, extra='') => `<div class="drop ${extra}" style="left:${x}px;top:${y}px;color:${d.c}"><div class="beam"></div><div class="ring"></div><div class="ico">${ic(d.k)}</div></div>`;

function scene(){
  return `<div class="scene"></div>
  <div class="house" style="left:60px;top:250px;width:300px;height:210px"></div>
  <div class="house" style="left:1180px;top:230px;width:360px;height:230px"></div>
  <div class="house" style="left:880px;top:300px;width:160px;height:120px;opacity:.8"></div>`;
}
const enemies = [[820,330,'far'],[930,345,'far'],[1060,320,'far'],[1290,350,'mid'],[1120,400,'mid'],[960,430,'mid'],[1360,470,''],[300,420,'mid'],[200,470,'']];
const enemyHTML = () => enemies.map(([x,y,s])=>`<div class="en ${s}" style="left:${x}px;top:${y}px"></div>`).join('');

// ---------- HUD ----------
const SLOTS = [
  {k:'smg',f:'USS',lv:4,q:'red'},{k:'knife',f:'FBI',lv:2,q:'white'},{k:'gren',f:'BSAA',lv:1,q:'blue'},
  {k:'boot',f:'FBI',lv:3,q:'white'},{k:null},{k:null},
];
function hud(mode){
  const fever = mode==='fever', aim = mode==='aim'||fever, boss = mode==='boss', ext = mode==='ext';
  const infW = boss?52:ext?18:(mode==='danger'?86:64);
  let h = scene() + enemyHTML();
  // 掉落物
  h += drop(DROPS[0],760,700) + drop(DROPS[0],820,730) + drop(DROPS[0],900,690,'suck" style="--dx:-260px;--dy:-60px') ;
  h += drop(DROPS[0],700,770) + drop(DROPS[2],1010,640) + drop(DROPS[3],380,690) + drop(DROPS[1],1230,700);
  // 射程圈與鎖定
  if (aim){
    h += `<div class="range" style="left:300px;top:560px;width:640px;height:640px;margin-top:-140px"></div>`;
    h += `<div class="lock" style="left:948px;top:420px"></div><div class="tracer" style="left:680px;top:520px;width:300px;transform:rotate(-12deg)"></div>`;
    h += `<div class="dmg" style="left:950px;top:360px">31</div><div class="dmg c" style="left:1010px;top:330px;animation-delay:.4s">78</div>`;
  } else {
    h += `<div class="dmg" style="left:690px;top:470px">12</div>`;
  }
  h += `<div class="player"></div>`;
  h += `<div class="headbar"><div class="lv"><span>體力</span><span>${mode==='danger'?'38':'84'}/120</span></div><div class="hp"><i style="width:${mode==='danger'?32:70}%"></i><b style="width:14%"></b></div></div>`;
  // 上方
  h += `<div class="xp"><i style="width:${ext?100:63}%"></i><span class="lvl">LV ${ext?24:12}</span><span class="num">630 / 1000</span></div>`;
  h += `<div class="clock">${boss?'09:02':ext?'15:41':'07:42'}</div>`;
  if (!boss) h += `<div class="inf ${mode==='danger'?'hot':''}"><div class="lab"><span>感染</span><span class="mono">${infW}%  ▲</span></div><div class="bar"><i style="width:${infW}%"></i><s style="left:80%"></s></div></div>`;
  else h += `<div class="bossbar"><div class="nm"><span>強力宿主　牛頭大錘</span><span class="mono">72%</span></div><div class="b"><i></i><s style="left:25%"></s><s style="left:50%"></s><s style="left:75%"></s></div></div>
    <div class="inf" style="top:200px"><div class="lab"><span>感染（首領存活中，小怪停止出現）</span><span class="mono">${infW}%</span></div><div class="bar"><i style="width:${infW}%"></i></div></div>`;
  h += `<div class="nextboss">${boss?'':ext?'全部首領已擊倒':'下一隻首領'}<b>${boss||ext?'':'00:48'}</b></div>`;
  h += `<div class="counters"><span>${ic('skull',24)} 412</span><span>${ic('money',24)} 1,860</span></div>`;
  h += `<div class="slots">${SLOTS.map((s,i)=> s.k
      ? `<div class="slot ${i===3&&mode==='new'?'new':''}"><div class="fc" style="background:${FAC[s.f].c}"></div>${ic(s.k)}<div class="pips">${pips(5,s.lv)}</div></div>`
      : `<div class="slot empty"></div>`).join('')}</div>`;
  if (fever) h += `<div class="fever-edge"></div><div class="fever-tag"><div class="t">FEVER</div><div class="bar"><i></i></div></div>`;
  if (ext) h += `<div class="ext"><div class="box br"><div class="ring" id="extring"><span>A</span></div><div style="text-align:left"><div style="font-size:24px">長按撤離</div><div style="font-size:15px;color:var(--dim)">不撤離就繼續打，直到倒下</div></div></div></div>`;
  return h;
}

// ---------- 首領登場 ----------
function bossWarn(){
  return scene() + enemyHTML() + `<div class="player"></div>
  <div class="xp"><i style="width:40%"></i><span class="lvl">LV 9</span></div><div class="clock">02:55</div>
  <div class="warn" id="warn"><div class="band"></div><div class="txt"><div class="t1">警告</div><div class="t2">強力宿主接近・小怪停止出現</div><div class="cd" id="cd">5</div></div></div>`;
}

// ---------- 升級：選陣營 ----------
function pickFaction(){
  const list = [['R.P.D.','已有 2 張・Lv 5',''],['USS','已有 1 張・Lv 4',''],['BSAA','新陣營（2/3）','新']];
  return scene() + `<div class="dimmer"></div><div class="halftone"></div>
  <div class="title" style="top:70px">升級 LV 13<small>先選陣營，再選這個陣營的技能</small></div>
  ${list.map(([f,pg,tag],i)=>`<div class="fcard ${i===0?'sel':''}" style="--c:${FAC[f].c};left:${270+i*370}px">
    ${tag?`<div class="tag">${tag}</div>`:''}
    <div class="emb">${f}</div><div class="nm">${f}</div>
    <div class="th">${FAC[f].w}</div><div class="th" style="color:#fff">${FAC[f].t}</div>
    <div class="pg"><span>${pg}</span></div></div>`).join('')}
  <div class="hint"><span><b class="btnp">A</b>選擇</span><span><b class="btnp">Y</b>重抽　剩 2 次</span></div>`;
}

// ---------- 升級：選技能 ----------
const CARDS = [
  {nm:'R.P.D. 警徽', k:'hg', f:'R.P.D.', q:'white', lv:2, ds:'手槍爆擊率提高', st:[['爆擊率','8% >> 12%']]},
  {nm:'雙持手槍', k:'hg', f:'R.P.D.', q:'red', lv:0, nw:1, ds:'手槍多一把，各打各的', st:[['手槍數','1 >> 2'],['射速','×1.0']]},
  {nm:'鎮暴霰彈', k:'sg', f:'R.P.D.', q:'blue', lv:3, ds:'FEVER 中霰彈範圍變大', st:[['範圍','3.0 m >> 3.6 m'],['FEVER 延長','+0.2 秒/中']]},
];
function pickCard(anim){
  return scene() + `<div class="dimmer"></div><div class="halftone"></div>
  <div class="title" style="top:70px;color:#fff">R.P.D.<small>選一個技能</small></div>
  <div style="position:absolute;left:0;right:0;top:150px;height:4px;background:var(--rpd)"></div>
  <div class="side">
    <div class="grp" style="padding-left:0">本局陣營　2 / 3</div>
    <div class="row" style="--c:var(--rpd)"><b>R.P.D.</b><span>Lv 5</span></div>
    <div class="row" style="--c:var(--uss)"><b>USS</b><span>Lv 4</span></div>
    <div class="row empty" style="--c:#555">空位</div>
  </div>
  ${CARDS.map((c,i)=>`<div class="kcard ${i===1?'sel':''}" style="--c:${FAC[c.f].c};--q:${Q[c.q]};left:${330+i*360}px">
    <div class="band"></div><div class="sw"></div>${c.nw?'<div class="new">新獲得</div>':''}
    <div class="ic">${ic(c.k)}</div><div class="nm">${c.nm}</div>
    <div class="pp">${pips(5,c.lv,anim!==false)}</div>
    <div class="ds">${c.ds}</div>
    <div class="st">${c.st.map(([a,b])=>`<div><span>${a}</span><em>${b}</em></div>`).join('')}</div></div>`).join('')}
  <div class="hint"><span><b class="btnp">A</b>選擇</span><span><b class="btnp">B</b>回上一步</span><span><b class="btnp">Y</b>重抽　剩 2 次</span></div>`;
}

// ---------- 高級武器箱 ----------
function weaponCase(){
  const gun = (x, gr, nm, k, st, sel, tag) => `<div class="wcard br ${sel?'':''}" style="left:${x}px;${sel?'outline:2px solid #fff;':''}">
    ${tag?`<div class="new" style="position:absolute;left:-1px;top:-14px;background:var(--hi);color:#111;font-weight:800;padding:3px 12px;font-size:16px">${tag}</div>`:''}
    <div class="gr">${gr}</div><div class="nm">${nm}</div><svg viewBox="0 0 36 36">${P[k]}</svg>
    <div class="st">${st.map(([a,b])=>`<div><span style="color:var(--dim)">${a}</span><span>${b}</span></div>`).join('')}</div></div>`;
  return scene() + `<div class="dimmer"></div><div class="halftone"></div>
  <div class="title" style="top:60px">高級武器箱<small>手槍已練滿，可以進化</small></div>
  <div class="case">
  ${gun(0,'目前　Lv MAX','SG-09 R','hg',[['傷害','46'],['射速','3.2 / 秒'],['自動開火距離','14 m']])}
  <div class="arrow">▶</div>
  ${gun(600,'進化','制裁者','mg',[['傷害','46 >> 120'],['射速','3.2 >> 1.4 / 秒'],['自動開火距離','14 >> 10 m']],true,'進化')}
  </div>
  <div class="hint"><span><b class="btnp">A</b>進化</span><span><b class="btnp">X</b>改成換一把槍</span></div>`;
}

// ---------- 暫停 ----------
function pause(){
  const row = (k,nm,lv,sel)=>`<div class="lrow ${sel?'sel':''}">${ic(k)}<span>${nm}</span><div class="pp">${pips(5,lv)}</div></div>`;
  return scene() + `<div class="dimmer" style="background:rgba(4,14,17,.85)"></div><div class="halftone"></div>
  <div class="ihead">iDROID ／ 暫停<b>本局技能</b></div>
  <div class="ipanel" style="left:60px;top:130px;width:620px;height:680px;overflow:hidden">
    <div class="grp" style="--c:var(--rpd)"><i></i>R.P.D.　手槍・霰彈槍｜FEVER</div>
    ${row('hg','R.P.D. 警徽',3,true)}${row('sg','鎮暴霰彈',2)}
    <div class="grp" style="--c:var(--uss)"><i></i>USS　衝鋒槍・步槍｜感染</div>
    ${row('smg','戰術衝鋒槍',4)}${row('vac','抗體血清',1)}
    <div class="grp" style="--c:var(--fbi)"><i></i>FBI　手槍・刀｜輔助</div>
    ${row('knife','指虎刀',2)}${row('boot','戰鬥靴',3)}
  </div>
  <div class="ipanel" style="left:710px;top:130px;width:830px;height:300px;padding:20px 26px">
    <div style="font-size:26px;font-weight:700">R.P.D. 警徽　<span class="mono" style="color:var(--dim);font-size:18px">Lv 3 / 5</span></div>
    <div style="margin-top:10px;font-size:19px">手槍爆擊率提高。</div>
    <div class="mono" style="margin-top:18px;font-size:17px;color:var(--dim);line-height:1.9">Lv1 4%　Lv2 8%　<span style="color:#fff">Lv3 12%</span>　Lv4 16%　Lv5 20%</div>
    <div style="margin-top:14px;font-size:16px;color:var(--hi)">滿級追加：爆擊時 FEVER 延長 0.3 秒</div>
  </div>
  <div class="ipanel" style="left:710px;top:450px;width:830px;height:360px;padding:16px 26px">
    <div class="grp" style="padding-left:0">能力（青＝基礎，黃＝本局加成）</div>
    ${[['傷害',50,22,'×1.72'],['攻速',50,15,'×1.30'],['跑速',50,8,'×1.16'],['拾取範圍',40,30,'4.2 m'],['護甲',30,10,'14'],['感染抗性',30,0,'0%']].map(([a,b,c,d])=>`<div class="stbar"><span>${a}</span><div class="b"><i style="width:${b}%"></i><s style="left:${b}%;width:${c}%"></s></div><em>${d}</em></div>`).join('')}
  </div>
  <div class="hint" style="bottom:24px"><span><b class="btnp">B</b>回到遊戲</span><span><b class="btnp">≡</b>放棄這一局（長按）</span></div>`;
}

// ---------- 結算 ----------
function result(){
  const rows = [['smg','戰術衝鋒槍','182,400','196','214'],['hg','SG-09 R','96,120','103','88'],['knife','近身小刀','41,800','45','71'],['gren','手榴彈','28,300','30','39']];
  const max = 182400;
  return scene() + `<div class="dimmer" style="background:rgba(4,14,17,.88)"></div><div class="halftone"></div>
  <div class="ihead">任務結果<b>撤離成功・村莊・疫情 III</b></div>
  <div class="grade">S</div>
  <div class="ipanel" style="left:60px;top:150px;width:420px;height:300px;padding:16px 22px;font-size:20px;line-height:2.1">
    <div style="display:flex;justify-content:space-between"><span style="color:var(--dim)">存活時間</span><span class="mono">15:41</span></div>
    <div style="display:flex;justify-content:space-between"><span style="color:var(--dim)">擊殺</span><span class="mono">412</span></div>
    <div style="display:flex;justify-content:space-between"><span style="color:var(--dim)">最高感染</span><span class="mono">86%</span></div>
    <div style="display:flex;justify-content:space-between"><span style="color:var(--dim)">等級</span><span class="mono">24</span></div>
    <div style="display:flex;justify-content:space-between"><span style="color:var(--dim)">比塞塔</span><span class="mono" style="color:var(--hi)">+1,860</span></div>
  </div>
  <div class="ipanel" style="left:510px;top:260px;width:1030px;height:420px;padding:10px 16px">
    <table class="res"><tr><th>武器・技能</th><th>傷害</th><th>每秒傷害</th><th>擊殺</th></tr>
    ${rows.map(([k,n,d,dps,kl])=>`<tr><td><span style="display:inline-flex;align-items:center;gap:10px">${ic(k,30)}${n}</span></td><td>${d}<span class="bar" style="width:${Math.round(parseInt(d.replace(/,/g,''))/max*140)}px"></span></td><td>${dps}</td><td>${kl}</td></tr>`).join('')}
    </table></div>
  <div class="hint" style="bottom:60px"><span><b class="btnp">A</b>再來一局</span><span><b class="btnp">B</b>回選單</span></div>`;
}

// ---------- 局外：強化 ----------
const UP = [['heart','體力',3,5,'400'],['shield','護甲',1,5,'250'],['smg','傷害',4,5,'1,200'],['clock','攻速',2,5,'600'],['boot','跑速',5,5,'MAX'],
            ['magnet','拾取範圍',2,3,'300'],['xp','經驗',1,5,'500'],['money','比塞塔',0,5,'800'],['dice','重抽',1,3,'1,000'],['vac','感染抗性',0,5,'700'],
            ['fever','FEVER 時間',0,3,'900'],['revive','復活',0,1,'鎖定']];
function meta(){
  return `<div class="scene" style="filter:brightness(.4)"></div><div class="dimmer" style="background:rgba(4,14,17,.7)"></div><div class="halftone"></div>
  <div class="steps"><div class="on">強化</div><div>倖存者</div><div>地點</div><div>疫情</div><div>出擊</div></div>
  <div class="ugrid">${UP.map(([k,n,lv,mx,c],i)=>`<div class="ucell ${i===2?'sel':''} ${c==='鎖定'?'locked':''} ${c==='MAX'?'max':''}">${ic(k)}<div class="n">${n}</div><div class="pp">${pips(mx,lv)}</div><div class="c">${c==='MAX'||c==='鎖定'?c:c+' 比塞塔'}</div></div>`).join('')}</div>
  <div class="ipanel" style="left:1030px;top:130px;width:510px;height:560px;padding:22px 26px">
    <div style="font-size:28px;font-weight:700">傷害　<span class="mono" style="font-size:18px;color:var(--dim)">Lv 4 / 5</span></div>
    <div style="font-size:19px;margin-top:10px">所有攻擊的傷害提高。</div>
    <div class="mono" style="font-size:22px;margin-top:24px">+20% <span style="color:var(--hi)">>> +25%</span></div>
    <div style="margin-top:30px;font-size:17px;color:var(--dim);line-height:1.8">升級：1,200 比塞塔<br>可以隨時退還，錢全額拿回。</div>
    <div style="position:absolute;left:26px;right:26px;bottom:24px;border-top:1px solid var(--line2);padding-top:14px;display:flex;justify-content:space-between;font:20px var(--mono)"><span style="color:var(--dim)">持有</span><span style="color:var(--hi)">4,320 比塞塔</span></div>
  </div>
  <div class="hint" style="bottom:40px"><span><b class="btnp">A</b>升級</span><span><b class="btnp">X</b>全部退還（長按）</span><span><b class="btnp sq">R</b>下一步</span></div>`;
}

// ---------- 局外：選倖存者 ----------
function chars(){
  const L = [['漢克','USS','衝鋒槍',1],['克萊兒','TerraSave','步槍',0],['艾達','FBI','手槍',0],['路易斯','R.P.D.','手槍',0],['？？？','BSAA','麥格農',0,1]];
  return `<div class="scene" style="filter:brightness(.4)"></div><div class="dimmer" style="background:rgba(4,14,17,.7)"></div><div class="halftone"></div>
  <div class="steps"><div class="done">強化</div><div class="on">倖存者</div><div>地點</div><div>疫情</div><div>出擊</div></div>
  <div class="chars">${L.map(([n,f,w,s,lk])=>`<div class="ch ${s?'sel':''} ${lk?'locked':''}" style="--c:${FAC[f].c}"><div class="sil"></div><div class="nm">${n}</div><div class="fc">起始陣營　${f}</div><div class="wp">${lk?'擊倒村莊大首領解鎖':'起始武器　'+w}</div></div>`).join('')}</div>
  <div class="hint" style="bottom:40px"><span><b class="btnp">A</b>選擇</span><span><b class="btnp">Y</b>服裝</span><span><b class="btnp">B</b>上一步</span></div>`;
}

// ---------- 掉落物一覽 ----------
function drops(){
  return '<div class="scene"></div>' + `<div class="dimmer" style="background:rgba(4,14,17,.6)"></div>
  <div class="title" style="top:60px">掉落物（全部自動拾取）<small>投影環＋旋轉圖示；顏色＝種類。正式版想換成原生小物品模型套半透明</small></div>
  <div class="legend">${DROPS.map(d=>`<div class="it">${drop(d,0,0)}<div class="nm" style="color:${d.c}">${d.n}</div><div class="ds">${d.d}</div></div>`).join('')}
  <div class="it">${drop(DROPS[0],0,0,'suck" style="--dx:0px;--dy:-80px')}<div class="nm">拾取</div><div class="ds">進入拾取範圍就飛向玩家</div></div></div>`;
}

// ---------- 畫面表 ----------
const SCREENS = [
  {id:'hud', name:'戰鬥畫面', modes:[['normal','平常'],['aim','按住瞄準'],['fever','FEVER 中'],['danger','感染危險'],['new','拿到新技能'],['boss','首領戰'],['ext','撤離']],
   draw:m=>hud(m||'normal'),
   note:`<h3>版面</h3><ul>
   <li><b>最上方整條＝經驗條</b>，左邊寫等級（戰錘的位置）。</li>
   <li><b>正中間＝時間＋感染條</b>。感染滿就輸，所以放在眼睛最常看的地方；80% 有一條刻度，超過會脈動。</li>
   <li><b>左上六格＝本局技能</b>：圖示、下方等級格、右上角陣營色塊（ARC Raiders 那種小色塊，不整格染色）。</li>
   <li><b>右上＝下一隻首領倒數、擊殺、比塞塔</b>。</li>
   <li><b>體力條在玩家頭上</b>，藍色那段是護甲。原生的小刀耐久、武器、彈藥全部拿掉。</li>
   <li>按住瞄準時畫出這把槍的<b>自動開火距離</b>（虛線圈）並鎖定最近的敵人。</li>
   <li>FEVER：沒有平時量表；發動時畫面四周泛黃、中間出現 FEVER 字樣和倒數條，打中敵人會把倒數條補回一點。</li>
   </ul><h3 class="q">要你確認</h3><ul><li>感染條放正中、經驗條放最上，可以嗎？還是反過來？</li><li>六格要一排還是兩排三格（現在是兩排）？</li><li>瞄準時的射程圈要不要顯示？</li></ul>`},
  {id:'warn', name:'首領登場', modes:[['play','▶ 播放']], draw:()=>bossWarn(),
   note:`<h3>動畫</h3><ul><li>紅黑斜紋帶從中線張開（0.35 秒），「警告」閃四下，倒數 5 → 1。</li><li>倒數完：斜紋收掉、首領血條從感染條的位置展開（見「戰鬥畫面 → 首領戰」），同時換打王音樂。</li><li>首領活著期間小怪停止出現，感染條改成小字放在血條下面。</li></ul><h3 class="q">要你確認</h3><ul><li>倒數 5 秒夠嗎？</li><li>紅黑斜紋會不會太像「自己造的警告」？另一個選擇是純文字＋畫面四周變紅。</li></ul>`},
  {id:'fac', name:'升級①陣營', modes:[], draw:()=>pickFaction(),
   note:`<h3>版面</h3><ul><li>參考巨人殺手：兩到三張大卡，整張是陣營色（心智圖上的顏色）。</li><li>卡下方寫「已有幾張・合計等級」；還沒拿過的陣營標「新」並寫目前用了幾個陣營（最多 3）。</li><li>已有 3 個陣營後，只會出現這 3 個。</li></ul><h3 class="q">要你確認</h3><ul><li>陣營卡中間現在放字樣，正式版放徽章圖（要生圖）。可以嗎？</li><li>重抽次數放在這一步還是下一步？</li></ul>`},
  {id:'card', name:'升級②技能', modes:[['anim','等級格閃爍'],['still','靜止']], draw:m=>pickCard(m!=='still'),
   note:`<h3>版面</h3><ul><li>上方一條陣營色＋陣營名，左側是本局陣營進度（輪迴保險公司的位置）。</li><li>卡片：圖示 → 名字 → <b>等級格（下一格閃黃＝選了會亮這格）</b> → 一行說明 → 數值「舊 >> 新」。</li><li>沒拿過的卡左上角標「新獲得」。右上角小色塊＝品質。</li><li>說明一行為限，數值放下面分開寫。</li></ul><h3 class="q">要你確認</h3><ul><li>卡名、效果都是示意（44 張卡歸陣營的表另外做）。版面本身可以嗎？</li><li>B 鍵「回上一步」重選陣營，要不要給？</li></ul>`},
  {id:'case', name:'高級武器箱', modes:[], draw:()=>weaponCase(),
   note:`<h3>版面</h3><ul><li>只有首領掉。左邊是手上的槍，右邊是進化結果，數值用「舊 >> 新」，含自動開火距離。</li><li>還沒練滿時，右邊換成兩三把可換的槍。</li></ul><h3 class="q">要你確認</h3><ul><li>進化和換槍放同一畫面（X 切換）還是只給一種？</li></ul>`},
  {id:'pause', name:'暫停', modes:[], draw:()=>pause(),
   note:`<h3>版面</h3><ul><li>MGS V iDroid 的列表：左邊依陣營分組列出全部技能，右上是選中那張的各級數值，右下是能力條（青＝基礎、黃＝本局加成）。</li><li>放棄這一局要長按。</li></ul>`},
  {id:'res', name:'結算', modes:[], draw:()=>result(),
   note:`<h3>版面</h3><ul><li>戰錘的結算表：每個武器／技能的傷害、每秒傷害、擊殺，傷害後面一條長度比較。</li><li>左邊是存活時間、擊殺、最高感染、等級、拿到的錢；右上評價。</li></ul><h3 class="q">要你確認</h3><ul><li>評價要不要留（S／A／B…）？依據還沒定。</li></ul>`},
  {id:'meta', name:'局外強化', modes:[], draw:()=>meta(),
   note:`<h3>版面</h3><ul><li>上方是出擊流程列：強化 → 倖存者 → 地點 → 疫情 → 出擊（YAZS）。</li><li>強化就是戰錘那一頁：一格一項，用比塞塔升級，可以全部退還（長按）。</li><li>12 格是示意，項目和價格之後定。</li></ul><h3 class="q">要你確認</h3><ul><li>強化放在流程第一步，還是做成主選單另一個入口？</li></ul>`},
  {id:'char', name:'選倖存者', modes:[], draw:()=>chars(),
   note:`<h3>版面</h3><ul><li>每個倖存者＝起始陣營＋起始武器。Y 換服裝。</li><li>沒解鎖的只顯示剪影和解鎖條件。</li></ul><h3 class="q">要你確認</h3><ul><li>角色和起始陣營的配對是我暫訂的（漢克 USS、克萊兒 TerraSave、艾達 FBI、路易斯 R.P.D.），要改嗎？</li></ul>`},
  {id:'drop', name:'掉落物', modes:[], draw:()=>drops(),
   note:`<h3>樣式</h3><ul><li>每個掉落物＝地上一圈發光環＋一道淡光柱＋上面旋轉、上下浮動的圖示，加掃描線。</li><li>顏色決定種類：經驗青、體力綠、FEVER 黃、疫苗紫、防彈衣藍、手榴彈橘、閃光彈白、錢金、高級武器箱紅。</li><li>這是退路方案；你說的「原生小物品模型套半透明」正在遊戲那邊實驗。</li></ul><h3 class="q">要你確認</h3><ul><li>錢和 FEVER 都是黃色會撞，錢要不要換色？</li></ul>`},
];

// ---------- 畫面切換與縮放 ----------
const $ = id => document.getElementById(id);
let cur = SCREENS[0], mode = null, timers = [];
function clearTimers(){ timers.forEach(t=>clearInterval(t)); timers=[]; }
function render(){
  clearTimers();
  $('stage').innerHTML = cur.draw(mode);
  $('note').innerHTML = cur.note;
  $('ctrl').innerHTML = cur.modes.map(([k,n])=>`<button data-m="${k}" class="${(mode||cur.modes[0][0])===k?'on':''}">${n}</button>`).join('');
  [...document.querySelectorAll('#tabs button')].forEach(b=>b.classList.toggle('on', b.dataset.id===cur.id));
  if (cur.id==='warn') playWarn();
  if (cur.id==='hud' && mode==='ext') holdDemo();
  fit();
}
function playWarn(){
  let n = 5; const cd = $('cd'); if (!cd) return;
  const t = setInterval(()=>{ n--; if (n<=0){ clearInterval(t); $('warn').style.transition='opacity .3s'; $('warn').style.opacity='0'; } else cd.textContent=n; }, 1000);
  timers.push(t);
}
function holdDemo(){
  let p = 0; const r = $('extring'); if (!r) return;
  const t = setInterval(()=>{ p = (p+2)%130; r.style.setProperty('--p', Math.min(p,100)+'%'); }, 30);
  timers.push(t);
}
function fit(){ const w = $('wrap').clientWidth; $('stage').style.transform = `scale(${w/1600})`; }
$('tabs').innerHTML = SCREENS.map(s=>`<button data-id="${s.id}">${s.name}</button>`).join('');
$('tabs').addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; cur = SCREENS.find(s=>s.id===b.dataset.id); mode=null; render(); history.replaceState(null,'','#'+cur.id); });
$('ctrl').addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; mode=b.dataset.m; render(); });
addEventListener('resize', fit);
const h = location.hash.slice(1); if (h) cur = SCREENS.find(s=>s.id===h) || cur;
render();
})();
