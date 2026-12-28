// 比賽規則：不碰畫面，也不碰網路。想調整手感，改 CFG 的數字就好（時間單位是毫秒）。
(() => {
const CFG = {
  boxEvery: 45,      // 每隔幾個字元一個道具箱
  banana: 2000,      // 香蕉皮：暈眩時間
  water: 2500,       // 水球：暈眩時間
  waterFly: 1200,    // 水球飛行時間
  waterCd: 12000,    // 全場兩顆水球之間至少隔多久
  ink: 5000,         // 墨汁：遮住畫面多久
  capsMin: 4,        // 大寫：挑下一個至少幾個字母的單字
  capsMs: 4000,      // 大寫大約影響多久（用來計算無敵時間）
  rocketN: 25, rocketMs: 2500,        // 火箭：衝幾個字元、花多久
  mushMs: 3000, mushMax: 20,          // 衝刺菇：連打多久、最多前進幾個字元
  tail: 3,           // 最後幾個字元一定要自己打
  skidAfter: 3, skid: 700             // 連續打錯幾次會打滑、打滑多久
};
const ITEMS = ["banana", "ink", "caps", "water", "rocket", "mush"];   // 名稱和圖案在 theme.js
const FLAG = {banana:1, water:1, ink:2, caps:3, rocket:4, mush:5};

// 依名次抽道具：前半段沒有，越後面越容易拿到水球和火箭
function roll(rank, n, waterOk, rng = Math.random) {
  if (n < 2) return null;
  const q = (rank - 1) / (n - 1);
  if (q < .5) return null;
  const w = {mush:30, banana:22, ink:14, caps:16, water: waterOk ? 4 + (q - .5) * 24 : 0, rocket: q > .7 ? (q - .7) * 80 : 0};
  let r = rng() * Object.values(w).reduce((a, b) => a + b, 0);
  for (const k in w) if ((r -= w[k]) < 0) return k;
  return "mush";
}
const boxAt = (i, len) => i > 0 && i % CFG.boxEvery === 0 && i < len - 10;

function cleanText(s) {
  return s.normalize("NFKC").replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, "").replace(/ +/g, " ").trim();
}
function stats(p, ms) {
  const m = Math.max(1000, ms - (p.s || 0)) / 60000;
  return {wpm: Math.round(p.k / 5 / m), acc: p.k + p.e ? Math.round(100 * p.k / (p.k + p.e)) : 0};
}

// 一位學生的打字狀態
class Racer {
  constructor(st, old) {
    this.text = st.text; this.st = st; this.len = st.text.length;
    const o = old && old.r === st.round ? old : {};
    this.pos = o.p || 0; this.k = o.k || 0; this.e = o.e || 0; this.s = o.s || 0; this.t = o.t || 0;
    this.streak = 0; this.miss = 0; this.freeze = 0; this.why = ""; this.inkTo = 0; this.capA = this.capB = 0;
    this.auto = null; this.mash = null; this.item = null; this.safe = 0;
  }
  packet() { return {r:this.st.round, p:this.pos, k:this.k, e:this.e, s:this.s, t:this.t}; }
  want(i = this.pos) { const c = this.text[i] || ""; return i >= this.capA && i < this.capB ? c.toUpperCase() : c; }
  get cap() { return Math.max(this.pos, this.len - CFG.tail); }
  key(ch, now, rank, n, waterOk, rng) {
    if (this.t || now < this.st.startAt || now >= this.st.endAt) return "";
    this.tick(now);
    if (now < this.freeze) return "frozen";
    if (this.auto) return "";
    if (this.mash) {
      if (ch.toLowerCase() !== this.mash.key) return "";
      if (this.mash.n < CFG.mushMax && this.pos < this.len - CFG.tail) { this.mash.n++; this.pos++; }
      return "mash";
    }
    if (ch !== this.want()) {
      this.e++; this.streak = 0;
      if (++this.miss >= CFG.skidAfter) { this.miss = 0; this.freeze = now + CFG.skid; this.why = "skid"; return "skid"; }
      return "err";
    }
    this.pos++; this.k++; this.streak++; this.miss = 0;
    if (this.pos >= this.len) { this.t = Math.max(1, Math.round(now - this.st.startAt)); return "fin"; }
    if (this.st.items && !this.item && boxAt(this.pos, this.len) && (this.item = roll(rank, n, waterOk, rng))) return "item";
    return "ok";
  }
  use(now, rng = Math.random) {
    const it = this.item;
    if (!it || this.t || this.auto || this.mash || now < this.freeze || now < this.st.startAt || now >= this.st.endAt) return null;
    if (it === "rocket" || it === "mush") {
      if (this.pos >= this.len - CFG.tail) return null;
      if (it === "rocket") this.auto = {a:this.pos, b:Math.min(this.pos + CFG.rocketN, this.len - CFG.tail), at:now};
      else this.mash = {key: rng() < .5 ? "f" : "j", to: now + CFG.mushMs, n:0};
    }
    this.item = null;
    return it;
  }
  tick(now) {
    if (this.auto) {
      const {a, b, at} = this.auto, f = Math.min(1, (now - at) / CFG.rocketMs);
      this.pos = a + Math.floor((b - a) * f);
      if (f >= 1) this.auto = null;
    }
    if (this.mash && now >= this.mash.to) this.mash = null;
  }
  hit(kind, now) {
    if (this.t || this.auto) return false;
    if (kind === "banana" || kind === "water") {
      const d = CFG[kind]; this.freeze = Math.max(this.freeze, now + d); this.why = kind; this.s += d; this.mash = null; this.streak = 0;
      this.safe = now + d + this.st.shield;
    } else if (kind === "ink") { this.inkTo = now + CFG.ink; this.safe = this.inkTo + this.st.shield; }
    else if (kind === "caps") {
      const re = /[A-Za-z][A-Za-z']*/g; re.lastIndex = this.pos + 1;      // 挑後面一個單字，整個字都要大寫
      let i = this.len, j = i, m; while ((m = re.exec(this.text))) if (m[0].length >= CFG.capsMin && this.text[m.index - 1] === " ") { i = m.index; j = i + m[0].length; break; }
      this.capA = i; this.capB = j; this.safe = now + CFG.capsMs + this.st.shield;
    }
    return true;
  }
}

const BOT = "小虎 阿寶 米奇 豆豆 皮皮 可樂 布丁 花生 奇奇 波波 麻糬 小熊 栗子 芋圓 毛毛 糖糖 咚咚 飛飛 露露 樂樂 年糕 泡芙 果凍 海苔 貝果 吐司 椰子 桃子 梅子 南瓜 蘿蔔 玉米 小麥 芝麻 豆花 仙草 蛋塔 鬆餅 奶茶 可可 薯條 飯糰 壽司 拉麵 丸子 湯圓 鳳梨 芒果 香瓜 葡萄 荔枝 草莓 藍莓 核桃 杏仁".split(" ");
function makeBots(n, taken = 0) {
  return Array.from({length:n}, (_, i) => {
    const u = (Math.random() + Math.random() + Math.random()) / 3;      // 大多數落在中間
    return {id:"bot" + i, n:"電腦" + BOT[i % BOT.length], c:(i + taken) % 10, on:true, bot:true, cps: 1.2 + u * 3.4};
  });
}

// 房間主持：跑在老師的電腦上，決定名次、道具命中、何時結束
class Engine {
  constructor(net, code) {
    this.net = net; this.base = "rooms/" + code; this.code = code;
    this.players = {}; this.prog = {}; this.used = {}; this.bots = []; this.fx = {}; this.guard = {}; this.ev = [];
    this.st = null; this.waterAt = 0; this.seq = 0; this.pending = []; this.onchange = () => {}; this.unsubs = [];
  }
  async open(st) {
    const b = this.base, old = await this.net.get(b + "/state");
    if (old && !st) {
      this.st = old;
      const ro = JSON.parse(await this.net.get(b + "/roster") || "[]"), bd = JSON.parse(await this.net.get(b + "/board") || "{}");
      const res = await this.net.get(b + "/results"); this.results = res ? JSON.parse(res) : null;
      const bots = makeBots(55);
      ro.forEach((r, i) => { if (r[0].startsWith("bot")) {
        const k = Object.assign(bots[+r[0].slice(3)], {n:r[1], c:r[2]}), row = (bd.r === old.round && bd.l || []).find(x => x[0] === i);
        this.reset(k); if (row) { k.p = k.k = row[1]; k.t = row[3] || 0; } this.bots.push(k);
      }});
    } else { this.st = st; }
    this.last = this.net.now();
    this.unsubs = [
      this.net.sub(b + "/players", v => { this.players = v || {}; this.roster(); this.onchange(); }),
      this.net.sub(b + "/progress", v => { this.prog = v || {}; }),
      this.net.sub(b + "/use", v => {
        for (const id in v || {}) { const u = v[id], key = u.r + ":" + u.n; if (this.used[id] !== key) { this.used[id] = key; if (u.r === this.st.round && this.st.phase === "race" && this.net.now() - u.at < 8000) this.fire(id, u.k); } }
      })
    ];
  }
  close() { this.unsubs.forEach(f => f()); }
  reset(k) { Object.assign(k, {p:0, k:0, e:0, s:0, t:0, f:0, item:null, useAt:0, box:0}); }
  setBots(n) {
    n = Math.max(0, Math.min(55, n | 0));
    this.bots = this.bots.slice(0, n).concat(makeBots(n).slice(this.bots.length)); this.bots.forEach(b => this.reset(b)); this.roster(); this.onchange();
  }
  all() {
    const r = this.st.round, L = [];
    for (const id in this.players) {
      const a = this.players[id], q = this.prog[id], p = q && q.r === r ? q : {p:0, k:0, e:0, s:0, t:0};
      L.push({id, n:String(a.n), c:a.c | 0, on:a.on !== false, p:Math.min(p.p, this.st.text.length), k:p.k, e:p.e, s:p.s, t:p.t});
    }
    return L.concat(this.bots.map(b => ({id:b.id, n:b.n, c:b.c, on:true, bot:true, p:Math.floor(b.p || 0), k:Math.floor(b.k || 0), e:Math.floor(b.e || 0), s:b.s || 0, t:b.t || 0})));
  }
  ranked() { return this.all().sort((a, b) => a.t && b.t ? a.t - b.t : a.t ? -1 : b.t ? 1 : b.p - a.p); }
  roster() {
    const s = JSON.stringify(this.all().map(a => [a.id, a.n, a.c]));
    if (s !== this.rs) { this.rs = s; this.ids = JSON.parse(s).map(a => a[0]); this.net.set(this.base + "/roster", s); }
  }
  async setState(patch) { this.st = {...this.st, ...patch}; await this.net.set(this.base + "/state", this.st); this.onchange(); }
  async start(o) {                       // o: text, title, limit(秒), items, shield(毫秒), kb
    const now = this.net.now();
    this.bots.forEach(b => this.reset(b)); this.fx = {}; this.guard = {}; this.ev = []; this.pending = []; this.waterAt = now + 5000 + 15000; this.results = null; this.bs = "";
    await this.net.set(this.base + "/results", null);
    await this.net.set(this.base + "/progress", null);
    await this.net.set(this.base + "/fx", null);
    await this.setState({phase:"race", round:this.st.round + 1, text:o.text, title:o.title, items:o.items, shield:o.shield, kb:o.kb, startAt:now + 5000, endAt:now + 5000 + o.limit * 1000});
    this.last = now; this.publish(now);
  }
  lobby() { return this.setState({phase:"lobby"}); }
  kick(id) { this.net.set(this.base + "/players/" + id, null); this.net.set(this.base + "/progress/" + id, null); }
  say(k, from, to, o) { this.ev.push({i:++this.seq, k, o, f:from, t:to, at:Math.round(this.net.now())}); this.ev = this.ev.slice(-6); }
  strike(kind, who, now, by = "") {
    const d = kind === "caps" ? CFG.capsMs : CFG[kind];
    this.fx[who.id] = {k:kind, to:now + d}; this.guard[who.id] = now + d + this.st.shield;
    const b = this.bots.find(x => x.id === who.id);
    if (b) { if (FLAG[kind] === 1) { b.f = now + d; b.s += d; } else b.slow = now + d; }
    else this.net.set(this.base + "/fx/" + who.id, {r:this.st.round, i:++this.seq + "-" + now, k:kind, b:by});
  }
  fire(id, kind) {
    const now = this.net.now(), R = this.ranked(), me = R.find(x => x.id === id);
    if (!me || !(kind in FLAG)) return;
    if (kind === "rocket" || kind === "mush") {
      const d = kind === "rocket" ? CFG.rocketMs : CFG.mushMs;
      this.fx[id] = {k:kind, to:now + d}; if (kind === "rocket") this.guard[id] = now + d;
      return this.say(kind, me.n, [], id);
    }
    if (kind === "water") { this.waterAt = now + CFG.waterCd; this.pending.push({at:now + CFG.waterFly, id}); return this.say("fly", me.n, [], id); }
    const live = R.filter(x => !x.t && x.id !== id && x.on), open = x => !(this.guard[x.id] > now);
    const front = live.slice(0, Math.max(1, Math.ceil(R.length / 3))).filter(open);
    let T;
    if (kind === "ink" || kind === "caps") T = live.slice(0, kind === "ink" ? 5 : 3).filter(open);
    else { T = []; if (front.length) T.push(front[Math.random() * front.length | 0]); }
    T.forEach(x => this.strike(kind, x, now, me.n)); this.say(kind, me.n, T.map(x => x.n), id);
  }
  splash(w, now) {
    const R = this.ranked(), T = R.filter(x => !x.t && x.on).slice(0, 8).filter(x => x.id !== w.id && !(this.guard[x.id] > now)).slice(0, 3);   // 前三名若還在無敵，就輪到後面幾位
    T.forEach(x => this.strike("water", x, now, (R.find(y => y.id === w.id) || {n:""}).n)); this.say("water", (R.find(x => x.id === w.id) || {n:"?"}).n, T.map(x => x.n), w.id);
  }
  stepBots(now, dt) {
    const len = this.st.text.length, R = this.ranked();
    for (const b of this.bots) {
      if (b.t || now < b.f) continue;
      const fx = this.fx[b.id], on = fx && fx.to > now ? fx.k : "", was = b.p, lim = Math.max(b.p, len - CFG.tail);
      if (on === "rocket") b.p = Math.min(lim, b.p + dt * CFG.rocketN / CFG.rocketMs);
      else if (on === "mush") b.p = Math.min(lim, b.p + dt * .0058);
      else {
        const d = dt / 1000 * b.cps * (on ? .55 : 1) * (.7 + Math.random() * .6);
        b.p += d; b.k += d; b.e += d * .05;
        const box = Math.floor(b.p / CFG.boxEvery);
        if (this.st.items && !b.item && box > Math.floor(was / CFG.boxEvery) && boxAt(box * CFG.boxEvery, len)) {
          b.item = roll(R.findIndex(x => x.id === b.id) + 1, R.length, now > this.waterAt); b.useAt = now + 1000 + Math.random() * 4000;
        }
      }
      if (b.p >= len) { b.p = len; b.t = Math.round(now - this.st.startAt); continue; }
      if (b.item && now > b.useAt) { const k = b.item; b.item = null; this.fire(b.id, k); }
    }
  }
  tick() {
    const now = this.net.now(); let dt = Math.min(1500, now - this.last); this.last = now;
    if (!this.st || this.st.phase !== "race" || now < this.st.startAt) return;
    if (now < this.st.endAt) {
      this.stepBots(now, dt);
      const due = this.pending.filter(w => w.at <= now); this.pending = this.pending.filter(w => w.at > now); due.forEach(w => this.splash(w, now));
    }
    if (now - (this.pubAt || 0) > 900) this.publish(now);
    const A = this.all();
    if (now > this.st.endAt + 1200 || (A.length && A.every(a => a.t || !a.on) && A.some(a => a.t))) this.finish();
  }
  flag(id, now) { const f = this.fx[id]; return f && f.to > now ? FLAG[f.k] : 0; }
  publish(now) {
    this.pubAt = now; this.roster();
    const s = JSON.stringify({r:this.st.round, w:this.waterAt, l:this.ranked().map(a => [this.ids.indexOf(a.id), a.p, this.flag(a.id, now), a.t || 0]), ev:this.ev});
    if (s !== this.bs) { this.bs = s; this.net.set(this.base + "/board", s); }
  }
  async finish() {
    if (this.st.phase !== "race") return;
    const now = this.net.now(), len = this.st.text.length, used = Math.max(1000, Math.min(now, this.st.endAt) - this.st.startAt);
    this.results = this.ranked().map((a, i) => { const s = stats(a, a.t || used); return {id:a.id, n:a.n, c:a.c, rank:i + 1, t:a.t || 0, wpm:s.wpm, acc:s.acc, pct:Math.floor(100 * a.p / len)}; });
    this.st = {...this.st, phase:"done"};
    await this.net.set(this.base + "/results", JSON.stringify(this.results));
    await this.setState({});
  }
}
globalThis.Core = {CFG, ITEMS, FLAG, roll, boxAt, cleanText, stats, Racer, Engine, makeBots};
})();
