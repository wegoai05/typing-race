// 連線層。三種都有同樣的介面：me、now()、get、set、sub、drop、undrop、live
(() => {
class Store {                                   // 單機：記憶體，或同一台電腦的多個分頁（localStorage）
  constructor(shared) {
    this.m = new Map(); this.subs = new Set(); this.shared = shared; this.pre = "typerace:";
    if (shared) addEventListener("storage", e => { if (!e.key || e.key.startsWith(this.pre)) this.poke(e.key ? e.key.slice(this.pre.length) : ""); });
  }
  keys() { return this.shared ? Object.keys(localStorage).filter(k => k.startsWith(this.pre)).map(k => k.slice(this.pre.length)) : [...this.m.keys()]; }
  raw(k) { const v = this.shared ? localStorage.getItem(this.pre + k) : this.m.get(k); return v == null ? null : JSON.parse(v); }
  read(p) {
    const v = this.raw(p); if (v !== null) return v;
    let o = null; for (const k of this.keys()) if (k.startsWith(p + "/")) (o ||= {})[k.slice(p.length + 1)] = this.raw(k);
    return o;
  }
  write(p, v) {
    if (v === null) for (const k of this.keys()) { if (k === p || k.startsWith(p + "/")) this.shared ? localStorage.removeItem(this.pre + k) : this.m.delete(k); }
    else { const s = JSON.stringify(v); this.shared ? localStorage.setItem(this.pre + p, s) : this.m.set(p, s); }
    this.poke(p);
  }
  poke(p) { for (const s of [...this.subs]) if (!p || p === s.p || p.startsWith(s.p + "/") || s.p.startsWith(p + "/")) queueMicrotask(() => this.subs.has(s) && s.f(this.read(s.p))); }
  as(me) {
    const drops = new Map();
    if (this.shared) addEventListener("pagehide", () => drops.forEach((v, p) => this.write(p, v)));
    return {me, kind:this.shared ? "tabs" : "solo", now:() => Date.now(), get:async p => this.read(p), set:async (p, v) => this.write(p, v),
      sub:(p, f) => { const s = {p, f}; this.subs.add(s); queueMicrotask(() => this.subs.has(s) && f(this.read(p))); return () => this.subs.delete(s); },
      drop:(p, v) => drops.set(p, v), undrop:p => drops.delete(p), live:f => { queueMicrotask(() => f(true)); return () => {}; }};
  }
}
const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("無法載入 " + src)); document.head.append(s); });
let fb;
async function cloud(cfg) {
  return fb ||= (async () => {
    if (!globalThis.firebase) for (const n of ["app", "auth", "database"]) await load(`vendor/firebase-${n}-compat.js`);
    const app = firebase.initializeApp(cfg), auth = app.auth(), db = app.database();
    if (cfg.emulator) { auth.useEmulator("http://127.0.0.1:9099"); db.useEmulator("127.0.0.1", 9000); }
    await new Promise(r => { const u = auth.onAuthStateChanged(() => { u(); r(); }); });
    if (!auth.currentUser) await auth.signInAnonymously();
    let off = 0; db.ref(".info/serverTimeOffset").on("value", s => off = s.val() || 0);
    return {me:auth.currentUser.uid, kind:"cloud", now:() => Date.now() + off,
      get:p => db.ref(p).get().then(s => s.val()), set:(p, v) => db.ref(p).set(v),
      sub:(p, f) => { const r = db.ref(p), g = r.on("value", s => f(s.val()), e => console.warn(p, e.message)); return () => r.off("value", g); },
      drop:(p, v) => db.ref(p).onDisconnect().set(v), undrop:p => db.ref(p).onDisconnect().cancel(),
      live:f => { const r = db.ref(".info/connected"), g = r.on("value", s => f(!!s.val())); return () => r.off("value", g); }};
  })().catch(e => { fb = null; throw e; });
}
let tabs;
function local() {
  if (tabs) return tabs;
  let me; try { me = sessionStorage.typeraceMe ||= "u" + Math.random().toString(36).slice(2, 10); localStorage.setItem("typerace:t", "1"); localStorage.removeItem("typerace:t"); } catch { return tabs = new Store(false).as("u1"); }
  return tabs = new Store(true).as(me);
}
globalThis.Net = {Store, cloud, local, solo() { const s = new Store(false); return [s.as("host"), s.as("me")]; }};
})();
