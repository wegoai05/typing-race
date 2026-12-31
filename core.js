// 比賽規則：不碰畫面，也不碰網路。想調整手感，改 CFG 的數字就好（時間單位是毫秒）。
(() => {
const CFG = {
  // 干擾程度：dur 效果時間倍數，shield 被打中後多久不會再中，max 一場最多中幾次，atk 抽到攻擊道具的比重，aim 一次最多影響幾人（banana 往後，ink 和 caps 往前，water 是領先的幾名，dog 是前後各幾名）
  lv: 2,             // 現在用哪一種：0 多、1 中、2 少
  levels: [
    {dur:1, shield:2000, max:99, atk:1, aim:{banana:5, ink:5, caps:10, water:5, dog:5}},        // 多
    {dur:.8, shield:12000, max:6, atk:.7, aim:{banana:5, ink:5, caps:10, water:5, dog:5}},      // 中
    {dur:.6, shield:15000, max:3, atk:.12, aim:{banana:5, ink:5, caps:10, water:5, dog:5}}      // 少
  ],
  boxEvery: 50,                    // 每隔幾個字元一個道具箱
  refocus: 1000,                   // 道具結束後，最多給多久找回位置才繼續計算打字速度
  banana: 2000,      // 香蕉皮：暈眩時間
  water: 2500,       // 水球：暈眩時間
  waterFly: 1200,    // 水球飛行時間
  waterCd: 12000,    // 全場兩顆水球之間至少隔多久
  ink: 4000,         // 粉筆灰：遮住畫面多久
  dog: 3000,         // 貴賓狗：擋住畫面多久，不隨干擾程度變短
  dogGap: 2000,      // 貴賓狗和班導點名比較溫和，所以上一個道具結束 2 秒後就能中，也不受一場最多中幾次的限制
  capsMin: 4,        // 大寫：挑下一個至少幾個字母的單字
  capsMs: 4000,      // 大寫大約影響多久（用來計算無敵時間）
  rocketMs: 5000, rocketMin: 18, rocketMax: 40,   // 校車：自動衝刺多久、最少和最多前進幾個字元（依自己的速度算）
  dashN: 8, dashMs: 1500, dashWin: 1000, dashPre: 200,      // 起跑加速：出現「跑！」後 dashWin 毫秒內按 Enter 才算（早 dashPre 毫秒以內也算準），衝幾個字元、花多久
  handover: 1500,    // 校車快到站前多久，先讓學生看到接下來要打的字
  mushMs: 4000, mushMax: 32, mushFront: 16,          // 麵包（無敵星星）：狂按多久、後半段和前半段的人最多前進幾個字元
  bump: 900,         // 被無敵的人撞到：跌倒多久。不算進每場被打中的次數
  tail: 3,           // 最後幾個字元一定要自己打
  skidAfter: 3, skid: 700             // 連續打錯幾次會打滑、打滑多久
};
const ITEMS = ["banana", "ink", "caps", "water", "dog", "rocket", "mush"];   // 名稱和圖案在 theme.js
const kinds = zh => zh ? ITEMS.filter(k => k !== "caps") : ITEMS;      // 班導點名要打大寫，中打用不到
const FLAG = {bump:1, banana:1, water:1, ink:2, caps:3, rocket:4, mush:5, dog:6};

const level = st => CFG.levels[st && st.lv] || CFG.levels[0], lasts = (kind, st) => kind === "bump" ? CFG.bump : kind === "dog" ? CFG.dog : CFG[kind === "caps" ? "capsMs" : kind] * level(st).dur;

// 依名次抽道具：人人都有，越後面越容易抽到強的（麵包、校車、哨子），領先的人多半是往後灑的牛奶瓶
const DOG = 8;      // 貴賓狗一次最多擋十個人，機率要低
function odds(rank, n, waterOk, atk = 1) {
  const q = n > 1 ? (rank - 1) / (n - 1) : 1, ahead = Math.min(1, (rank - 1) / 5), behind = Math.min(1, (n - rank) / 5);
  return {banana:(90 - 85 * q) * behind * atk, ink:(14 + 6 * Math.sin(Math.PI * q)) * ahead * atk, caps:14 * ahead * atk, water:waterOk && q > .4 ? 60 * (q - .4) * atk : 0, dog:DOG * atk, mush:6 + 36 * q, rocket:2 + 34 * q * q};
}
function roll(rank, n, waterOk, rng = Math.random, atk = 1, zh = false) {
  const w = odds(rank, n, waterOk, atk); if (zh) delete w.caps; let r = rng() * Object.values(w).reduce((a, b) => a + b, 0);
  for (const k in w) if ((r -= w[k]) < 0) return k;
  return "mush";
}
const boxAt = (i, len) => i > 0 && i % CFG.boxEvery === 0 && i < len - 10;

// 校車前進幾個字元：前半段的人和自己打字差不多，後半段的人多衝一點
const ride = (cps, back) => Math.round(Math.max(back ? 30 : CFG.rocketMin, Math.min(CFG.rocketMax, cps * CFG.rocketMs / 1000 * (back ? 1.5 : 1.1))));

function cleanText(s) {
  return s.normalize("NFKC").replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").replace(/[^\x20-\x7e]/g, "").replace(/ +/g, " ").trim();
}
function stats(p, ms) {
  const m = Math.max(1000, ms - (p.s || 0)) / 60000;
  return {wpm: Math.round(p.k / 5 / m), acc: p.k + p.e ? Math.round(100 * p.k / (p.k + p.e)) : 0};
}

const size = st => st.text.length * (st.zh ? 5 : 1);      // 賽道長度。中打一個字算 5 個單位，見 zh.js

// 一位學生的打字狀態
class Racer {
  constructor(st, old) {
    this.text = st.text; this.st = st; this.len = st.text.length;
    const o = old && old.r === st.round ? old : {};
    this.pos = o.p || 0; this.k = o.k || 0; this.e = o.e || 0; this.s = o.s || 0; this.t = o.t || 0;
    this.streak = 0; this.best = 0; this.miss = 0; this.freeze = 0; this.why = ""; this.inkTo = 0; this.dogTo = 0; this.capA = this.capB = 0;
    this.auto = null; this.mash = null; this.item = null; this.next = null; this.usedAt = 0; this.safe = 0; this.run = 0; this.most = CFG.mushMax; this.tried = false; this.grace = {key:"", to:0};
    this.at = 0; this.hold = 0; this.typed = 0;
  }
  packet() { return {r:this.st.round, p:this.pos, k:this.k, e:this.e, s:Math.round(this.s), t:this.t}; }
  // 打字速度的計時：用道具、被道具影響的時間都累計到 s，不算進 WPM。剛恢復時多給一點時間找回位置，一開始打字就繼續計時
  clock(now) {
    const from = Math.max(this.at, this.st.startAt), on = this.at > 0; this.at = now;
    if (!on || now <= from || this.t) return;
    const end = this.capped() ? now : this.hold && this.typed < this.hold ? this.hold + CFG.refocus : this.hold;
    this.s += Math.max(0, Math.min(now, end) - from);
  }
  get fair() { return !this.capped() && this.at >= Math.max(this.inkTo, this.dogTo); }      // 粉筆灰和大寫單字期間打的字，速度和正確率都不計
  want(i = this.pos) { const c = this.text[i] || ""; return i >= this.capA && i < this.capB ? c.toUpperCase() : c; }
  capped(i = this.pos) { return i >= this.capA && i < this.capB; }
  get tail() { return CFG.tail; }
  key(ch, now, rank, n, waterOk, rng) {
    if (this.t || now < this.st.startAt || now >= this.st.endAt) return "";
    this.tick(now);
    if (now < this.freeze) return "frozen";
    const fair = this.fair;
    if (this.auto) { if (now < this.auto.at + this.auto.ms - CFG.handover) return ""; this.arrive(now); }
    if (this.mash) {
      if (ch.toLowerCase() !== this.mash.key) return "";
      if (this.mash.n < this.most && this.pos < this.len - this.tail) { this.mash.n++; this.pos++; }
      return "mash";
    }
    if (now < this.grace.to && ch.toLowerCase() === this.grace.key && ch.toLowerCase() !== this.want().toLowerCase()) return "";      // 狂按剛結束，多按的幾下不算錯
    if (this.capped() ? ch !== this.want() : ch.toLowerCase() !== this.want().toLowerCase()) {      // 平常不分大小寫，被點名的單字才要大寫
      this.typed = now; if (fair) this.e++;
      this.streak = 0;
      if (++this.miss >= CFG.skidAfter) { this.miss = 0; this.freeze = now + CFG.skid; this.why = "skid"; return "skid"; }
      return "err";
    }
    this.typed = now; if (fair) this.k++;
    this.pos++; this.best = Math.max(this.best, ++this.streak); this.miss = 0;
    if (this.pos >= this.len) { this.t = Math.max(1, Math.round(now - this.st.startAt)); return "fin"; }
    return this.box(now, rank, n, waterOk, rng) || "ok";
  }
  take(it) { if (!it) return ""; if (this.item) this.next = it; else this.item = it; return "item"; }      // 最多存兩個，先拿到的先用
  box(now, rank, n, waterOk, rng) {      // 剛好打到道具箱：抽道具
    if (this.st.items && !(this.item && this.next) && boxAt(this.pos, this.len)) {
      const back = n > 1 && (rank - 1) / (n - 1) >= .5;
      if (this.st.demo) { this.bag = this.bag?.length ? this.bag : [...kinds(this.st.zh)].sort(() => Math.random() - .5); this.run = ride(this.k * 1000 / Math.max(1000, now - this.st.startAt - this.s), back); this.most = CFG.mushMax; return this.take(this.bag.pop()); }      // 自己練習：每種道具輪流拿
      this.run = ride(this.k * 1000 / Math.max(1000, now - this.st.startAt - this.s), back); this.most = back ? CFG.mushMax : CFG.mushFront;
      return this.take(roll(rank, n, waterOk, rng, level(this.st).atk, this.st.zh));
    }
    return "";
  }
  // 起跑加速：每場只能試一次，太早按就沒有
  launch(now) {
    const d = this.st.startAt - now; if (this.tried || this.pos > 3 || this.t || this.auto || d < -CFG.dashWin || d > 3000) return "";
    this.tried = true; if (d > CFG.dashPre) return "early";
    this.clock(now); const at = Math.max(now, this.st.startAt);
    this.auto = {a:this.pos, b:Math.min(this.pos + CFG.dashN, this.len - CFG.tail), at, ms:CFG.dashMs, dash:true}; this.hold = at + CFG.dashMs; return "dash";
  }
  use(now, rng = Math.random) {
    const it = this.item;
    if (!it || now - this.usedAt < 500 || this.t || this.auto || this.mash || now < this.freeze || now < this.st.startAt || now >= this.st.endAt) return null;
    this.clock(now);
    if (it === "rocket" || it === "mush") {
      if (this.pos >= this.len - this.tail) return null;
      if (it === "rocket") this.auto = {a:this.pos, b:Math.min(this.pos + this.run, this.len - this.tail), at:now, ms:CFG.rocketMs};
      else this.mash = {key: rng() < .5 ? "f" : "j", to: now + CFG.mushMs, n:0};
      this.hold = now + (it === "rocket" ? CFG.rocketMs : CFG.mushMs);
    }
    this.item = this.next; this.next = null; this.usedAt = now;      // 第二個自動遞補；半秒內連按不會一次用掉兩個
    return it;
  }
  arrive(now) { this.hold = Math.min(this.hold, now); this.pos = this.auto.b; this.auto = null; }
  tick(now) {
    this.clock(now);
    if (this.auto) {
      const {a, b, at, ms} = this.auto, f = Math.max(0, Math.min(1, (now - at) / ms));
      this.pos = a + Math.floor((b - a) * f);
      if (f >= 1) this.arrive(now);
    }
    if (this.mash && now >= this.mash.to) { this.grace = {key:this.mash.key, to:now + 600}; this.mash = null; }
  }
  hit(kind, now) {
    if (this.t || this.auto || this.mash) return false;
    this.clock(now);
    if (kind === "bump") { this.freeze = Math.max(this.freeze, now + CFG.bump); this.why = kind; this.hold = this.freeze; return true; }
    if (kind === "banana" || kind === "water") {
      const d = lasts(kind, this.st); this.freeze = Math.max(this.freeze, now + d); this.why = kind; this.hold = this.freeze; this.streak = 0;
      this.safe = now + d + this.st.shield;
    } else if (kind === "dog") { this.dogTo = this.hold = now + lasts(kind, this.st); this.safe = this.dogTo + this.st.shield;
    } else if (kind === "ink") { this.inkTo = this.hold = now + lasts(kind, this.st); this.safe = this.inkTo + this.st.shield; }
    else if (kind === "caps") {
      const re = /[A-Za-z][A-Za-z']*/g; re.lastIndex = this.pos + 1;      // 挑後面一個單字，整個字都要大寫
      let i = this.len, j = i, m; while ((m = re.exec(this.text))) if (m[0].length >= CFG.capsMin && this.text[m.index - 1] === " ") { i = m.index; j = i + m[0].length; break; }
      this.capA = i; this.capB = j; this.safe = now + lasts(kind, this.st) + this.st.shield;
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
    this.players = {}; this.left = {}; this.prog = {}; this.used = {}; this.bots = []; this.fx = {}; this.guard = {}; this.hits = {}; this.bumped = {}; this.was = null; this.ev = [];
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
      this.net.sub(b + "/players", v => {
        const old = this.players, r = this.st.round, race = this.st.phase === "race"; this.players = v || {};
        if (race) for (const id in old) { const p = this.prog[id]; if (!this.players[id] && p && p.r === r && p.t) this.left[id] = old[id]; }      // 跑完才退出的人，成績要留著
        this.roster(); if (race && this.bs) this.publish(this.net.now()); this.onchange(); }),
      this.net.sub(b + "/progress", v => { this.prog = v || {}; }),
      this.net.sub(b + "/use", v => {
        for (const id in v || {}) { const u = v[id], key = u.r + ":" + u.n; if (this.used[id] !== key) { this.used[id] = key; if (u.r === this.st.round && this.st.phase === "race" && this.net.now() - u.at < 8000) this.fire(id, u.k === "ink" && u.n % 1 ? "dog" : u.k); } }
      })
    ];
  }
  close() { this.unsubs.forEach(f => f()); }
  reset(k) { Object.assign(k, {p:0, k:0, e:0, s:0, t:0, f:0, item:null, next:null, useAt:0, box:0, run:0, go:0}); }
  setBots(n, names, wpm, aces = []) {      // names：自己練習時用的角色名單，每場隨機抽；wpm：一個班的實際速度，照這個分布分給電腦同學；aces：幾個高手的速度，其他人照舊
    n = Math.max(0, Math.min(55, n | 0));
    this.bots = this.bots.slice(0, n).concat(makeBots(n).slice(this.bots.length)); this.bots.forEach(b => this.reset(b));
    if (names) {      // 自己練習每場重抽；開房間時，已經加入的電腦同學維持原名，只替新來的取名。同一場不重複
      const old = b => !wpm && !aces.length && b.named, used = new Set([...this.bots.filter(old), ...Object.values(this.players)].map(b => String(b.n).replace(/^\d+ */, ""))), L = names.filter(x => !used.has(x));
      this.bots.forEach(b => { if (old(b)) return; if (L.length) b.n = L.splice(Math.random() * L.length | 0, 1)[0]; b.named = true; b.c = (b.c | 0) + (Math.random() < .2 ? (1 + (Math.random() * 8 | 0)) / 100 : 0); });      // 約兩成穿動物造型
    }
    if (wpm) { let L = []; this.bots.forEach(b => { if (!L.length) L = [...wpm]; b.cps = L.splice(Math.random() * L.length | 0, 1)[0] / 12 * (.95 + Math.random() * .1); }); }      // 每場上下差 5% 以內
    else if (this.real) { const M = makeBots(n); this.bots.forEach((b, i) => b.cps = M[i].cps); }
    this.real = !!(wpm || aces.length); const B = [...this.bots]; aces.forEach(w => { if (B.length) B.splice(Math.random() * B.length | 0, 1)[0].cps = w / 12 * (.95 + Math.random() * .1); });
    this.roster(); this.onchange();
  }
  all() {
    const r = this.st.round, L = [], P = {...this.players}; for (const id in this.left) P[id] ||= {...this.left[id], on:false};
    for (const id in P) {
      const a = P[id], q = this.prog[id], p = q && q.r === r ? q : {p:0, k:0, e:0, s:0, t:0};
      L.push({id, n:String(a.n), c:+a.c || 0, on:a.on !== false, p:Math.min(p.p, size(this.st)), k:p.k, e:p.e, s:p.s, t:p.t});
    }
    return L.concat(this.bots.map(b => ({id:b.id, n:b.n, c:b.c, on:true, bot:true, p:Math.floor(b.p || 0), k:Math.floor(b.k || 0), e:Math.floor(b.e || 0), s:b.s || 0, t:b.t || 0})));
  }
  ranked() { return this.all().sort((a, b) => a.t && b.t ? a.t - b.t : a.t ? -1 : b.t ? 1 : b.p - a.p); }
  roster() {
    const s = JSON.stringify(this.all().map(a => a.on || this.left[a.id] ? [a.id, a.n, a.c] : [a.id, a.n, a.c, 0]));
    if (s !== this.rs) { this.rs = s; this.ids = JSON.parse(s).map(a => a[0]); this.net.set(this.base + "/roster", s); }
  }
  async setState(patch) { this.st = {...this.st, ...patch}; await this.net.set(this.base + "/state", this.st); this.onchange(); }
  async start(o) {                       // o: text, title, limit(秒), items, lv(干擾程度), kb
    const now = this.net.now();
    this.bots.forEach(b => this.reset(b)); this.fx = {}; this.guard = {}; this.hits = {}; this.bumped = {}; this.left = {}; this.was = null; this.ev = []; this.pending = []; this.waterAt = now + 5000 + 10000; this.results = null; this.bs = "";
    await this.net.set(this.base + "/results", null);
    await this.net.set(this.base + "/progress", null);
    await this.net.set(this.base + "/fx", null);
    await this.setState({phase:"race", round:this.st.round + 1, text:o.text, title:o.title, items:o.items, demo:!!o.demo, lv:o.lv, zh:!!o.zh, gap:o.gap || [], zy:o.zy || "", shield:CFG.levels[o.lv].shield, kb:o.kb, startAt:now + 5000, endAt:now + 5000 + o.limit * 1000});
    this.last = now; this.publish(now);
  }
  lobby() { this.left = {}; this.roster(); return this.setState({phase:"lobby"}); }
  kick(id) { this.net.set(this.base + "/players/" + id, null); this.net.set(this.base + "/progress/" + id, null); }
  say(k, from, to, o) { this.ev.push({i:++this.seq, k, o, f:from, t:to, at:Math.round(this.net.now())}); this.ev = this.ev.slice(-6); }
  strike(kind, who, now, by = "") {
    const d = lasts(kind, this.st); this.hits[who.id] = (this.hits[who.id] || 0) + 1;
    this.fx[who.id] = {k:kind, to:now + d}; this.guard[who.id] = now + d + this.st.shield;
    const b = this.bots.find(x => x.id === who.id);
    if (b) { if (FLAG[kind] === 1) { b.f = now + d; b.s += d; } else b.slow = now + d; }
    else this.net.set(this.base + "/fx/" + who.id, {r:this.st.round, i:++this.seq + "-" + now, k:kind, b:by});
  }
  fire(id, kind) {
    const now = this.net.now(), R = this.ranked(), me = R.find(x => x.id === id);
    if (!me || !(kind in FLAG) || !kinds(this.st.zh).includes(kind)) return;
    if (kind === "rocket" || kind === "mush") {
      const d = kind === "rocket" ? CFG.rocketMs : CFG.mushMs;
      this.fx[id] = {k:kind, to:now + d}; this.guard[id] = Math.max(this.guard[id] || 0, now + d);
      return this.say(kind, me.n, [], id);
    }
    if (kind === "water") { this.waterAt = now + CFG.waterCd; this.pending.push({at:now + CFG.waterFly, id}); return this.say("fly", me.n, [], id); }
    // 從自己往外找最近的幾個人：牛奶往後灑，其他往前
    const i = R.indexOf(me), ahead = R.slice(0, i).reverse().filter(x => !x.t), behind = R.slice(i + 1);
    const side = kind === "banana" ? (behind.length || !this.st.demo ? behind : ahead) : ahead.length || !this.st.demo ? ahead : behind;      // 練習時，那個方向沒人就換另一邊
    const soft = kind === "dog" || kind === "caps", near = level(this.st).aim.dog, can = L => L.filter(x => !x.t && x.on && (soft ? !this.fx[x.id] || this.fx[x.id].to + CFG.dogGap < now : this.canHit(x, now))), ten = level(this.st).aim.caps;
    const T = kind === "dog" ? can(R.slice(Math.max(0, i - near), i).reverse().concat(R.slice(i + 1, i + 1 + near))) : kind === "caps" ? (L => L.length ? L : can(behind.slice(0, ten)))(can(ahead.slice(0, ten))) : can(side).slice(0, level(this.st).aim[kind]);
    T.forEach(x => this.strike(kind, x, now, me.n));
    this.say(kind, me.n, T.map(x => x.n), id);      // 班導點名：前面沒有人可以點，就點後面的，不讓道具落空
  }
  canHit(x, now) { return !(this.guard[x.id] > now) && (this.hits[x.id] || 0) < level(this.st).max; }
  splash(w, now) {
    const R = this.ranked(), T = R.filter(x => !x.t && x.on).slice(0, 10).filter(x => x.id !== w.id && this.canHit(x, now)).slice(0, level(this.st).aim.water);   // 前五名若還在無敵，就輪到後面幾位
    T.forEach(x => this.strike("water", x, now, (R.find(y => y.id === w.id) || {n:""}).n)); this.say("water", (R.find(x => x.id === w.id) || {n:"?"}).n, T.map(x => x.n), w.id);
  }
  // 無敵衝刺：這一小段時間內被他超過的人都會被撞倒
  ram(now) {
    const A = this.all(), was = this.was || {}; this.was = Object.fromEntries(A.map(a => [a.id, a.p]));
    for (const a of A) {
      const f = this.fx[a.id]; if (!f || f.k !== "mush" || f.to < now - 300 || a.t) continue;
      const T = A.filter(x => x.id !== a.id && !x.t && x.on && was[x.id] >= was[a.id] && x.p < a.p && x.p > 0 && !(this.bumped[x.id] > now) && !(this.fx[x.id] && this.fx[x.id].to > now && FLAG[this.fx[x.id].k] > 3));
      T.forEach(x => { this.bumped[x.id] = now + 4000; const b = this.bots.find(y => y.id === x.id); if (b) { b.f = Math.max(b.f, now + CFG.bump); b.s += CFG.bump; } else this.net.set(this.base + "/fx/" + x.id, {r:this.st.round, i:++this.seq + "-" + now, k:"bump", b:a.n}); if (!(this.fx[x.id]?.to > now)) this.fx[x.id] = {k:"bump", to:now + CFG.bump}; });
      if (T.length) this.say("bump", a.n, T.slice(0, 5).map(x => x.n), a.id);
    }
  }
  stepBots(now, dt) {
    const len = size(this.st), R = this.ranked();
    for (const b of this.bots) {
      if (b.t || now < b.f) continue;
      if (!b.go) { b.go = 1; if (Math.random() < .3) b.p += CFG.dashN; }      // 有三成的電腦同學會起跑加速
      const fx = this.fx[b.id], on = fx && fx.to > now ? fx.k : "", was = b.p, lim = Math.max(b.p, len - CFG.tail);
      if (on) b.s += dt;
      if (on === "rocket") b.p = Math.min(lim, b.p + dt * b.run / CFG.rocketMs);
      else if (on === "mush") b.p = Math.min(lim, b.p + dt * b.most / CFG.mushMs * .8);
      else {
        const d = dt / 1000 * b.cps * (on ? .55 : 1) * (.7 + Math.random() * .6);
        b.p += d; if (!on) { b.k += d; b.e += d * .05; }
        const box = Math.floor(b.p / CFG.boxEvery);
        if (this.st.items && !(b.item && b.next) && box > Math.floor(was / CFG.boxEvery) && boxAt(box * CFG.boxEvery, len)) {
          const rk = R.findIndex(x => x.id === b.id), back = R.length > 1 && rk / (R.length - 1) >= .5;
          const it = roll(rk + 1, R.length, now > this.waterAt, Math.random, level(this.st).atk, this.st.zh), wait = now + 1000 + Math.random() * 4000; if (b.item) b.next = it; else { b.item = it; b.useAt = wait; }
          b.run = ride(b.cps, back); b.most = back ? CFG.mushMax : CFG.mushFront;
        }
      }
      if (b.p >= len) { b.p = len; b.t = Math.round(now - this.st.startAt); continue; }
      if (b.item && now > b.useAt) { const k = b.item; b.item = b.next; b.next = null; b.useAt = now + 1000 + Math.random() * 4000; this.fire(b.id, k); }
    }
  }
  tick() {
    const now = this.net.now(); let dt = Math.min(1500, now - this.last); this.last = now;
    if (!this.st || this.st.phase !== "race" || now < this.st.startAt) return;
    if (now < this.st.endAt) {
      this.stepBots(now, dt); this.ram(now);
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
    const now = this.net.now(), len = size(this.st), used = Math.max(1000, Math.min(now, this.st.endAt) - this.st.startAt);
    this.results = this.ranked().map((a, i) => { const s = stats(a, a.t || used); return {id:a.id, n:a.n, c:a.c, rank:i + 1, t:a.t || 0, wpm:s.wpm, acc:s.acc, pct:Math.floor(100 * a.p / len)}; });
    this.st = {...this.st, phase:"done"};
    await this.net.set(this.base + "/results", JSON.stringify(this.results));
    await this.setState({});
  }
}
globalThis.Core = {CFG, odds, ITEMS, kinds, FLAG, roll, boxAt, cleanText, stats, size, Racer, Engine, makeBots};
})();
