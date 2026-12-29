// 音效和背景音樂：全部用瀏覽器即時合成，沒有音檔，旋律是為這個遊戲寫的，沒有版權問題。
(() => {
let c, out, music, noiseBuf, on = false, timer, step = 0, next = 0, mot, last = {};
const VOL = {music:.3, all:.8};                      // 想調大小聲改這裡
const hz = m => 440 * 2 ** ((m - 69) / 12);

function use(ctx) {                                   // 接上音訊：總音量、限幅器、音樂音量
  c = ctx; out = c.createGain(); out.gain.value = VOL.all; const l = c.createDynamicsCompressor(); l.threshold.value = -10; l.ratio.value = 12; out.connect(l).connect(c.destination);
  music = c.createGain(); music.gain.value = VOL.music; music.connect(out); mot = null;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// 一個音：type 波形、f 頻率、t 幾秒後、d 多長、v 音量；to 滑到哪個頻率、a 起音、am 顫動
function tone(type, f, t, d, v, {to, a = .005, am, dest = out, hold} = {}) {
  const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); if (hold) g.gain.setValueAtTime(v, s + d * .8); g.gain.exponentialRampToValueAtTime(v * .04, s + d); g.gain.linearRampToValueAtTime(0, s + d + .02);
  if (am) { const l = c.createOscillator(), k = c.createGain(); l.frequency.value = am; k.gain.value = f * .05; l.connect(k).connect(o.frequency); l.start(s); l.stop(s + d + .02); }
  o.connect(g).connect(dest); o.start(s); o.stop(s + d + .02);
}
function noise(t, d, v, type, f, {to, q = 1, a = .004, dest = out} = {}) {
  const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t; n.buffer = noiseBuf; n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(v * .04, s + d); g.gain.linearRampToValueAtTime(0, s + d + .02); n.connect(b).connect(g).connect(dest); n.start(s, Math.random() * .8); n.stop(s + d + .02);
}
const bell = (m, t, v = .2, d = 1.4) => { tone("sine", hz(m), t, d, v); tone("sine", hz(m) * 2.76, t, d * .4, v * .3); tone("sine", hz(m) * 2, t, d * .7, v * .35); };
const glass = (t, v = .16) => { [2350, 3710, 5230].forEach((f, i) => tone("sine", f, t, .3 - i * .06, v / (i + 1))); noise(t, .02, v, "highpass", 5000); };
const whistle = (t, d, v = .16) => { tone("sine", 2350, t, d, v, {am:32, hold:1, a:.02}); tone("sine", 2480, t, d, v * .6, {am:32, hold:1, a:.02}); noise(t, d, v * .35, "bandpass", 2400, {q:3, a:.02}); };
const honk = (t, d, v = .1) => [392, 494].forEach(f => { tone("sawtooth", f, t, d, v * .6, {hold:1, a:.015}); tone("square", f / 2, t, d, v * .4, {hold:1, a:.015}); });
const yip = (t, v = .2, k = 1) => { tone("sawtooth", 520 * k, t, .05, v * .5, {to:980 * k}); tone("triangle", 980 * k, t + .045, .09, v, {to:430 * k}); noise(t, .06, v * .5, "bandpass", 1600 * k, {q:1.5}); };
const crunch = (t, v = .3) => { for (let i = 0; i < 4; i++) noise(t + i * .022 + Math.random() * .01, .035, v * (1 - i * .18), "bandpass", 1500 + Math.random() * 2200, {q:1.4}); };
const pat = (t, v = .3) => { noise(t, .09, v, "lowpass", 900); tone("sine", 170, t, .08, v * .6, {to:80}); noise(t + .02, .3, v * .3, "bandpass", 3000, {to:1200, q:.7}); };
const tap = (t, v = .3) => { tone("triangle", 900, t, .05, v, {to:500}); noise(t, .02, v, "bandpass", 2500); };

const S = {
  // 跑步
  step: () => { step ^= 1; noise(0, .05, .13, "lowpass", step ? 1100 : 850); tone("sine", step ? 150 : 128, 0, .06, .16, {to:70}); },
  err: () => tone("triangle", 200, 0, .13, .14, {to:140}),
  skid: () => { tone("sawtooth", 1300, 0, .35, .035, {to:620, am:40}); noise(0, .4, .12, "bandpass", 2200, {to:900, q:4}); },
  whoosh: () => noise(0, .35, .22, "bandpass", 500, {to:3200, q:1.2, a:.12}),
  board: () => { noise(0, .5, .2, "bandpass", 400, {to:2600, q:1.5, a:.2}); [72, 76, 79, 84].forEach((m, i) => tone("square", hz(m), i * .06, .16, .05)); },
  // 比賽流程
  tick: () => tone("square", hz(72), 0, .12, .07),
  bell: () => [76, 72, 74, 67].forEach((m, i) => bell(m, i * .4, .3, 1.8)),           // 上課鐘
  fin: () => { [67, 72, 76, 79].forEach((m, i) => { tone("square", hz(m), i * .1, .16, .06); bell(m, i * .1, .12, .5); }); [72, 76, 79, 84].forEach(m => { tone("square", hz(m), .45, .7, .035, {hold:1}); bell(m + 12, .45, .06, 1); }); },
  win: () => { [72, 72, 72, 76, 79, 76, 79, 84].forEach((m, i) => tone("square", hz(m), [0, .12, .24, .36, .54, .72, .84, .96][i], i === 7 ? .9 : .14, .07, {hold:1})); [60, 64, 67].forEach(m => tone("triangle", hz(m), .96, 1, .12)); for (let i = 0; i < 10; i++) noise(1 + i * .09, .08, .1, "highpass", 3500); },
  dash: () => { noise(0, .7, .3, "bandpass", 400, {to:4200, q:1, a:.25}); [67, 72, 76, 79, 84].forEach((m, i) => tone("square", hz(m), i * .05, .12, .06)); },
  got: () => [84, 88, 91].forEach((m, i) => tone("square", hz(m), i * .06, .09, .05)),      // 用道具打中別人
  item: () => { [79, 84, 81, 86, 83, 88].forEach((m, i) => tone("square", hz(m), i * .07, .07, .045)); [84, 88, 91, 96].forEach((m, i) => bell(m, .46 + i * .05, .1, .5)); },
  // 使用道具：聽聲音就知道是什麼
  use_banana: () => { glass(0); glass(.13, .12); for (let i = 0; i < 7; i++) { tone("sine", 1500 + (i % 2) * 260, .28 + i * .075, .06, .09 - i * .008); noise(.28 + i * .075, .03, .06, "bandpass", 1800); } },     // 牛奶瓶敲一下，滾出去
  use_dog: () => { yip(0); yip(.17, .2, 1.12); },                       // 汪汪
  use_ink: () => { pat(0); pat(.16, .34); pat(.32, .3); noise(.4, .6, .1, "bandpass", 2600, {to:900, q:.6, a:.1}); },                    // 拍板擦
  use_caps: () => { bell(76, 0, .24); bell(72, .42, .24, 1.8); },                                     // 校內廣播，叮咚
  use_water: () => { whistle(0, .13); whistle(.2, .3); },                              // 短哨，教官要來了
  use_rocket: () => { honk(0, .13); honk(.2, .4); noise(.1, 1.2, .14, "lowpass", 200, {to:1500, a:.3}); tone("sawtooth", 60, .1, 1.3, .1, {to:190, a:.2}); },   // 叭叭，催油門
  use_mush: () => { bell(91, 0, .16, .9); crunch(.3); [72, 76, 79, 76, 74, 77, 81, 77].concat([72, 76, 79, 84, 81, 84, 88, 91]).forEach((m, i) => { tone("square", hz(m), .5 + i * .11, .1, .05); tone("square", hz(m + 12), 2.26 + i * .11, .1, .045); }); },                               // 烤箱叮一聲，咬麵包
  bite: () => crunch(0, .16),
  bonk: () => { tone("sine", 620, 0, .16, .3, {to:180}); tone("square", 1250, .02, .1, .05, {to:2400}); noise(0, .07, .25, "lowpass", 1200); },          // 撞飛
  brake: () => { noise(0, .55, .16, "highpass", 3800, {to:2200, a:.02}); honk(.1, .1, .07); },                             // 到站放氣
  // 被打中
  hit_bump: () => { tone("sine", 500, 0, .2, .3, {to:110}); noise(0, .14, .25, "lowpass", 900); },
  hit_banana: () => { tone("sine", 1500, 0, .5, .16, {to:280}); glass(.08, .1); tone("sine", 140, .5, .22, .4, {to:50}); noise(.5, .12, .25, "lowpass", 700); },      // 咻，咚
  hit_dog: () => { yip(0, .2); yip(.2, .2, 1.1); yip(.52, .16, .95); for (let i = 0; i < 6; i++) noise(.8 + i * .17, .09, .09, "bandpass", i % 2 ? 1300 : 1900, {q:1.2, a:.03}); },      // 汪汪汪，吐舌頭喘氣
  hit_ink: () => { pat(0, .4); noise(.06, .7, .16, "bandpass", 1800, {to:600, q:.6, a:.05}); [.45, .62].forEach(t => noise(t, .1, .2, "bandpass", 850, {q:2.5, a:.015})); },     // 噗，咳咳
  hit_caps: () => { bell(76, 0, .2, .8); bell(72, .3, .2, 1); [.62, .74, .86].forEach(t => tap(t)); },              // 叮咚，敲講桌
  hit_water: () => { whistle(0, .9, .2); [1, 1.18].forEach(t => { tone("sine", 120, t, .1, .4, {to:55}); noise(t, .06, .25, "lowpass", 800); }); }        // 長哨，立正
};

// 背景音樂：16 小節，每小節 8 個八分音符，數字是音高（60 是中央 C），0 是休息
const MEL = `67 0 64 67 72 0 67 0|69 0 72 69 64 0 0 0|65 67 69 0 72 0 69 0|67 0 71 0 74 0 0 0|76 0 74 72 67 0 72 0|69 72 76 0 74 72 69 0|71 0 74 71 67 0 71 0|72 0 67 0 72 0 0 0
|77 0 76 77 81 0 77 0|76 0 72 0 67 0 0 0|74 0 71 74 79 0 74 0|76 0 72 0 69 0 0 0|69 72 77 0 76 0 72 0|67 72 76 0 74 0 72 0|71 74 79 0 77 0 74 0|72 0 76 0 72 0 0 0`.replace(/\n/g, "").split("|").map(b => b.split(" ").map(Number));
const C = [60, 64, 67], Am = [57, 60, 64], F = [57, 60, 65], G = [59, 62, 67], CH = [C, Am, F, G, C, Am, G, C, F, C, G, Am, F, C, G, C], BASS = new Map([[C, 48], [Am, 45], [F, 41], [G, 43]]);
let pos8 = 0, rush = 0, playing = false;
function bar8(i, t) {                                  // 排一個八分音符
  const b = i >> 3 & 15, k = i & 7, m = MEL[b][k], ch = CH[b], o = {dest:music}, r = BASS.get(ch);
  if (m) { tone("sine", hz(m + 12), t, .32, .3, o); tone("sine", hz(m + 12) * 4, t, .07, .09, o); tone("triangle", hz(m), t, .2, .16, o); }       // 木琴
  if (k % 4 === 0) tone("triangle", hz(k ? r + 7 : r), t, .24, .42, o);
  if (k % 4 === 2) ch.forEach(n => tone("square", hz(n), t, .09, .045, o));
  noise(t, .03, k & 1 ? .035 : .06, "highpass", 7000, o); if (k === 4) noise(t, .07, .12, "bandpass", 1900, {dest:music, q:.8});
  if (rush && k & 1) noise(t, .03, .08, "highpass", 5000, o);
}
function pump() { if (!playing || c.state !== "running") return; if (next < c.currentTime) next = c.currentTime + .06; while (next < c.currentTime + .45) { bar8(pos8++, next - c.currentTime); next += 60 / (rush ? 158 : 136) / 2; } }

const Sound = {
  get on() { return on; },
  set(v) {                                            // 開或關。瀏覽器規定要先按過鍵盤或滑鼠才能出聲
    on = !!v; if (on && !c) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return on = false; use(new A()); }
    if (c) { if (on) c.resume(); else c.suspend(); } return on;
  },
  play(n, gap = 0) { if (!on || c.state !== "running" || !S[n]) return; const t = c.currentTime; if (gap && t - (last[n] ?? -9) < gap) return; last[n] = t; S[n](); if (n.endsWith("_water")) { music.gain.setTargetAtTime(VOL.music * .3, t, .05); music.gain.setTargetAtTime(VOL.music, t + 1.1, .2); } },
  music(v, fast = false) { rush = fast; if (v === playing) return; playing = v; clearInterval(timer); if (v) { pos8 = 0; next = 0; timer = setInterval(() => on && pump(), 100); } },
  // 持續音：skate 滑板輪子、bus 引擎、run 風聲
  motion(v, mode) {
    if (!on || !c) return; const t = c.currentTime; if (t - (last.mot ?? -9) < .08) return; last.mot = t;
    if (!mot) { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), l = c.createBiquadFilter(), h = c.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = "bandpass"; g.gain.value = h.gain.value = 0; o.type = "sawtooth"; l.frequency.value = 420; n.connect(b).connect(g).connect(out); o.connect(l).connect(h).connect(out); n.start(); o.start(); mot = {b, g, o, h}; }
    mot.b.frequency.setTargetAtTime(mode === "skate" ? 700 + v * 60 : 500 + v * 130, t, .1); mot.g.gain.setTargetAtTime(mode === "skate" ? .05 : mode ? Math.min(.05, v * .007) : 0, t, .1);
    mot.o.frequency.setTargetAtTime(60 + v * 10, t, .1); mot.h.gain.setTargetAtTime(mode === "bus" ? .11 : 0, t, .1);
  },
  names: Object.keys(S),
  async render(n, sec) { const keep = [c, out, music, noiseBuf, mot], x = new OfflineAudioContext(1, 22050 * sec, 22050); use(x); if (n === "music") for (let i = 0, t = 0; t < sec; t += 60 / 136 / 2) bar8(i++, t); else S[n](); const r = await x.startRendering(); [c, out, music, noiseBuf, mot] = keep; return r.getChannelData(0); }     // 測試用
};
["keydown", "pointerdown"].forEach(e => addEventListener(e, () => { if (on && c && c.state === "suspended") c.resume(); }, true));
globalThis.Sound = Sound;
})();
