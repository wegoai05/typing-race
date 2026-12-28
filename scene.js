// 學生畫面的立體跑道：從學生背後看出去，用 canvas 畫。距離單位是公尺，打一個字元前進 M 公尺。
// 每隔兩三個單字有一個障礙，放在空白鍵的位置：打對空白就會跳過去、滑過去，或躲開伸進來的大手。純粹是畫面效果，不影響名次。
(() => {
const M = 12, SEG = 3, FAR = 260, ROAD = 4.2, CAR = 4.4, WALL = 7.6, EYE = 2.3;
// 配色和封面一致：清晨逆光，遠處融進暖色晨霧，近處偏深
const DAWN = ["#24487f", "#6b8bb8", "#f3ab80", "#ffdc98"];
const ENV = {
  street: {sky:DAWN, fog:"#f3b78c", g:["#b98f7c", "#b48a78"], p:["#5d5873", "#625d79"], side:["#8f4a3c", "#96503f"], cap:"#e9c3a0", h:.8, tree:1, back:"city"},
  campus: {sky:["#2b5590", "#7d9fc4", "#f7bd8c", "#ffe3a4"], fog:"#efc48c", g:["#5f8f50", "#5a8a4c"], p:["#c98a62", "#c4845c"], side:["#2f6446", "#336a4a"], cap:"#9dbb66", h:.8, tree:1, back:"school"},
  field:  {sky:["#2f63a3", "#8db2d2", "#ffcf97", "#fff0ba"], fog:"#f3c990", g:["#5d8f4e", "#578a4a"], p:["#cc573a", "#c65236"], side:["#f3e6cf", "#eadbc1"], cap:"#ffffff", h:.55, tree:1, back:"school"},
  hall:   {sky:["#b98d6c", "#d9b188", "#f3d3a0", "#ffeec2"], fog:"#ffe9bd", g:["#c9a27a", "#c49c74"], p:["#e6c597", "#dfbc8c"], wall:1},
  stairs: {sky:["#b98d6c", "#d9b188", "#f3d3a0", "#ffeec2"], fog:"#ffe9bd", g:["#c0976f", "#a98260"], p:["#ecd0a4", "#b99669"], wall:1}
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixes = {};
const mix = (c, f, t) => { const n = Math.round(t * 16), k = c + f + n; return mixes[k] || (mixes[k] = (a => "#" + rgb(f).map((v, i) => Math.round(a[i] + (v - a[i]) * n / 16).toString(16).padStart(2, "0")).join(""))(rgb(c))); };
const COL = ["#ff4d3d", "#3d9bff", "#ffd21f", "#2fbf70", "#ff8a1f", "#b56bf0", "#f4f4f4", "#ff7ab8", "#22c9c9", "#a5d32a"], HAIR = ["#1f1a1a", "#3a241a", "#2b211c", "#4a2f1d"];
const SKIN = "#f2c39b", NAVY = "#24304f", L = 'stroke="#15130f" stroke-width="1.6" stroke-linejoin="round"';
// 學生背影。f：0 到 3 是跑步的四格，jump 跳、slide 滑、ride 滑板、stand 站著
function runner(id, f) {
  const [c, skin] = globalThis.Skins ? Skins.part(id) : [id, 0], A = skin ? Skins.list[skin] : null, SKIN = A ? A.leg : "#f2c39b";
  const hair = HAIR[c % 4], tail = c % 2, sw = {0:-3, 1:0, 2:3, 3:0}[f] || 0;
  const down = x => `<path d="M${x - 4} 62h8l-1 26h-6z" fill="${SKIN}" ${L}/><path d="M${x - 5} 82h9v6h-9z" fill="#fff" ${L}/><path d="M${x - 6} 87h11v7h-11z" fill="${COL[c]}" ${L}/>`;
  const up = x => `<path d="M${x - 5} 62h10v13h-10z" fill="${SKIN}" ${L}/><path d="M${x - 6} 70h12v14q-6 5-12 0z" fill="#fff" ${L}/><path d="M${x - 4} 73h8v9q-4 3-8 0z" fill="${COL[c]}"/>`;
  const arm = (s, hi) => hi ? `<path d="M${32 + s * 13} 38q${s * 10} 2 ${s * 9}-9" fill="none" stroke="#15130f" stroke-width="10" stroke-linecap="round"/><path d="M${32 + s * 13} 38q${s * 10} 2 ${s * 9}-9" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="${32 + s * 22}" cy="27" r="4" fill="${SKIN}" ${L}/>` : `<path d="M${32 + s * 13} 38q${s * 9} 6 ${s * 7} 16" fill="none" stroke="#15130f" stroke-width="10" stroke-linecap="round"/><path d="M${32 + s * 13} 38q${s * 9} 6 ${s * 7} 16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="${32 + s * 20}" cy="57" r="4" fill="${SKIN}" ${L}/>`;
  const legs = f === 0 ? down(26) + up(39) : f === 2 ? up(25) + down(38) : f === "jump" ? up(23) + up(41) : f === "ride" || f === "stand" ? down(25) + down(39) : down(28) + up(37);
  const arms = f === "jump" || f === "ride" ? arm(-1, 1) + arm(1, 1) : f === "stand" ? arm(-1, 0) + arm(1, 0) : f === 0 ? arm(-1, 1) + arm(1, 0) : f === 2 ? arm(-1, 0) + arm(1, 1) : arm(-1, 0) + arm(1, 0);
  return `${legs}<path d="M19 54h26l2 13H33l-1-3-1 3H17z" fill="${NAVY}" ${L}/>${arms}<path d="M19 34q13-6 26 0v23H19z" fill="#fff" ${L}/><rect x="17" y="31" width="30" height="27" rx="7" fill="${COL[c]}" ${L}/><path d="M22 45h20v10H22z" fill="#0002" ${L}/><path d="M28 28h8v5h-8z" fill="none" ${L}/><path d="M29 48h6" stroke="#fff" stroke-width="2"/>
  ${A ? A.tail + A.back : `<circle cx="19" cy="18" r="3" fill="${SKIN}" ${L}/><circle cx="45" cy="18" r="3" fill="${SKIN}" ${L}/><circle cx="32" cy="16" r="13" fill="${hair}" ${L}/><path d="M24 26q8 5 16 0v4q-8 3-16 0z" fill="${SKIN}"/><path d="M25 8q6-4 12-1" stroke="#fff5" stroke-width="2.5" fill="none" stroke-linecap="round"/>${tail ? `<path d="M${32 + sw} 12q${7 + sw} 12 ${sw} 24q-8-8-6-24z" fill="${hair}" ${L}/><circle cx="32" cy="12" r="3.5" fill="${COL[c]}" ${L}/>` : `<path d="M30 3l3-3 1 4 4-2-1 4z" fill="${hair}"/>`}`}`;
}
const ART = {
  tree: ["0 0 104 122", `<path d="M48 120l2-50h6l2 50z" fill="#3b2a35"/><g fill="#41714a"><circle cx="53" cy="42" r="36"/><circle cx="27" cy="62" r="25"/><circle cx="78" cy="64" r="25"/></g><path d="M27 62a25 25 0 0 0 50 14 25 25 0 0 0 25-12 25 25 0 0 1-49 14A25 25 0 0 1 2 62a25 25 0 0 0 25 25z" fill="#2c5442"/><path d="M28 18a36 36 0 0 1 58 10q-20-10-30 6-14-16-28-16zM6 50a25 25 0 0 1 20-13q-4 12-20 13z" fill="#93b05c"/>`],
  lamp: ["0 0 44 100", `<circle cx="33" cy="14" r="11" fill="#ffe39a" opacity=".45"/><path d="M12 100V14q0-9 9-9h14v3H21q-6 0-6 6v86z" fill="#2c3350"/><path d="M9 92h9v8H9z" fill="#2c3350"/><path d="M27 8h12l2 6H25z" fill="#fff3c2"/>`],
  box: ["0 0 64 64", `<path d="M4 4h56v56H4z" fill="#ffb01f" stroke="#fff" stroke-width="5"/><path d="M4 4h56v18H4z" fill="#ffd873"/><path d="M22 25q0-11 11-11t11 10q0 6-6 9-3 2-3 6h-6q0-8 5-11 4-2 4-5 0-3-5-3t-5 5zM29 43h7v7h-7z" fill="#17130c"/>`],
  cone: ["0 0 60 40", `<g ${L}><path d="M4 34h22v5H4zM34 34h22v5H34z" fill="#e8501f"/><path d="M12 6h6l6 28H6zM42 6h6l6 28H36z" fill="#ff7a2f"/></g><path d="M10 16h10l2 8H8zM40 16h10l2 8H38z" fill="#fff"/>`],
  bags: ["0 0 60 36", `<g ${L}><rect x="2" y="12" width="20" height="23" rx="6" fill="#3d9bff"/><rect x="38" y="10" width="20" height="25" rx="6" fill="#2fbf70"/><rect x="19" y="5" width="22" height="30" rx="7" fill="#ff4d3d"/><path d="M23 20h14v11H23z" fill="#c92c1f"/></g>`],
  pail: ["0 0 60 44", `<g ${L}><path d="M6 14h26l-4 28H10z" fill="#4aa3ff"/><path d="M6 14q13-20 26 0" fill="none"/><path d="M36 36L54 2l3 2-15 34z" fill="#c98f4e"/><path d="M30 34h18l3 9H28z" fill="#f2f2f2"/></g>`],
  chair: ["0 0 60 46", `<g ${L}><path d="M10 2h22v16H10zM10 24h40v6H10z" fill="#c98f4e"/><path d="M10 18v27M48 30v15M32 18v6M18 30v15" stroke-width="4"/></g>`],
  bar: ["0 0 120 60", `<path d="M4 6h5v54H4zM111 6h5v54h-5z" fill="#ffcb05" ${L}/><path d="M4 8h112v13H4z" fill="#fff" ${L}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 22} 8h11l-6 13H${4 + i * 22}z" fill="#e3261b"/>`).join("")}<path d="M42 21h36v13H42z" fill="#fff" ${L}/><text x="60" y="32" font-size="11" font-weight="900" text-anchor="middle">低頭</text>`],
  hand: ["0 0 160 60", `<path d="M160 12H70v34h90z" fill="#2b6cff" ${L}/><path d="M74 10h-12v38h12z" fill="#fff" ${L}/><path d="M63 14q-18-8-34-6-10 1-9 6 2 5 16 5-22 0-30 5-4 6 6 8 12 1 24-1-18 4-21 9-1 6 8 6 14-1 26-7l14 7z" fill="${SKIN}" ${L}/><path d="M42 12q-10-10-20-9-6 3 0 7l16 8z" fill="${SKIN}" ${L}/>`],
  grab: ["0 0 130 170", `<path d="M38 0h54v62H38z" fill="#2b6cff" stroke="#15130f" stroke-width="3"/><path d="M33 52h64v16H33z" fill="#fff" stroke="#15130f" stroke-width="3"/><g fill="${SKIN}" stroke="#15130f" stroke-width="3" stroke-linejoin="round"><path d="M36 68h58q12 22 8 44H28q-4-22 8-44z"/><path d="M28 104q-16 14-20 44 2 12 11 8 6-28 22-42zM44 110q-8 24-4 50 6 10 13 1-1-26 6-50zM68 110q6 24 2 50 6 10 13 0 4-26-1-50zM92 104q18 12 24 42-1 12-10 9-8-26-26-40z"/></g>`],
  bus: ["0 0 90 90", `<g ${L}><path d="M12 76h14v13H12zM64 76h14v13H64z" fill="#15130f"/><rect x="5" y="6" width="80" height="74" rx="9" fill="#ffb400"/><path d="M14 16h62v26H14z" fill="#bfe3f5"/><path d="M5 52h80v7H5z" fill="#1c7c4a"/><rect x="24" y="62" width="42" height="11" rx="2" fill="#fff"/></g><circle cx="13" cy="67" r="4" fill="#e3261b"/><circle cx="77" cy="67" r="4" fill="#e3261b"/><text x="45" y="71" font-size="9" font-weight="900" text-anchor="middle">上學專車</text><circle cx="32" cy="34" r="8" fill="#1f1a1a"/><circle cx="58" cy="34" r="8" fill="#3a241a"/><path d="M22 42q10-6 20 0zM48 42q10-6 20 0z" fill="#fff"/>`],
  board: ["0 0 60 16", `<g ${L}><path d="M2 3q28 5 56 0v5q-28 5-56 0z" fill="#ffcb05"/><circle cx="14" cy="12" r="4" fill="#e3261b"/><circle cx="46" cy="12" r="4" fill="#e3261b"/></g>`]
};
// 遠景：天際線和學校剪影，畫成一整條，跟著跑道轉彎左右移動
const BACK = {
  city: ["0 0 1600 300", `<path d="M0 300V210l60-14 40 12v-42h46v36l54 8v-62h40v66l60-10v-44h54v52l46 8v-34h38v34l70-22v-30h50v40l64 8 60-34 40 14V120h52v70l30 6V96l10-20 6-56 6 56 10 20v110l40-12v-60h48v70l70-14 40 12v-46h44v40l54 8v-58h40v62l64-10v-40h52v48l50 8v-30h36v24l66-22v60l100 6v90z" fill="#4d5f92" opacity=".55"/><path d="M0 300v-50q180-56 360-20t330 4 330 10 580-34v90z" fill="#5a6690" opacity=".6"/>`],
  school: ["0 0 1600 300", `<path d="M0 300v-70q180-60 400-26t380-4 400 6 420 20v74z" fill="#5b7396" opacity=".5"/><g fill="#3f6f4e">${[...Array(26)].map((_, i) => `<circle cx="${i * 64}" cy="${278 - (i * 37 % 5) * 5}" r="${30 + i * 13 % 14}"/>`).join("")}</g>`],
  main: ["540 0 520 300", `<path d="M560 150h170v140H560zM870 150h170v140H870z" fill="#f1d3ad"/><path d="M553 141h180v11H553zM867 141h180v11H867z" fill="#a4503a"/>${[0, 1, 2].map(r => [...Array(12)].map((_, i) => `<rect x="${(i < 6 ? 574 : 884) + i % 6 * 25}" y="${166 + r * 34}" width="15" height="20" fill="${(i * 5 + r * 3) % 7 ? "#7f9abb" : "#fff0b8"}"/>`).join("")).join("")}<path d="M736 82h128v208H736z" fill="#fbead0"/><path d="M728 72h144v12H728z" fill="#a4503a"/><path d="M740 72l60-42 60 42z" fill="#8a3d30"/><path d="M800 32V2" stroke="#5a3a3a" stroke-width="3"/><path d="M801 3q15-7 28 0v16q-13-6-28 0z" fill="#ffcb05"/><circle cx="800" cy="124" r="25" fill="#fff" stroke="#17233f" stroke-width="5"/><path d="M800 124v-17M800 124l-9 7" stroke="#17233f" stroke-width="3.6" stroke-linecap="round"/><path d="M748 164h104v22H748z" fill="#2b5fd9"/><path d="M768 290v-46q0-26 32-26t32 26v46z" fill="#fff3c2" stroke="#17233f" stroke-width="5"/>`]
};
const LANES = [-3.5, -2.4, -1.35, 1.35, 2.4, 3.5];
const LOW = ["cone", "bags", "pail", "chair"];
const pics = {};
// 打光：上緣染上晨光，下緣加深，讓所有圖案看起來在同一個光線裡
function light(c, k) {
  const g = c.getContext("2d"), l = g.createLinearGradient(0, 0, 0, c.height); l.addColorStop(0, `rgba(255,205,120,${.34 * k})`); l.addColorStop(.45, "rgba(255,190,120,0)"); l.addColorStop(1, `rgba(38,18,58,${.42 * k})`);
  g.globalCompositeOperation = "source-atop"; g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-over";
}
function pic(id, box, body, size = 260, lit = 0) {
  if (pics[id]) return pics[id];
  const [, , w, h] = box.split(" ").map(Number), k = size / Math.max(w, h), i = new Image();
  i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="${box}" color="#fff">${body}</svg>`);
  const o = pics[id] = {r:h / w, ok:false}; i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); if (lit) light(c, lit); o.c = c; o.ok = true; }; return o;
}
const LIT = {tree:.9, lamp:.4, bus:.6, cone:.7, bags:.7, pail:.7, chair:.7, bar:.4};
const art = n => pics[n] || pic(n, ...(ART[n] || THEME.art[n]), /^stop/.test(n) ? 520 : 300, LIT[n] || (/^stop/.test(n) ? .75 : 0)), man = (c, f) => pics["m" + c + f] || pic("m" + c + f, c % 1 ? "0 -20 64 116" : "0 0 64 96", runner(c, f), c % 1 ? 460 : 380, .6);
const back = n => pics["back" + n] || pic("back" + n, ...BACK[n], n === "main" ? 900 : 1600);
// 太陽光暈先畫成小圖再放大，比每一格重算漸層省力
const glows = [], glow = n => glows[n] || (glows[n] = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), l = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [t, v] of n ? [[0, "rgba(255,226,160,.34)"], [1, "rgba(255,200,120,0)"]] : [[0, "rgba(255,248,214,.95)"], [.12, "rgba(255,232,165,.75)"], [1, "rgba(255,200,110,0)"]]) l.addColorStop(t, v);
  g.fillStyle = l; g.fillRect(0, 0, 256, 256); return c;
})());
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const hash = n => { n = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); return (n ^ n >>> 15) >>> 0; };

class Scene {
  constructor(cv, st, color) {
    this.cv = cv; this.g = cv.getContext("2d"); this.color = color; this.len = st.text.length; this.end = this.len * M;
    this.pos = 0; this.vel = 0; this.v = 0; this.cars = new Map(); this.fx = []; this.last = 0; this.S = THEME.stops.length - 1; this.up = THEME.env.indexOf("stairs") + .15; this.kickv = 0; this.hurt = 0; this.near = 0; this.knock = []; this.air = 0; this.idle = 0;
    let last = 0; const props = []; this.boxes = []; this.obs = [];
    for (let i = 0; i <= this.S; i++) {
      const z = this.end * i / this.S, Ln = this.end / this.S, e = THEME.env[i], n = "stop" + i, hall = ENV[e].wall;
      for (const [f, s] of [[.16, -1], [.55, 1], [.86, -1]]) props.push({z:z + Ln * f, x:s * (hall ? 5.9 : 14.5), w:hall ? 3.4 : 16, a:n});
      if (ENV[e].tree) for (let k = 8, j = 0; k < Ln; k += 15, j++) props.push({z:z + k, x:(j % 2 ? 1 : -1) * 7.4, w:j % 3 === 2 ? 2 : 3.6, a:j % 3 === 2 ? "lamp" : "tree"});
    }
    props.push({z:this.end + 12, x:-2, w:2.6, a:"teacher"}, {z:this.end + 50, x:0, w:18, a:"stop" + this.S});
    this.props = props.filter(p => p.z < this.end || p.a === "teacher" || p.x === 0);
    for (let i = 1; i < this.len; i++) {
      const box = st.items && Core.boxAt(i, this.len); if (box) this.boxes.push(i);
      if (st.text[i] === " " && i - last > 14 && i < this.len - 3 && !Core.boxAt(i, this.len) && !Core.boxAt(i + 1, this.len)) { last = i; const h = hash(i), hi = h % 10 > 5; this.obs.push({i, z:(i + .55) * M, hi, a:hi ? (h % 10 > 7 ? "bar" : "hand") : LOW[h % 4], s:h & 16 ? 1 : -1}); }
    }
    this.q = Math.min(1.5, devicePixelRatio || 1); this.slow = 0; Object.keys(BACK).forEach(back); Object.keys(ART).forEach(art); Object.keys(THEME.art).forEach(art); for (let c = 0; c < 10; c++) for (const f of [0, 1, 2, 3, "jump", "stand"]) man(c, f); for (const f of [0, 1, 2, 3, "jump", "stand", "ride"]) man(color, f);
  }
  X(z) { return 26 * Math.sin(z / 150) + 11 * Math.sin(z / 63); }
  Y(z) { const c = Math.max(0, Math.min(1, (z / this.end * this.S - this.up) / .8)); return 4 * Math.sin(z / 95) + 1.5 * Math.sin(z / 43) + 26 * c * c * (3 - 2 * c); }
  zone(z) { return Math.max(0, Math.min(this.S, Math.floor(z / this.end * this.S + 1e-6))); }
  rivals(rows) {
    const seen = new Set(), now = performance.now();
    rows.forEach(r => {
      seen.add(r.id); const c = this.cars.get(r.id);
      if (!c) { let h = 0; for (const ch of r.id) h = h * 31 + ch.charCodeAt() | 0; this.cars.set(r.id, {...r, p:r.pos, v:0, at:now, x:0, ph:Math.abs(h) % 7}); return; }
      const d = (now - c.at) / 1000; if (r.pos !== c.pos || d > 1.2) { c.v = c.v * .5 + Math.max(0, Math.min(9, (r.pos - c.pos) / Math.max(.4, d))) * .5; c.at = now; }
      Object.assign(c, r);
    });
    for (const id of this.cars.keys()) if (!seen.has(id)) this.cars.delete(id);
  }
  // 差幾個字 → 畫面上差幾公尺。近的拉開、遠的壓縮，差幾個字的同學才都看得到
  gap(d) { return d < 0 ? d * 1.7 : d <= 8 ? d * 3.2 : 25.6 + 42 * (1 - Math.exp((8 - d) / 18)); }
  // 只畫前面最近的 10 位和緊跟在後的 3 位，再分配跑道，避免疊在一起
  pack(cars, dt) {
    const L = cars.map(c => ({c, d:c.p - this.pos})).sort((a, b) => a.d - b.d), up = L.filter(o => o.d >= 0).slice(0, 10), back = L.filter(o => o.d < 0).slice(-3), used = [];
    this.next = up.length ? up[0].c : null;
    if (this.star) for (const o of L) if (o.c.seen && o.c.was > .3 && o.d <= .3) { this.knock.push({c:o.c.color, x:o.c.x, t:0}); this.add("smash"); globalThis.Sound?.play("bonk", .07); o.c.hide = performance.now() + 900; }      // 無敵衝刺，撞飛
    for (const o of L) o.c.was = o.d;
    for (const o of [...up, ...back]) {
      const c = o.c, z = this.gap(o.d), free = x => used.every(u => Math.abs(u.x - x) > .5 || Math.abs(u.z - z) > 3.4);
      if (c.lane === undefined || !free(c.lane)) c.lane = LANES.map(x => [x, (free(x) ? 0 : 10) + Math.abs(x - (c.lane ?? LANES[c.ph % 6]))]).sort((a, b) => a[1] - b[1])[0][0];
      used.push({x:c.lane, z}); c.x = c.seen ? c.x + (c.lane - c.x) * Math.min(1, dt * 3) : c.lane; c.z = this.pos * M + z;
    }
    const S = new Set([...up, ...back].map(o => o.c)); const t = performance.now(); cars.forEach(c => c.seen = S.has(c)); return cars.filter(c => c.seen && !(c.hide > t));
  }
  add(k, o = {}) { this.fx.push({k, t:0, ...o}); }
  key(ok) { if (ok) this.kickv = 1; else { this.hurt = .35; this.add("bump"); } this.idle = 0; }
  // 天空、太陽和遠景
  sky(g, W, H, e, hz, vx, cam) {
    const l = g.createLinearGradient(0, Math.min(0, hz - H * .5), 0, hz); e.sky.forEach((c, i) => l.addColorStop([0, .38, .8, 1][i], c)); g.fillStyle = l; g.fillRect(0, 0, W, H);
    if (e.wall) return;
    const r = H * 1.05; g.drawImage(glow(0), vx - r, hz - H * .06 - r, 2 * r, 2 * r);
    g.fillStyle = "#fff";
    for (let i = 0; i < 5; i++) { const w = H * (.34 + .1 * (i % 3)), x = ((i * 397 - this.X(cam) * 5 - cam * .05) % (W + 400) + W + 400) % (W + 400) - 200, y = hz - H * (.33 - .07 * (i % 4)), h = w * .09; g.globalAlpha = .5 - .08 * (i % 4); g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.roundRect(x + w * .22, y - h * .8, w * .5, h, h / 2); g.roundRect(x - w * .2, y + h * .75, w * .6, h * .8, h * .4); g.fill(); }
    g.globalAlpha = 1; const b = back(e.back), m = back("main"), h = Math.max(60, H * .36) * (e.back === "city" ? 1.02 : .8), w = h / b.r; if (b.ok) for (let x = ((vx - w / 2) % w + w) % w - w; x < W; x += w - 1) g.drawImage(b.c, x, hz - h * .93, w, h);
    if (e.back === "school" && m.ok) { const mh = Math.max(60, H * .36) * 1.02, mw = mh / m.r; g.drawImage(m.c, vx - mw / 2, hz - mh * .955, mw, mh); }
    g.fillStyle = e.fog; g.fillRect(0, hz, W, H - hz);
  }
  // 影子朝鏡頭拉長，因為太陽在正前方
  shade(g, x, y, w, len, a = .3) { g.fillStyle = `rgba(42,16,48,${a})`; g.beginPath(); g.moveTo(x - w * .5, y); g.quadraticCurveTo(x, y - w * .22, x + w * .5, y); g.lineTo(x + w * .82, y + len); g.lineTo(x - w * .82, y + len); g.fill(); }
  // 離障礙 ±5 公尺內，沿拋物線跳起（或蹲低）
  move(z) { for (const o of this.obs) { const d = (z - o.z) / 5; if (d > -1 && d < 1) return {h:1 - d * d, o}; if (d < -1) break; } return null; }
  draw(now, s) {
    const cv = this.cv, g = this.g, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    const dt = Math.min(.1, (now - (this.last || now)) / 1000); this.last = now;
    if (this.q > 1 && dt > .024 && ++this.slow > 60) this.q = 1;      // 電腦跑不動高解析度就自動降回來
    const cw = Math.round(W * this.q), ch = Math.round(H * this.q); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } g.setTransform(this.q, 0, 0, this.q, 0, 0);
    if (!this.on) { this.pos = s.pos; this.on = true; }
    for (let i = 0; i < 4; i++) { const h = dt / 4; this.vel += ((s.pos - this.pos) * 18 - this.vel * 8.5) * h; this.pos += this.vel * h; }
    this.v += (Math.max(0, this.vel) - this.v) * Math.min(1, dt * 3); this.kickv *= Math.exp(-dt * 9); this.hurt = Math.max(0, this.hurt - dt);
    this.idle = s.run && !s.spin && !s.hold2 ? this.idle + dt : 0;
    const still = calm.matches, fever = s.streak >= 30 && !s.auto, boost = s.auto || s.mash || s.dash ? 1 : 0, rush = Math.max(0, Math.min(1, (this.v - 1) / 4.5)), me = this.pos * M, mv = s.auto ? null : this.move(me);
    const F = H * (1.1 - .24 * rush - .12 * boost + (still ? 0 : .014 * this.kickv)), cam = me - CAR, cx = this.X(cam), sx = (this.X(cam + 2) - cx) / 2, cy = this.Y(cam), sy = (this.Y(cam + 2) - cy) / 2;
    const shake = still ? 0 : rush * 1.8 + boost * 4 + this.hurt * 10, hop = mv && !mv.o.hi && !still ? mv.h : 0, ox = W / 2 + (Math.random() - .5) * shake, oy = H * .36 + (Math.random() - .5) * shake + hop * H * .02;
    const P = (z, x = 0, y = 0) => { const d = z - cam, k = F / d; return [ox + (this.X(z) - cx - sx * d + x) * k, oy + (EYE - (this.Y(z) - cy - sy * d * .8) - y) * k, k]; };
    const e0 = ENV[THEME.env[this.zone(me)]], hz = oy + sy * .8 * F, vx = W / 2 - sx * F; this.sky(g, W, H, e0, hz, vx, cam);
    g.imageSmoothingQuality = "medium";
    const quad = (c, a, b, d, e, f, h, i, j) => { g.fillStyle = c; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.lineTo(f, h); g.lineTo(i, j); g.fill(); };
    // 名次一秒才更新一次，中間用每個人的速度推算
    const cars = [...this.cars.values()]; cars.forEach(c => { const to = c.flag === 1 ? c.pos : Math.min(this.len, c.pos + c.v * (.6 + Math.max(0, Math.min(1.2, (now - c.at) / 1000)))), d = (to - c.p) * Math.min(1, dt * 3); c.p += d; c.sp = (c.sp || 0) * .9 + (dt ? d / dt : 0) * .1; });
    const spr = [], to = cam + FAR; this.tags = []; this.used = [];
    this.props.forEach(p => { if (p.z > cam + 2 && p.z < to) spr.push(p); });
    this.star = s.mash; this.pack(cars, dt).forEach(c => { if (c.z > cam + 2.2) spr.push({z:c.z, car:c}); });
    this.boxes.forEach(b => { const z = b * M; if (z > me - .5 && z < to && b > s.pos - 1) for (const x of [-2.5, 0, 2.5]) spr.push({z, x, box:1}); });
    this.obs.forEach(o => { if (o.z > cam + 1.6 && o.z < cam + 150 && !(s.auto && o.z < me + 3)) spr.push({z:o.z, ob:o}); });
    for (let i = 0; i <= this.S; i++) { const z = this.end * i / this.S; if (z > cam + 2 && z < to) spr.push({z, gate:i}); }
    spr.sort((a, b) => b.z - a.z);
    let si = 0, mine = false; const first = Math.ceil((cam + 1.5) / SEG), lastS = Math.floor(to / SEG); let q = P(lastS * SEG);
    const self = () => { mine = true; this.self(g, P, now, s, {W, H, me, mv, fever, boost, rush, still}); };
    for (let n = lastS - 1; n >= first - 1; n--) {
      const z = Math.max(n * SEG, cam + 1.1), p = P(z), zi = this.zone(z), env = ENV[THEME.env[zi]], odd = n & 1, fog = Math.max(0, Math.min(1, (z - cam - 14) / 210)) ** .7 * .92, C = c => mix(c, env.fog, fog), [x1, y1, k1] = p, [x2, y2, k2] = q;
      g.fillStyle = C(env.g[(n >> 1) & 1]); if (y1 > y2) g.fillRect(0, y2 - 1, W, y1 - y2 + 2);
      quad(C(env.p[odd]), x1 - ROAD * k1, y1, x1 + ROAD * k1, y1, x2 + ROAD * k2, y2 - .5, x2 - ROAD * k2, y2 - .5);
      for (const c of [-1, 1]) quad(C("#fff7ea"), x1 + c * ROAD * k1, y1, x1 + c * (ROAD + .22) * k1, y1, x2 + c * (ROAD + .22) * k2, y2 - .5, x2 + c * ROAD * k2, y2 - .5);
      for (const l of [-1.25, 1.25]) if (env.back === "school" || n % 3) quad("#fff7ea66", x1 + (l - .05) * k1, y1, x1 + (l + .05) * k1, y1, x2 + (l + .05) * k2, y2, x2 + (l - .05) * k2, y2);
      if (Math.abs(z - this.end) < SEG) for (let a = 0; a < 12; a++) quad((a + n) & 1 ? "#fff" : "#17130c", x1 + (a / 6 - 1) * ROAD * k1, y1, x1 + ((a + 1) / 6 - 1) * ROAD * k1, y1, x2 + ((a + 1) / 6 - 1) * ROAD * k2, y2, x2 + (a / 6 - 1) * ROAD * k2, y2);
      if (env.wall) {
        const c = THEME.wall[zi], hh = 5; if (n % 6 < 2) for (const t of [-1, 1]) quad("#fff3c255", x1 + t * WALL * k1, y1, x1 + t * 2.2 * k1, y1, x2 + t * 2.2 * k2, y2, x2 + t * WALL * k2, y2);      // 窗戶灑進來的光
        for (const t of [-1, 1]) {
          const a = x1 + t * WALL * k1, b = x2 + t * WALL * k2, w = (c1, lo, hi) => quad(c1, a, y1 - lo * k1, a, y1 - hi * k1, b, y2 - hi * k2, b, y2 - lo * k2);
          w(C(mix(c[0], "#f3d3a0", .12)), 0, hh); w(C("#8a5a44"), 0, .9); w(C("#fff3dc"), .9, 1.05); const m = n % 6; if (m < 2) { w("#ffe39a", 1.8, 3.9); w("#fffaf0", 2.78, 2.9); w("#fffaf0", 3.9, 4.02); w("#fffaf0", 1.66, 1.8); } else if (m === 4) w(C("#7a4a34"), 0, 3.4);
        }
        quad(C(odd ? "#d8b48a" : "#d2ad83"), x1 - WALL * k1, y1 - hh * k1, x1 + WALL * k1, y1 - hh * k1, x2 + WALL * k2, y2 - hh * k2, x2 - WALL * k2, y2 - hh * k2);
        if (n % 4 === 0) quad("#fff", x1 - 1.4 * k1, y1 - hh * k1, x1 + 1.4 * k1, y1 - hh * k1, x2 + 1.4 * k2, y2 - hh * k2, x2 - 1.4 * k2, y2 - hh * k2);
      } else for (const t of [-1, 1]) { const a = x1 + t * 5.3 * k1, b = x2 + t * 5.3 * k2; quad(C(env.side[(n >> 1) & 1]), a, y1, a, y1 - env.h * k1, b, y2 - env.h * k2, b, y2); quad(C(env.cap), a, y1 - env.h * k1, a, y1 - (env.h + .12) * k1, b, y2 - (env.h + .12) * k2, b, y2 - env.h * k2); }
      while (si < spr.length && spr[si].z >= z && spr[si].z > me + SEG) this.sprite(g, spr[si++], P, now, s, W, me);
      q = p;
    }
    if (!e0.wall) { const r = H * .8; g.drawImage(glow(1), vx - r, hz - r, 2 * r, 2 * r); }      // 逆光
    const dk = g.createLinearGradient(0, H * .5, 0, H); dk.addColorStop(0, "rgba(38,16,52,0)"); dk.addColorStop(1, "rgba(38,16,52,.42)"); g.fillStyle = dk; g.fillRect(0, H * .5, W, H * .5);
    for (; si < spr.length; si++) { if (!mine && spr[si].z < me) self(); this.sprite(g, spr[si], P, now, s, W, me); }   // 腳邊的東西等地面畫完再畫
    if (!mine) self();
    if (!still && rush + boost > .35) { const z = 1 + .035 * rush + .03 * boost; g.save(); g.globalAlpha = .28; g.translate(W / 2, H * .55); g.scale(z, z); g.drawImage(cv, -W / 2, -H * .55, W, H); g.restore(); }   // 放射狀模糊
    this.tags.sort((a, b) => (b.aim || 0) - (a.aim || 0)); this.tags.forEach(f => f());
    if (!still && rush + boost > .15) {
      const n = 12 + 46 * Math.min(1, rush + boost * .6) | 0; g.lineCap = "round";
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r0 = .55 + Math.random() * .3, r1 = r0 + .12 + rush * .28, c = Math.cos(a), t = Math.sin(a); if (t > .4 && Math.abs(c) < .55) continue; g.strokeStyle = fever || boost ? `hsla(${i * 47},95%,70%,.8)` : "#ffffffa0"; g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); g.moveTo(W / 2 + c * r0 * W * .55, H * .42 + t * r0 * H * .8); g.lineTo(W / 2 + c * r1 * W * .55, H * .42 + t * r1 * H * .8); g.stroke(); }
    }
    this.fx = this.fx.filter(f => (f.t += dt) < (f.k === "throw" ? .8 : .6));
    const [mx, my, mk] = P(me), w = 1.5 * mk;
    for (const f of this.fx) {
      const r = f.t / .6;
      if (f.k === "burst" || f.k === "bump" || f.k === "smash") for (let i = 0; i < 16; i++) { const a = i * .393, d = w * (.4 + r * (f.k === "bump" ? .8 : 1.6)); g.save(); g.globalAlpha = 1 - r; g.fillStyle = f.k === "bump" ? "#ffe27a" : ["#ffcb05", "#fff", "#ff8a1f", "#2fe0e0"][i % 4]; g.translate(mx + Math.cos(a) * d, my - w * .7 + Math.sin(a) * d * .7); g.rotate(a + r * 6); g.fillRect(-6, -6, 12, 12); g.restore(); }
      else if (f.k === "near") { g.save(); g.globalAlpha = Math.min(1, 2 - 2 * r); g.font = `900 ${H * .085}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textAlign = "center"; g.lineWidth = 7; g.lineJoin = "round"; g.strokeStyle = "#14264a"; g.fillStyle = "#ffcb05"; const x = mx + w * 1.35, y = my - w * 1.1 - r * 30; g.strokeText(f.s, x, y); g.fillText(f.s, x, y); g.restore(); }
      else if (f.k === "throw") { const [x, y, k] = P(me + 2 + f.t * 120, 0, 1.5 + Math.sin(f.t * 3.9) * 4), i = art(f.i), z = Math.max(14, 1.8 * k); if (i.ok) { g.save(); g.translate(x, y); g.rotate(f.t * 9); g.drawImage(i.c, -z / 2, -z / 2, z, z * i.r); g.restore(); } }
    }
    this.knock = this.knock.filter(o => (o.t += dt) < .9);      // 被撞飛的同學，轉著圈往兩旁飛出去
    for (const o of this.knock) { const d = o.x < 0 ? -1 : 1, [x, y, k] = P(me + 1.5 + o.t * 9, o.x + d * o.t * 9, 5.5 * o.t * (1.5 - o.t)), i = man(o.c, "jump"), v = 1.4 * k; if (i.ok) { g.save(); g.translate(x, y - v * .7); g.rotate(d * o.t * 13); g.drawImage(i.c, -v / 2, -v * i.r / 2, v, v * i.r); g.restore(); } }
    // 停太久，大手從上面伸下來要把人夾走（只有畫面，不扣分）
    const grab = Math.max(0, Math.min(1, (this.idle - 2.5) / 2)), G = art("grab");
    if (grab && G.ok) { const gw = H * .5, gh = gw * G.r, y = my - w * 1.5 - gh + (grab - 1) * H * .75 + Math.sin(now / 120) * 4; g.drawImage(G.c, mx - gw / 2, y, gw, gh); }
  }
  self(g, P, now, s, {me, mv, fever, boost, rush, still, H}) {
    const [mx, gy, k] = P(me), w = 1.5 * k, up = mv && !mv.o.hi ? mv.h * 1.25 * k : 0, low = mv && mv.o.hi && !fever ? mv.h : 0;
    if (mv && this.lastOb !== mv.o && me > mv.o.z) { this.lastOb = mv.o; if (fever) this.add("smash"); else if (mv.o.a === "hand" && this.vel > 1.5) { this.add("near", {s:"閃過！"}); globalThis.Sound?.play("whoosh"); } }
    this.shade(g, mx, gy, w * (s.auto ? 1.5 : .62 - .2 * (up / (k * 1.3))), w * .9, .36);
    if (s.auto) { const b = art("bus"), bw = 2.7 * k; if (b.ok) g.drawImage(b.c, mx - bw / 2, gy - bw * b.r + (still ? 0 : Math.sin(now / 40) * 2), bw, bw * b.r); return; }
    if (rush > .25 && !up && !still) for (let i = 0; i < 5; i++) { g.fillStyle = "#ffffff70"; const r = w * (.06 + Math.random() * .1); g.beginPath(); g.arc(mx + (Math.random() - .5) * w * .9, gy + Math.random() * w * .1, r, 0, 7); g.fill(); }
    if (s.mash) {      // 無敵：彩虹光環繞著人，手上舉著麵包
      const cy = gy - w * .75; for (let i = 0; i < 12; i++) { const a = now / 260 + i * .5236, r = w * (1.05 + .12 * Math.sin(now / 70 + i)); g.fillStyle = `hsla(${(now / 3 + i * 30) % 360},95%,62%,.55)`; g.beginPath(); g.moveTo(mx, cy); g.lineTo(mx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(mx + Math.cos(a + .27) * r, cy + Math.sin(a + .27) * r); g.fill(); }
      const b = art("mush"); if (b.ok) g.drawImage(b.c, mx - w * .32, gy - w * 2.15 + Math.sin(now / 60) * 5, w * .64, w * .64);
    }
    const step = Math.floor(this.pos * 2.2) & 3, moving = this.v > .35, f = fever ? "ride" : up > .15 * k ? "jump" : moving ? step : "stand", o = man(this.color, f), bob = moving && !up && !fever && !still ? Math.abs(Math.sin(this.pos * 3.456)) * w * .06 : 0;
    if (!o.ok) return;
    g.save(); g.translate(mx, gy - up - bob);
    if (s.spin) { g.rotate(-1.35); g.translate(-w * .1, w * .5); } else g.rotate((this.hurt ? Math.sin(now / 25) * .18 : 0) + (still ? 0 : (this.X(me + 25) - this.X(me) - (this.X(me + 1) - this.X(me)) * 25) * -.008 * rush));
    g.scale(1, 1 - .5 * low);
    if (fever) { const b = art("board"); if (b.ok) g.drawImage(b.c, -w * .5, -w * .2, w, w * b.r); g.translate(0, -w * .16); }
    g.drawImage(o.c, -w / 2, -w * o.r, w, w * o.r); g.restore();
    if (s.spin) for (let i = 0; i < 4; i++) { const a = now / 200 + i * 1.57; g.fillStyle = "#ffcb05"; g.font = `${w * .3}px sans-serif`; g.fillText("★", mx - w * .7 + Math.cos(a) * w * .35, gy - w * .75 + Math.sin(a) * w * .12); }
  }
  sprite(g, p, P, now, s, W, me) {
    const put = (o, x, y, w) => { if (o && o.ok && x + w > 0 && x - w < W) g.drawImage(o.c, x - w / 2, y - w * o.r, w, w * o.r); };
    if (p.gate !== undefined) {
      const [x, y, k] = P(p.z), end = p.gate === this.S, w = (ROAD + 1) * k, top = 4.7 * k, bot = 3.5 * k, t = THEME.stops[p.gate];
      const pw = .55 * k, box = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      for (const l of [x - w - pw * .3, x + w - pw * .7]) { box("#f3dcb8", l, y - top, pw, top); box("#c99a76", l + pw * .68, y - top, pw * .32, top); box("#a4503a", l - pw * .15, y - .5 * k, pw * 1.3, .5 * k); }
      box(end ? "#d5281f" : "#2350b8", x - w, y - top, 2 * w, top - bot); box(end ? "#ff6a55" : "#4f7fe6", x - w, y - top, 2 * w, .1 * k); box("#a4503a", x - w - pw * .6, y - top - .22 * k, 2 * w + pw * 1.2, .24 * k); box("#6d2f28", x - w - pw * .6, y - top, 2 * w + pw * 1.2, .06 * k);
      if (k > 4) { g.fillStyle = "#fff"; g.font = `900 ${.85 * k}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(end ? "終點 " + t : t, x, y - (top + bot) / 2, 2 * w * .9); g.textBaseline = "alphabetic"; }
    } else if (p.ob) {
      const o = p.ob, [x, y, k] = P(o.z);
      if (s.streak >= 30 && o.z < me) return;
      if (o.a === "hand") { const a = Math.max(0, Math.min(1, o.z > me ? 1.25 - (o.z - me) / 45 : 1 - (me - o.z) / 2)), w = 3.8 * k, i = art("hand"); if (i.ok && a) { g.save(); g.translate(x, y - 1.2 * k); g.scale(o.s, 1); g.drawImage(i.c, (1 - a) * 6 * k - .9 * k, -w * i.r, w, w * i.r); g.restore(); } }
      else put(art(o.a), x, y, (o.a === "bar" ? 4.4 : 1.7) * k);
    } else if (p.box) {
      const on = s.eligible && !s.hold, [x, y, k] = P(p.z, p.x, .4 + Math.sin(now / 250 + p.x) * .15), w = 1.7 * k; if (on) { g.fillStyle = "#fff6"; g.beginPath(); g.arc(x, y - w / 2, w * .85, 0, 7); g.fill(); } g.save(); g.globalAlpha = on ? 1 : .2; put(art("box"), x, y, w); g.restore();
    } else if (p.car) {
      const c = p.car, [x, y, k] = P(p.z, c.x), w = 1.35 * k, m = c.flag === 1 ? null : this.move(p.z), up = m && !m.o.hi ? m.h * 1.1 * k : 0, run = Math.abs(c.sp) > .3; this.shade(g, x, y, w * (c.flag === 4 ? 1.3 : .6), w * .8, .3);
      if (c.flag === 4) put(art("bus"), x, y, 2.2 * k); else { const o = man(c.color, up > .15 * k ? "jump" : run ? Math.floor(c.p * 2.2 + c.ph) & 3 : "stand"); if (c.flag === 1 && o.ok) { g.save(); g.translate(x, y); g.rotate(-1.35); g.drawImage(o.c, -w / 2, -w * o.r + w * .5, w, w * o.r); g.restore(); } else put(o, x, y - up, w); }
      if (c.flag > 1 && c.flag !== 4) put(art(["", "", "ink", "caps", "", "mush"][c.flag]), x, y - w * 1.5 - up, w * .7);
      const aim = c === this.next; if (k > 3) this.tags.unshift(() => { const fs = aim ? 21 : Math.max(14, Math.min(19, k * .3)), t = aim ? `▼ ${c.name}，差 ${Math.max(1, Math.round(c.p - this.pos))} 字` : `${c.rank} ${c.name}`; g.font = `700 ${fs}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textAlign = "center"; const tw = g.measureText(t).width / 2 + 4, ty = y - up - w * (c.flag > 1 ? 2.3 : 1.6); if (!aim && this.used.some(u => Math.abs(u[0] - x) < u[2] + tw && Math.abs(u[1] - ty) < 20)) return; this.used.push([x, ty, tw]); g.lineWidth = 4; g.strokeStyle = "#14264a"; g.lineJoin = "round"; g.strokeText(t, x, ty); g.fillStyle = aim ? "#ffcb05" : "#fff"; g.fillText(t, x, ty); }); if (aim && k > 3) this.tags[0].aim = 1;
    } else { const [x, y, k] = P(p.z, p.x); if (p.a === "tree") this.shade(g, x, y, .5 * k, 2.2 * k, .2); put(art(p.a), x, y, p.w * k * (p.a === "tree" ? 1.25 : 1)); }
  }
}
Scene.runner = runner; globalThis.Scene = Scene;
})();
