// 中打：判定、道具差異、注音鍵盤。英打不會用到這個檔案。
// 位置單位沿用英打：一個中文字算 5 個單位（英打 5 個字元算一個字），所以道具、電腦同學、校車距離的數值都不用另外調。
(() => {
const {CFG, Racer, boxAt} = Core, U = 5;
const PUN = {",":"，", ".":"。", "?":"？", "!":"！", "．":"。", "｡":"。", "､":"，"}, SAME = {"臺":"台", "裏":"裡", "羣":"群", "峯":"峰", "牀":"床", "綫":"線", "啓":"啟", "着":"著", "秘":"祕", "濕":"溼", "週":"周", "麽":"麼", "妳":"你", "沈":"沉"};
const norm = c => { c = PUN[c] || c; return SAME[c] || c; }, bopo = c => /[\u3100-\u312f\u31a0-\u31bfˉˊˇˋ˙]/.test(c);
const isP = c => "，。！？".includes(c);

// 文章整理：len 是要打幾段（1、2、4）。gap 是哪些字前面要空一格
function pick(t, len) {
  const x = t.x.split("|").slice(0, len).join(" "), gap = []; let text = "";
  for (const c of x) if (c === " ") { if (text && !isP(text[text.length - 1])) gap.push(text.length); } else text += c;
  return {text, gap, zy:t.z ? t.z.split(" ").slice(0, text.length).join(" ") : ""};
}
// 自訂文章：留下中文字和，。！？，其他標點換成逗號或拿掉
const clean = s => s.normalize("NFKC").replace(/[,、;:；：]/g, "，").replace(/[.]/g, "。").replace(/\?/g, "？").replace(/!/g, "！").replace(/[^\u4e00-\u9fff，。！？]/g, "").replace(/([，。！？])[，。！？]+/g, "$1").replace(/^[，。！？]+/, "");

let seg; const words = s => { try { seg ||= new Intl.Segmenter("zh-Hant", {granularity:"word"}); return [...seg.segment(s)].map(x => [x.index, x.segment.length]); } catch { return [...s].map((_, i) => [i, 2]); } };

class Han extends Racer {
  constructor(st, old) {
    super(st, old); this.len = st.text.length * U;
    this.seq = [...st.text].map((c, i) => ({c, i}));      // 要打的字，照順序。罰寫的字會插進來，帶 x；先打對、還沒輪到的字帶 ok
    this.busy = 0; this.sync();
  }
  get tail() { return U; }
  sync() { this.pos = Math.min(this.len, Math.ceil(this.pos / U) * U); let j = this.seq.findIndex(s => !s.x && s.i * U >= this.pos); this.q = j < 0 ? this.seq.length : j; }
  cur() { if (!this.auto) return this.q; const j = this.seq.findIndex(s => !s.x && s.i * U >= this.auto.b); return j < 0 ? this.seq.length : j; }      // 接下來要打第幾個（校車快到站時是下車的地方）
  want(j = this.cur()) { return this.seq[j]?.c || ""; }
  capped(j = this.q) { return !!(this.seq && this.seq[j]?.x); }
  get named() { return this.seq.some((s, j) => s.x && j >= this.q); }
  arrive(now) { super.arrive(now); this.sync(); }
  tick(now) { const m = this.mash; super.tick(now); if (m && !this.mash) this.sync(); }
  launch(now) { const r = super.launch(now); if (r === "dash") this.auto.b = Math.min(this.pos + 2 * U, this.len - U); return r; }
  use(now, rng) { const r = super.use(now, rng); if (r === "rocket") this.auto.b = Math.max(this.pos, Math.floor(this.auto.b / U) * U); return r; }
  step(now, rank, n, waterOk, rng) {      // 打對一個字
    const s = this.seq[this.q], fair = this.fair; this.q++; this.typed = now; this.miss = 0; this.best = Math.max(this.best, ++this.streak);
    if (s.x) return "ok";
    if (fair) this.k += U; this.pos += U;
    if (this.pos >= this.len) { this.t = Math.max(1, Math.round(now - this.st.startAt)); return "fin"; }
    return this.box(now, rank, n, waterOk, rng) || "ok";
  }
  // 輸入法裡的字。base：這次輸入從第幾個字開始；final：已經送出。
  // 還在選字時，只要變成對的字就算打到；不對的先不算錯，等送出才算
  feed(str, final, base, now, ...a) {
    if (this.t || this.mash || now < this.st.startAt || now >= this.st.endAt) return "";
    this.tick(now); if (now < this.freeze) return "frozen";
    if (this.auto) { if (now < this.auto.at + this.auto.ms - CFG.handover) return ""; this.arrive(now); }
    const fair = this.fair; let j = base, out = "", bad = 0; const up = r => { if (r && !(out === "item" && r === "ok")) out = r; };
    for (const c of str) {
      const s = this.seq[j]; if (!s) break;
      if (j >= this.q) {
        const ok = norm(c) === norm(s.c);
        if (!ok && !final) break;
        if (ok && j === this.q) { up(this.step(now, ...a)); if (this.t) return "fin"; }
        else if (ok) s.ok = true; else bad++;
      }
      j++;
    }
    while (this.seq[this.q]?.ok && !this.t) up(this.step(now, ...a));      // 錯字補好以後，後面原本就打對的字不用重打
    if (this.t) return "fin";
    if (bad) { if (fair) this.e += U * Math.min(3, bad); this.streak = 0; this.typed = now; return out === "item" ? "item" : "err"; }
    return out;
  }
  hit(kind, now) {
    if (kind !== "caps") return super.hit(kind, now);
    if (this.t || this.auto || this.mash) return false;
    this.clock(now);
    // 班導罰寫：後面挑一個詞，要多寫一遍。避開輸入法裡正在打的字
    const from = this.q + Math.max(2, this.busy + 1), t = this.st.text;
    for (const [i, n] of words(t)) {
      const j = this.seq.findIndex(s => !s.x && s.i === i); if (n < 2 || n > 4 || j < from || /[，。！？]/.test(t.slice(i, i + n)) || i + n >= t.length || this.seq[j].ok) continue;
      this.seq.splice(j, 0, ...[...t.slice(i, i + n)].map((c, k) => ({c, i:i + k, x:true}))); break;
    }
    this.safe = now + CFG.capsMs * CFG.levels[this.st.lv].dur + this.st.shield; return true;
  }
}

// 注音鍵盤（大千式）
const ROWS = [["1ㄅ", "2ㄉ", "3ˇ", "4ˋ", "5ㄓ", "6ˊ", "7˙", "8ㄚ", "9ㄞ", "0ㄢ", "-ㄦ"], ["qㄆ", "wㄊ", "eㄍ", "rㄐ", "tㄔ", "yㄗ", "uㄧ", "iㄛ", "oㄟ", "pㄣ"], ["aㄇ", "sㄋ", "dㄎ", "fㄑ", "gㄕ", "hㄘ", "jㄨ", "kㄜ", "lㄠ", ";ㄤ"], ["zㄈ", "xㄌ", "cㄏ", "vㄒ", "bㄖ", "nㄙ", "mㄩ", ",ㄝ", ".ㄡ", "/ㄥ"]];
const PKEY = {"，":",", "。":".", "？":"/", "！":"1"};
const ITEMS = {caps:{n:"班導罰寫", d:"往前點三個人，一個詞要多寫一遍", hit:"班導罰寫：紫色的詞要多寫一遍"}};
globalThis.Zh = {U, Han, pick, clean, norm, bopo, isP, ROWS, PKEY, ITEMS, LEN:{1:"短，約 20 字", 2:"標準，約 40 字", 4:"長，約 85 字"}};
})();
