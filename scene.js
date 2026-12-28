// 學生畫面的立體賽道：車子後方視角，用 canvas 畫。距離單位是公尺，打一個字元前進 M 公尺。
(() => {
const M = 12, SEG = 4, FAR = 320, ROAD = 6.5, CAR = 7, WALL = 13;
const ENV = {
  street: {sky:["#69bdf5", "#e8f7ff"], g:["#bdb8a8", "#b1ac9b"], tree:1},
  campus: {sky:["#5fb8f2", "#e3f6ff"], g:["#7cc05a", "#70b34f"], tree:1},
  field:  {sky:["#57b1ee", "#ddf4ff"], g:["#d0603c", "#c45532"], tree:0},
  climb:  {sky:["#5aa9e0", "#dcf2f7"], g:["#5fa04a", "#559442"], tree:1},
  hall:   {sky:["#d9cba8", "#fbf1d8"], g:["#e6d8b4", "#dccca4"], wall:1}
};
const REAR = `<path d="M3 34h12v18H3zM49 34h12v18H49z" fill="#15130f"/><path d="M12 30h40l5 16H7z" fill="currentColor"/><path d="M15 44h34v6H15z" fill="#15130f"/><path d="M19 45h6v4h-6zM39 45h6v4h-6z" fill="#ff5b45"/><path d="M4 22h56v7H4z" fill="currentColor"/><path d="M4 22h56v2H4z" fill="#fff" opacity=".6"/><path d="M14 28h4v6h-4zM46 28h4v6h-4z" fill="#15130f"/><circle cx="32" cy="17" r="11" fill="#fff"/><path d="M21 17a11 11 0 0 1 22 0z" fill="currentColor"/><path d="M30 6h4v22h-4z" fill="#15130f" opacity=".25"/>`;
const COL = ["#ff4d3d", "#3d9bff", "#ffd21f", "#35d07f", "#ff8a1f", "#c77dff", "#ffffff", "#ff7ab8", "#2fe0e0", "#b8e02f"];
const TREE = `<path d="M27 60h6v20h-6z" fill="#7a4d28"/><circle cx="30" cy="28" r="22" fill="#3f8f3a"/><circle cx="16" cy="44" r="15" fill="#4aa043"/><circle cx="44" cy="44" r="15" fill="#357d33"/>`;
const LAMP = `<path d="M18 6h3v94h-3z" fill="#5d6470"/><path d="M19 6h18v4H19z" fill="#5d6470"/><path d="M28 10h12v5H28z" fill="#fff3a8"/>`;
const BOX = `<path d="M4 4h56v56H4z" fill="#ffb01f" stroke="#fff" stroke-width="5"/><path d="M4 4h56v18H4z" fill="#ffd873"/><path d="M22 25q0-11 11-11t11 10q0 6-6 9-3 2-3 6h-6q0-8 5-11 4-2 4-5 0-3-5-3t-5 5zM29 43h7v7h-7z" fill="#17130c"/>`;
const pics = {};
function pic(id, box, body, color = "#fff") {
  if (pics[id]) return pics[id];
  const [, , w, h] = box.split(" ").map(Number), k = 260 / Math.max(w, h), i = new Image();
  i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="${box}" color="${color}">${body}</svg>`);
  const o = pics[id] = {r:h / w, ok:false}; i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); o.c = c; o.ok = true; }; return o;
}
const art = n => pic(n, ...THEME.art[n]), car = c => pic("rear" + c, "0 0 64 54", REAR, COL[c]);
const calm = matchMedia("(prefers-reduced-motion:reduce)");

class Scene {
  constructor(cv, st, color) {
    this.cv = cv; this.g = cv.getContext("2d"); this.color = color; this.len = st.text.length; this.end = this.len * M;
    this.pos = 0; this.vel = 0; this.v = 0; this.cam = 0; this.cars = new Map(); this.fx = []; this.last = 0; this.S = THEME.stops.length - 1;
    const props = []; this.boxes = [];
    for (let i = 0; i <= this.S; i++) {
      const z = this.end * i / this.S, L = this.end / this.S, e = THEME.env[i], n = "stop" + i, hall = ENV[e].wall;
      for (const [f, s] of [[.16, -1], [.55, 1], [.86, -1]]) props.push({z:z + L * f, x:s * (hall ? 10.3 : 17), w:hall ? 7 : 19, a:n});
      if (ENV[e].tree) for (let k = 14, j = 0; k < L; k += 22, j++) props.push({z:z + k, x:(j % 2 ? 1 : -1) * 9.5, w:j % 3 === 2 ? 2.6 : 4.4, a:j % 3 === 2 ? "lamp" : "tree"});
    }
    props.push({z:this.end + 14, x:-4, w:4.5, a:"teacher"}, {z:this.end + 60, x:0, w:26, a:"stop" + this.S});
    this.props = props.filter(p => p.z < this.end || p.a === "teacher" || p.x === 0).sort((a, b) => a.z - b.z);
    if (st.items) for (let i = 1; i < this.len; i++) if (Core.boxAt(i, this.len)) this.boxes.push(i);
    pic("tree", "0 0 60 80", TREE); pic("lamp", "0 0 44 100", LAMP); pic("box", "0 0 64 64", BOX);
    Object.keys(THEME.art).forEach(art); for (let c = 0; c < 10; c++) car(c);
  }
  X(z) { return 34 * Math.sin(z / 170) + 15 * Math.sin(z / 71); }
  Y(z) { const c = Math.max(0, Math.min(1, (z / this.end * this.S - 5.2) / 1.2)); return 5 * Math.sin(z / 105) + 2 * Math.sin(z / 47) + 26 * c * c * (3 - 2 * c); }
  zone(z) { return Math.max(0, Math.min(this.S, Math.floor(z / this.end * this.S + 1e-6))); }
  rivals(rows) {                                   // rows: [{id, name, color, pos, flag, rank}]
    const seen = new Set();
    rows.forEach(r => { seen.add(r.id); const c = this.cars.get(r.id); if (c) Object.assign(c, r); else { let h = 0; for (const ch of r.id) h = h * 31 + ch.charCodeAt() | 0; this.cars.set(r.id, {...r, p:r.pos, x:[-4.6, -2.6, 2.6, 4.6][Math.abs(h) % 4]}); } });
    for (const id of this.cars.keys()) if (!seen.has(id)) this.cars.delete(id);
  }
  add(k, o = {}) { this.fx.push({k, t:0, ...o}); }
  // s: {pos, boost, spin, hold, eligible, hot, dust}
  draw(now, s) {
    const cv = this.cv, g = this.g, W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    let dt = Math.min(.1, (now - (this.last || now)) / 1000); this.last = now;
    if (!this.on) { this.pos = s.pos; this.on = true; }
    for (let i = 0; i < 4; i++) { const h = dt / 4; this.vel += ((s.pos - this.pos) * 16 - this.vel * 8) * h; this.pos += this.vel * h; }
    this.v += (Math.max(0, this.vel) - this.v) * Math.min(1, dt * 3);
    const rush = Math.max(0, Math.min(1, (this.v - 1.5) / 5)), still = calm.matches, boost = s.boost ? 1 : 0;
    const F = H * (1.45 - .4 * rush - .15 * boost), cam = this.pos * M - CAR, cx = this.X(cam), sx = (this.X(cam + 2) - cx) / 2, cy = this.Y(cam), sy = (this.Y(cam + 2) - cy) / 2;
    const shake = still ? 0 : (rush * 1.6 + boost * 3), ox = W / 2 + (Math.random() - .5) * shake, oy = H * .4 + (Math.random() - .5) * shake;
    const P = (z, x = 0, y = 0) => { const d = z - cam, k = F / d; return [ox + (this.X(z) - cx - sx * d + x) * k, oy + (2.7 - (this.Y(z) - cy - sy * d * .8) - y) * k, k]; };
    const e0 = ENV[THEME.env[this.zone(cam + CAR)]], sky = g.createLinearGradient(0, 0, 0, H * .5); sky.addColorStop(0, e0.sky[0]); sky.addColorStop(1, e0.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (!e0.wall) { g.fillStyle = "#ffffffcc"; for (let i = 0; i < 6; i++) { const x = ((i * 331 - this.X(cam) * 5 - cam * .06) % (W + 240) + W + 240) % (W + 240) - 120, y = H * (.05 + .045 * (i % 3)); g.beginPath(); g.ellipse(x, y, 52, 9, 0, 0, 7); g.ellipse(x + 16, y - 7, 26, 11, 0, 0, 7); g.fill(); } }
    g.imageSmoothingQuality = "high"; const quad = (c, a, b, d, e, f, h, i, j) => { g.fillStyle = c; g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.lineTo(f, h); g.lineTo(i, j); g.fill(); };
    const cars = [...this.cars.values()]; cars.forEach(c => { c.p += (c.pos - c.p) * Math.min(1, dt * 1.8); });
    const spr = []; this.tags = [];
    this.props.forEach(p => { if (p.z > cam + 4 && p.z < cam + FAR) spr.push(p); });
    cars.forEach(c => { const z = c.p * M + (c.x > 0 ? .5 : -.5); if (z > cam + 4.5 && z < cam + FAR) spr.push({z, car:c}); });
    this.boxes.forEach(b => { const z = b * M; if (z > cam + CAR - 1 && z < cam + FAR && b > s.pos - 1) for (const x of [-3.4, 0, 3.4]) spr.push({z, x, box:1}); });
    for (let i = 0; i <= this.S; i++) { const z = this.end * i / this.S; if (z > cam + 4 && z < cam + FAR) spr.push({z, gate:i}); }
    spr.sort((a, b) => b.z - a.z);
    let si = 0; const first = Math.ceil((cam + 3) / SEG), lastS = Math.floor((cam + FAR) / SEG); let q = P(lastS * SEG);
    for (let n = lastS - 1; n >= first - 1; n--) {
      const z = Math.max(n * SEG, cam + 2.2), p = P(z), zi = this.zone(z), env = ENV[THEME.env[zi]], odd = (n >> 1) & 1, [x1, y1, k1] = p, [x2, y2, k2] = q;
      g.fillStyle = env.g[odd]; if (y1 > y2) g.fillRect(0, y2 - 1, W, y1 - y2 + 2);
      quad(odd ? "#4a4b53" : "#42434a", x1 - ROAD * k1, y1, x1 + ROAD * k1, y1, x2 + ROAD * k2, y2 - .5, x2 - ROAD * k2, y2 - .5);
      const kc = n & 1 ? "#e3261b" : "#fff"; for (const s of [-1, 1]) quad(kc, x1 + s * ROAD * k1, y1, x1 + s * (ROAD + .8) * k1, y1, x2 + s * (ROAD + .8) * k2, y2 - .5, x2 + s * ROAD * k2, y2 - .5);
      if (n & 1) for (const l of [-2.2, 2.2]) quad("#ffffffb0", x1 + (l - .1) * k1, y1, x1 + (l + .1) * k1, y1, x2 + (l + .1) * k2, y2, x2 + (l - .1) * k2, y2);
      if (Math.abs(z - this.end) < SEG) for (let a = 0; a < 12; a++) quad((a + n) & 1 ? "#fff" : "#17130c", x1 + (a / 6 - 1) * ROAD * k1, y1, x1 + ((a + 1) / 6 - 1) * ROAD * k1, y1, x2 + ((a + 1) / 6 - 1) * ROAD * k2, y2, x2 + (a / 6 - 1) * ROAD * k2, y2);
      if (env.wall) {
        const c = THEME.wall[zi], hh = 8;
        for (const s of [-1, 1]) {
          const a = x1 + s * WALL * k1, b = x2 + s * WALL * k2;
          quad(c[odd], a, y1, a, y1 - hh * k1, b, y2 - hh * k2, b, y2);
          quad("#ffffff55", a, y1 - 1.2 * k1, a, y1 - 1.6 * k1, b, y2 - 1.6 * k2, b, y2 - 1.2 * k2);
          if (n % 6 < 3) quad("#d6f1ff", a, y1 - 3.4 * k1, a, y1 - 6.2 * k1, b, y2 - 6.2 * k2, b, y2 - 3.4 * k2);
        }
        quad(odd ? "#f1e6c9" : "#e9dcba", x1 - WALL * k1, y1 - hh * k1, x1 + WALL * k1, y1 - hh * k1, x2 + WALL * k2, y2 - hh * k2, x2 - WALL * k2, y2 - hh * k2);
        if (n % 4 === 0) quad("#fff", x1 - 2 * k1, y1 - hh * k1, x1 + 2 * k1, y1 - hh * k1, x2 + 2 * k2, y2 - hh * k2, x2 - 2 * k2, y2 - hh * k2);
      }
      while (si < spr.length && spr[si].z >= z) this.sprite(g, spr[si++], P, now, s, W);
      q = p;
    }
    this.used = []; this.tags.reverse().forEach(f => f());      // 近的先寫名字，會重疊的就不寫
    // 自己的車
    const [mx, my, mk] = P(cam + CAR), w = 2.7 * mk, o = car(this.color), lean = still ? 0 : (this.X(cam + 40) - cx - sx * 40) * -.006 * (.3 + rush), bob = still ? 0 : Math.sin(now / 45) * rush * 1.8;
    this.me = [mx, my - w];
    g.save(); g.translate(mx, my + bob); g.fillStyle = "#0005"; g.beginPath(); g.ellipse(0, 0, w * .56, w * .1, 0, 0, 7); g.fill();
    if (s.hot || boost) for (const sgn of [-1, 1]) { const f = w * (boost ? .75 : .4) * (.75 + Math.random() * .4), fx = sgn * w * .22; for (const [c, m] of [["#ff5a1f", 1], ["#ffc21f", .65], ["#fff6c8", .35]]) { g.fillStyle = c; g.beginPath(); g.moveTo(fx - w * .09 * m - w * .02, -w * .1); g.quadraticCurveTo(fx, f * m * .8, fx + w * .09 * m + w * .02, -w * .1); g.fill(); } }
    g.rotate((s.spin && !still ? now / 90 : lean)); if (o.ok) { if (s.spin) g.translate(0, w * .4); g.drawImage(o.c, -w / 2, -w * o.r, w, w * o.r); } g.restore();
    // 速度線
    if (!still && rush + boost > .15) {
      const n = 12 + 46 * Math.min(1, rush + boost * .6) | 0; g.lineCap = "round"; g.strokeStyle = boost ? "#fff3b0d0" : "#ffffff90";
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r0 = .5 + Math.random() * .35, r1 = r0 + .1 + rush * .25, c = Math.cos(a), t = Math.sin(a); if (t > .5 && Math.abs(c) < .5) continue; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.moveTo(W / 2 + c * r0 * W * .55, H * .42 + t * r0 * H * .8); g.lineTo(W / 2 + c * r1 * W * .55, H * .42 + t * r1 * H * .8); g.stroke(); }
    }
    this.fx = this.fx.filter(f => (f.t += dt) < (f.k === "burst" ? .6 : .8));
    for (const f of this.fx) {
      if (f.k === "burst") { const r = f.t / .6; for (let i = 0; i < 16; i++) { const a = i * .393, d = w * (.4 + r * 1.3); g.save(); g.globalAlpha = 1 - r; g.fillStyle = ["#ffcb05", "#fff", "#ff8a1f", "#2fe0e0"][i % 4]; g.translate(mx + Math.cos(a) * d, my - w * .5 + Math.sin(a) * d * .6); g.rotate(a + r * 6); g.fillRect(-7, -7, 14, 14); g.restore(); } }
      else { const [x, y, k] = P(cam + CAR + 2 + f.t * 160, 0, 1.5 + Math.sin(f.t * 3.9) * 5), i = art(f.i), z = Math.max(14, 2.4 * k); if (i.ok) { g.save(); g.translate(x, y); g.rotate(f.t * 9); g.drawImage(i.c, -z / 2, -z / 2, z, z * i.r); g.restore(); } }
    }
    if (s.dust) { g.fillStyle = "#f4f1e8b8"; g.fillRect(0, 0, W, H); }
  }
  sprite(g, p, P, now, s, W) {
    const put = (o, x, y, w) => { if (o && o.ok && x + w > 0 && x - w < W) g.drawImage(o.c, x - w / 2, y - w * o.r, w, w * o.r); };
    if (p.gate !== undefined) {
      const [x, y, k] = P(p.z), hall = ENV[THEME.env[p.gate]].wall, w = 8.2 * k, top = 7.4 * k, bot = 5.4 * k, t = `${THEME.stops[p.gate]}`;
      g.fillStyle = "#17130c"; g.fillRect(x - w, y - top, .5 * k, top); g.fillRect(x + w - .5 * k, y - top, .5 * k, top);
      g.fillStyle = p.gate === this.S ? "#e3261b" : "#ffcb05"; g.fillRect(x - w, y - top, 2 * w, top - bot);
      if (k > 3) { g.fillStyle = p.gate === this.S ? "#fff" : "#17130c"; g.font = `900 ${1.5 * k}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.gate === this.S ? "終點 " + t : t, x, y - (top + bot) / 2, 2 * w * .9); }
    } else if (p.box) {
      const on = s.eligible && !s.hold, [x, y, k] = P(p.z, p.x, .5 + Math.sin(now / 250 + p.x) * .2), w = 2.6 * k; g.save(); g.globalAlpha = on ? 1 : .22; put(pics.box, x, y, w); g.restore();
    } else if (p.car) {
      const c = p.car, [x, y, k] = P(p.z, c.x), w = 2.5 * k, o = car(c.color); g.fillStyle = "#0004"; g.beginPath(); g.ellipse(x, y, w * .55, w * .1, 0, 0, 7); g.fill();
      if (c.flag === 1 && o.ok) { g.save(); g.translate(x, y - w * .4); g.rotate(now / 90); g.drawImage(o.c, -w / 2, -w * o.r / 2, w, w * o.r); g.restore(); } else put(o, x, y, w);
      if (c.flag > 1) put(art(["", "", "ink", "caps", "rocket", "mush"][c.flag]), x, y - w, w * .5);
      if (k > 5) this.tags.push(() => { const fs = Math.max(12, Math.min(20, k * .7)), t = `${c.rank} ${c.name}`; g.font = `700 ${fs}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; const tw = g.measureText(t).width / 2 + 4, ty = y - w * (c.flag > 1 ? 1.55 : .98); if (this.used.some(u => Math.abs(u[0] - x) < u[2] + tw && Math.abs(u[1] - ty) < 20)) return; this.used.push([x, ty, tw]); g.lineWidth = 4; g.strokeStyle = "#17130c"; g.lineJoin = "round"; g.strokeText(t, x, ty); g.fillStyle = "#fff"; g.fillText(t, x, ty); });
    } else { const [x, y, k] = P(p.z, p.x), big = p.w * k; put(pics[p.a] || art(p.a), x, y, big); }
  }
}
globalThis.Scene = Scene;
})();
