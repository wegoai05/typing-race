// 造型：原創角色，所有玩家一開始就能選。大頭比例，每個角色有自己的輪廓和一件「主題色」配件，不背書包。
// 傳給其他人的顏色數字 c：整數部分是主題色 0 到 9，小數部分是造型編號（3.05 = 3 號色、5 號造型），資料庫規則不用改。
// side(f)：側面跑步，畫布 80x80，f 是 0、1 兩格。back(f, C)：比賽中的背影，畫布 -12 -20 88 116，f 同 scene.js 的 runner，C 是主題色。
(() => {
const K = "#1b1830", L = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, fill, x = L) => `<path d="${d}" fill="${fill}" ${x}/>`, e = (x, y, a, b, fill, s = L) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${s}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, limb = (d, c, w) => line(d, K, w + 4) + line(d, c, w);
const flat = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
/* ---- 側面 ---- */
const eye = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${3 * s}" ry="${4.3 * s}" fill="${K}"/><circle cx="${x + .9 * s}" cy="${y - 1.7 * s}" r="${1.35 * s}" fill="#fff"/><circle cx="${x - .9 * s}" cy="${y + 1.9 * s}" r="${.7 * s}" fill="#fff" opacity=".85"/>`;
const blush = (x, y, c = "#ff8fa3") => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.9" fill="${c}" opacity=".75"/>`;
// 腿和鞋；lc 腿色、fc 鞋或腳掌色
const legB = (f, lc, fc, w = 6) => f ? limb("M34 62L31 69 24 71", lc, w) + p("M25 66q-6-1-7 4 0 4 3 5 5-1 6-5z", fc) : limb("M33 62L24 68 17 66", lc, w) + p("M18 61q-6-1-8 3-1 5 2 6 6 0 8-5z", fc);
const legF = (f, lc, fc, w = 6) => f ? limb("M40 62L41 72", lc, w) + p("M36 72h8q6 1 6 6H36z", fc) : limb("M41 61L50 65 52 71", lc, w) + p("M48 72l8-3q6 0 7 5l-13 5z", fc);
const armB = (f, c, h) => f ? limb("M42 49L52 54", c, 5.5) + e(54, 53, 3.4, 3.4, h) : limb("M32 50L23 56", c, 5.5) + e(21, 57, 3.4, 3.4, h);
const armF = (f, c, h) => f ? limb("M34 51L25 57", c, 6) + e(23, 58, 3.7, 3.7, h) : limb("M38 51L48 57 54 52", c, 6) + e(56, 50, 3.7, 3.7, h);
const torso = c => p("M25 53q0-11 12-11t13 11l-1 9q-3 5-12 5t-12-5z", c), shade = flat("M25 53q0 9 12 10 9 0 13-6l-1 5q-3 5-12 5t-12-5z", K, .16);
const head = (c, x = 43, y = 27, a = 21, b = 18) => e(x, y, a, b, c) + flat(`M${x - a + 3} ${y + 5}q5 9 18 9 12 0 18-9-3 12-18 12t-18-12z`, K, .1);
/* ---- 背面 ---- */
const bl = (f, lc, fc, pad, w = 8) => {
  const dn = x => limb(`M${x} 74v12`, lc, w) + p(`M${x - 7} 94q-1-8 7-8t7 8z`, fc);
  const up = x => limb(`M${x} 73v4`, lc, w) + e(x, 82, 7, 7.5, fc) + (pad ? e(x, 84, 3.2, 2.6, pad, "") + [[-3.6, -2.6], [0, -4.2], [3.6, -2.6]].map(q => e(x + q[0], 82 + q[1], 1.3, 1.5, pad, "")).join("") : flat(`M${x - 4} 78h8M${x - 4} 82h8M${x - 4} 86h8`, "none") + line(`M${x - 3.5} 79h7M${x - 4} 82.500h8M${x - 3.5} 86h7`, "#0004", 1.4));
  return f === 0 ? dn(24) + up(40) : f === 2 ? up(24) + dn(40) : f === "jump" ? up(21) + up(43) : f === "ride" || f === "stand" ? dn(24) + dn(40) : dn(26) + up(39);
};
const ups = f => f === "jump" || f === "ride" ? [1, 1] : f === 0 ? [1, 0] : f === 2 ? [0, 1] : [0, 0];
const ba = (f, c, h, x0 = 14) => ups(f).map((u, i) => { const s = i ? 1 : -1, x = 32 + s * x0; return u ? limb(`M${x} 54q${s * 10} 0 ${s * 11}-9`, c, 6.5) + e(x + s * 11.5, 43, 4.2, 4.2, h) : limb(`M${x} 54q${s * 9} 4 ${s * 8} 13`, c, 6.5) + e(x + s * 8, 69, 4.2, 4.2, h); }).join("");
const bt = c => p("M16 58q0-15 16-15t16 15l1 13q-3 7-17 7t-17-7z", c), bs = flat("M15 67q8 6 17 6t17-6v4q-3 7-17 7t-17-7z", K, .18);
const bh = (c, a = 25, b = 21, y = 25) => e(32, y, a, b, c) + flat(`M${32 - a + 3} ${y + 7}q7 9 22 9t22-9q-5 13-22 13t-22-13z`, K, .12) + line(`M${32 - a * .6} ${y - b * .62}q7-6 15-6`, "#fff6", 2.6);
const sway = f => ({0:-4, 1:0, 2:4, 3:0})[f] || 0;

const W = {   // 兩個角度共用的顏色
  peng:"#34508c", shib:"#f2a04e", cream:"#fff1d8", bun:"#fff9f2", pink:"#ffabc0", bear:"#3b3848", cat:"#fff3e0", org:"#f59a3c", dark:"#4a4150", mag:"#2f7be0", ink:"#22253a", red:"#f2503b", frog:"#8bd450", frogD:"#5dab32", dino:"#9474ee", yel:"#ffcf33"
};
const CLASSIC = [null,      // 原本的 8 個造型
  /* 1 小企鵝：耳罩式耳機＋圍巾 */
  {n:"小企鵝",
    side:f => legB(f, "#ff9d2e", "#ff9d2e", 4) + p(f ? "M46 50q10-1 13 6-7 3-13 0z" : "M30 48q-13 1-18 11 9 3 18-2z", W.peng) + legF(f, "#ff9d2e", "#ff9d2e", 4)
      + p("M23 54q0-14 14-14t15 14q0 14-15 14T23 54z", W.peng) + flat("M35 47q14-3 15 8 0 11-12 11-8-8-3-19z", "#fff") + p(f ? "M35 50q-13 1-16 11 9 4 18-3z" : "M37 49q12 2 19-4 0 11-12 12-6 0-7-8z", W.peng)
      + head(W.peng) + flat("M40 21q4-8 10-3 7-5 11 3 4 13-7 18-14 3-17-6-1-7 3-12z", "#fff") + p("M50 32q5-3 10 0-2 5-5 5t-5-5z", "#ff9d2e") + eye(46.5, 26) + eye(58, 26) + blush(43, 34)
      + p("M39 9q-1-6 4-8 0 4 5 5z", W.peng) + p("M27 41q14 8 29 1l1 6q-15 8-31 0z", "currentColor") + p(f ? "M29 45q-9 0-15 6l3 6q8-4 14-6z" : "M29 45q-10-4-18 0l1 7q9-3 18 0z", "currentColor")
      + line("M30 26Q29 6 46 7", K, 7) + line("M30 26Q29 6 46 7", "currentColor", 3.5) + e(29, 29, 6.5, 8.5, "currentColor") + e(28, 29, 3, 4.8, "#fff"),
    back:(f, C) => bl(f, "#ff9d2e", "#ff9d2e", "", 5) + ups(f).map((u, i) => { const s = i ? 1 : -1; return p(u ? `M${32 + s * 13} 60q${s * 20}-4 ${s * 24}-20q${-s * 18} 0 ${-s * 26} 10z` : `M${32 + s * 13} 50q${s * 18} 8 ${s * 17} 24q${-s * 12} 0 ${-s * 19}-10z`, W.peng); }).join("")
      + p("M12 62q0-20 20-20t20 20q0 18-20 18T12 62z", W.peng) + flat("M12 64q8 9 20 9t20-9q-1 16-20 16T12 64z", K, .2) + p("M27 78h10l-5 8z", W.peng)
      + p("M15 44q17 9 34 0l1 7q-18 9-36 0z", C) + p(`M38 49l${8 + sway(f)} 17-9 3-6-18z`, C) + bh(W.peng) + p("M29 5q-3-7 2-10 1 4 6 4 1 3-1 6z", W.peng)
      + line("M8 26Q8 2 32 2t24 24", K, 8.5) + line("M8 26Q8 2 32 2t24 24", C, 4.5) + p("M2 18h9v18H2q-4-9 0-18zM62 18h-9v18h9q4-9 0-18z", C) + flat("M2 21h2v12H2zM60 21h2v12h-2z", "#fff", .7)},
  /* 2 柴犬：連帽衣、捲尾巴 */
  {n:"柴犬",
    side:f => p("M26 58q-14 4-17-7-1-10 8-11 8 1 6 8-3 4-6 0 1 5 9 4z", W.shib) + line("M12 49q0-6 5-6", W.cream, 3) + legB(f, W.shib, W.cream) + armB(f, "currentColor", W.cream) + legF(f, W.shib, W.cream) + torso("currentColor") + shade + p("M40 58q6 1 9-1v5q-4 2-9 2z", "#fff4")
      + p("M22 45q-1-9 9-8h20q4 8-4 10-14 4-25-2z", "currentColor") + p("M27 14L28-1 41 9zM49 9L60-1 61 15z", W.shib) + flat("M30 9l1-6 5 4zM54 6l4-4 .5 7z", W.cream) + head(W.shib)
      + flat("M35 34q0-6 7-6 6-7 11-7t9 7q2 9-8 14-12 3-19-8z", W.cream) + flat("M44 17.500q3-3 5-1-1 3-3 3zM57 16.500q3-1 4 1.500-2 1.500-4 .5z", W.cream) + eye(45, 26) + eye(58, 26) + e(53, 30, 2.8, 2, K, "") + line("M53 32v2M49 34q2 2.500 4 0 2 2.500 4 0", K, 1.5) + flat("M51 36h4q0 5-2 5t-2-5z", "#ff7d8c") + blush(40, 33)
      + line("M46 47v7M51 46l1 6", "#fff", 1.8) + armF(f, "currentColor", W.cream),
    back:(f, C) => bl(f, W.shib, W.cream, "#ff9fb0") + ba(f, C, W.cream) + bt(C) + bs + p("M14 46q18 6 36 0 3 7-3 12-8 9-15 9t-15-9q-6-5-3-12z", C) + flat("M20 50q12 5 24 0-2 10-12 11t-12-11z", K, .3)
      + p(`M34 82q-14 0-13-11 2-9 12-8 9 2 7 10-3 6-8 3-3-4 1-6`, W.shib) + line("M25 73q0-6 7-6", W.cream, 3.4)
      + p("M8 20L7-11 27 7zM56 20L57-11 37 7z", W.shib) + flat("M12 9L11-3l8 8zM52 9l1-12-8 8z", "#c26f24") + bh(W.shib) + flat("M8 27q-2 11 9 16-1-10-9-16zM56 27q2 11-9 16 1-10 9-16z", W.cream)},
  /* 3 白兔：長耳朵、羽絨外套 */
  {n:"白兔",
    side:f => e(20, 58, 6.5, 6.5, "#fff") + legB(f, W.bun, W.bun) + armB(f, "currentColor", W.bun) + legF(f, W.bun, W.bun) + p("M22 52q0-12 15-12t15 12l-1 10q-4 5-14 5t-14-5z", "currentColor") + line("M23 53q14 5 28 0M24 60q13 5 26 0", "#0003", 2) + p("M27 41q11 6 24 0l1 5q-13 6-26 0z", "#fff")
      + p("M33 14Q19 4 14-6q8-5 14 1 9 7 13 16zM42 11q-4-14 0-21 8-1 10 6 1 9-3 16z", W.bun) + flat("M32 9Q24 3 19-3q5-1 8 3 5 5 8 9zM44 6q-2-9 1-13 4 1 4 6 0 5-2 8z", W.pink) + head(W.bun)
      + eye(46, 27, 1.1) + eye(58.5, 27, 1.05) + flat("M51.500 31.500h4.500l-2.200 2.500z", "#ff7f9c") + line("M53.800 34q-1 2.500-3 1.500M53.800 34q1 2.500 3 1.500", K, 1.4) + p("M52.500 36.200h2.800v3h-2.800z", "#fff", `stroke="${K}" stroke-width="1"`) + blush(41, 34) + p("M31 12l-6-5q-3 4 0 8zM31 12l5-6q4 3 2 8z", "currentColor") + e(31, 12, 2.4, 2.4, "#fff") + armF(f, "currentColor", W.bun),
    back:(f, C) => bl(f, W.bun, W.bun, W.pink) + ba(f, C, W.bun, 16) + p("M13 58q0-16 19-16t19 16l1 13q-4 7-20 7t-20-7z", C) + line("M14 57q18 7 36 0M13 67q19 7 38 0", "#0003", 2.4) + e(32, 77, 8, 7.5, "#fff") + p("M14 44q18 8 36 0l1 6q-19 8-38 0z", "#fff")
      + p("M27 8Q13-4 13-13q1-5 8-4 12 5 13 22zM36 7q-2-18 6-24 9-2 10 8-1 11-9 19z", W.bun) + flat("M27 2Q18-5 17-11q9 1 12 13zM39 2q0-11 5-16 5 1 4 6-1 6-6 11z", "#f0e2de") + bh(W.bun, 24, 20, 26) + p("M20 9l-10-6q-4 6 0 12zM20 9l9-8q5 5 2 12z", C) + e(20, 9, 3.2, 3.2, "#fff")},
  /* 4 台灣黑熊：籃球背心、胸前 V */
  {n:"台灣黑熊",
    side:f => e(19, 57, 4.500, 4.500, W.bear) + legB(f, W.bear, "#fff", 8) + armB(f, W.bear, W.bear) + legF(f, W.bear, "#fff", 8) + p("M21 53q0-13 16-13t16 13l-1 10q-4 6-15 6t-15-6z", W.bear) + p("M23 48q3-6 9-7l3 6q7 3 13-1l4 5v13q-5 5-15 5t-15-6z", "currentColor") + line("M23 63q13 7 28 0", "#fff", 2) + flat("M39 45l5 7 6-8-1-3-5 6-4-5z", "#fff3b8")
      + e(27, 11, 7, 7, W.bear) + e(27, 11.500, 3.6, 3.6, "#8b8398", "") + e(57, 9.500, 6, 6, W.bear) + e(57, 10, 3, 3, "#8b8398", "") + head(W.bear, 43, 27, 22, 18.5) + e(54, 33, 9, 6.500, "#e8c79c", "") + eye(45, 25.500) + `<ellipse cx="45" cy="25.500" rx="4" ry="5.3" fill="none" stroke="#fff" stroke-width="1.300"/>` + eye(59, 25) + `<ellipse cx="59" cy="25" rx="4" ry="5.300" fill="none" stroke="#fff" stroke-width="1.300"/>` + e(55, 30, 3.2, 2.2, K, "") + line("M55 32v2.500M51 35q2 2 4-.5 2 2.500 4 .5", K, 1.5) + blush(40, 33, "#ff7d92")
      + line("M24 20Q43 6 63 18", K, 6.5) + line("M24 20Q43 6 63 18", "currentColor", 3.5) + armF(f, W.bear, W.bear),
    back:(f, C) => bl(f, W.bear, "#fff", "", 10) + ba(f, W.bear, W.bear, 17) + p("M11 59q0-17 21-17t21 17l1 12q-4 8-22 8t-22-8z", W.bear) + p("M16 46q5-3 8-3 8 6 16 0 3 0 8 3-1 10 5 14v13q-6 6-21 6t-21-6V60q6-4 5-14z", C) + line("M12 71q20 9 40 0", "#fff", 2.6) + p("M27 54l7-3v18h-5V58z", "#fff")
      + e(11, 7, 9.500, 9.500, W.bear) + e(53, 7, 9.500, 9.500, W.bear) + e(11, 7, 4.5, 4.5, "#5b5668", "") + e(53, 7, 4.5, 4.5, "#5b5668", "") + bh(W.bear, 27, 21, 26) + line("M6 23q26-9 52 0", K, 9) + line("M6 23q26-9 52 0", C, 5.5)},
  /* 5 貓咪：三花貓、披風 */
  {n:"貓咪",
    side:f => limb("M26 60Q8 62 9 48q1-9-4-13", W.org, 5) + line("M10 55l6-3M8 47l5 1", W.dark, 3) + legB(f, W.cat, W.cat) + armB(f, W.cat, W.cat) + legF(f, W.cat, W.cat) + torso(W.cat) + shade
      + p(f ? "M43 43q-14 0-18 4Q17 58 8 62q8 5 18 3 8-3 10-17z" : "M43 43q-12-2-18 3Q14 49 3 48q5 10 17 15 12 1 16-16z", "currentColor") + flat(f ? "M26 65q8-3 10-17l-5 1q-3 11-14 14z" : "M20 63q12 1 16-16l-5 1q-4 11-16 11z", K, .2)
      + p("M25 15L25-2 41 9zM48 9L61-2 62 16z", W.cat) + flat("M27 13L27 2l11 7zM50 9L60 1l.500 12z", W.org) + flat("M29 10l0-4 5 3zM54 8l4-3 0 5z", W.pink) + head(W.cat) + flat("M23 25q0-14 16-15.500 1 11-6 17-6 3-10-1.500z", W.org) + flat("M50 10q12 4 12.500 15-7 1-11-6-3-5-1.500-9z", W.dark) + line("M28 16l5 3M26 21l5 1.500", "#cf7420", 2)
      + eye(46, 27, 1.1) + eye(58.5, 27, 1.05) + flat("M51.500 31h4l-2 2.300z", "#ff7f9c") + line("M49.500 33.500q2 2.500 4 0 2 2.500 4 0", K, 1.4) + line("M37 31l-7-1M37 34l-7 1.500", K, 1) + blush(42, 34) + e(44, 45, 3.6, 3.6, "#ffcf33") + armF(f, W.cat, W.cat),
    back:(f, C) => limb(`M44 72q16 2 15-14-1-8 ${6 + sway(f) / 2}-14`, W.org, 6) + line("M55 69l-3-5M56 58h6M58 50l6 2", W.dark, 3.4) + bl(f, W.cat, W.cat, W.pink) + ba(f, W.cat, W.cat) + p(`M20 44q12 5 24 0 6 14 ${10 + sway(f)} 35-6 5-10 0-6 5-12 0-6 5-12 0-5 4-10 0Q16 58 20 44z`, C) + flat(`M27 48q-2 16-6 30 5 2 9-1 0-15-1-29zM38 48q2 16 6 30-4 2-8-1 1-15 0-29z`, K, .2) + p("M16 43q16 8 32 0l1 6q-17 8-34 0z", "#ffcf33")
      + p("M8 20L6-13 27 7z", W.org) + p("M56 20L58-13 37 7z", W.dark) + flat("M12 9L10.500-4l8 8z", "#cf7420") + flat("M52 9l1.500-13-8 8z", "#2f2937") + bh(W.cat, 25, 21, 26) + flat("M8 22Q12 6 30 6q3 12-6 20-11 6-16-4z", W.org) + flat("M39 7q15 5 17 19-9 6-16-3-4-9-1-16z", W.dark) + line("M15 17l6 3M13 24l6 1M22 10l4 4", "#cf7420", 2.6)},
  /* 6 台灣藍鵲：飛行鏡、張開的翅膀、長尾羽 */
  {n:"台灣藍鵲",
    side:f => p("M27 54Q12 52 0 60l3 4-3 3 6 2-1 4q15-1 27-9z", W.mag) + flat("M0 60l3 4-3 3 6 2-1 4 6-1q-2-7 0-14z", "#fff") + line("M11 64q10-1 18-5", "#1c4c93", 1.6) + legB(f, W.red, W.red, 3.5) + legF(f, W.red, W.red, 3.5) + p("M24 54q0-14 14-14t14 14q0 13-14 13T24 54z", W.mag) + flat("M40 45q12-1 11 10 0 10-11 11-5-10 0-21z", "#fff")
      + p(f ? "M40 48q-17-6-29-1 3 5 7 5-1 4 4 5 0 4 5 4 9 1 14-8z" : "M40 49q-9 0-17-12-3 4-1 9-4 1-2 7-3 3 1 7 13 3 20-6z", W.mag) + line(f ? "M18 52q8 1 14 1M22 57q6 0 11-2" : "M22 46q4 4 10 6M20 53q6 3 12 2", "#1c4c93", 1.6)
      + head(W.ink) + p("M31 10q-6-3-7-9 8 0 13 6zM38 8q-3-5 0-9 5 3 6 8z", W.ink) + p("M50 30q10-4 21 3-10 6-20 4z", W.red) + line("M52 33.500h13", K, 1.3) + eye(46, 28) + `<ellipse cx="46" cy="28" rx="4" ry="5.300" fill="none" stroke="#ffd21f" stroke-width="2"/>` + eye(60, 26) + `<ellipse cx="60" cy="26" rx="3.800" ry="5.200" fill="none" stroke="#ffd21f" stroke-width="2"/>`
      + line("M23 22Q34 13 62 15", K, 7) + line("M23 22Q34 13 62 15", "currentColor", 4) + e(47, 15, 7, 5, "currentColor") + e(47, 15, 4.500, 3, "#cfefff", "") + e(60, 14, 5.500, 4.800, "currentColor") + e(60, 14, 3.300, 2.900, "#cfefff", "") + flat("M45 14l3-1.500-1 3zM59 13l2.500-1-1 2.500z", "#fff"),
    back:(f, C) => bl(f, W.red, W.red, "", 4)
      + ups(f).map((u, i) => { const s = i ? 1 : -1, X = v => 32 + s * v; return p(u ? `M${X(12)} 62Q${X(34)} 58 ${X(43)} 34q${-s * 4}-2 ${-s * 8} 2 ${-s * 1}-5 ${-s * 7}-1 ${-s * 2}-5 ${-s * 7} 1Q${X(19)} 47 ${X(12)} 48z` : `M${X(12)} 47Q${X(30)} 49 ${X(42)} 64q${-s * 3} 4 ${-s * 7} 1 ${-s * 1} 5 ${-s * 6} 3 ${-s * 2} 5 ${-s * 7} 1Q${X(17)} 69 ${X(12)} 66z`, W.mag) + line(u ? `M${X(35)} 36Q${X(30)} 50 ${X(18)} 56` : `M${X(35)} 65Q${X(26)} 57 ${X(17)} 56`, "#1c4c93", 2); }).join("")
      + p("M15 60q0-17 17-17t17 17q0 18-17 18T15 60z", W.mag) + flat("M15 62q7 9 17 9t17-9q0 16-17 16T15 62z", K, .18) + `<g transform="translate(32 72) rotate(${sway(f) * 1.2}) scale(.88) translate(-32 -72)">` + p("M24 70q8-5 16 0 2 9 12 12 10 2 20-3l1 5 3 3-4 3 0 5q-16 4-29-1Q26 88 24 70z", W.mag) + flat("M62 82.500q5-.5 9-2.500l1 4 3 3-4 3v4q-5 1.500-10 1.200 3-6 1-12.700z", "#fff") + line("M32 73q6 13 28 15.500", "#1c4c93", 2) + "</g>" + bh(W.ink, 24, 20.5) + p("M24 7q-8-4-8-13 9 1 14 9zM32 5q-2-8 3-13 5 6 3 14z", W.ink) + flat("M27 38q5-8 10 0-1 6-5 6t-5-6z", "#fff", .9)
      + line("M8 21q24-8 48 0", K, 9.500) + line("M8 21q24-8 48 0", C, 5.500) + p("M28 13h8v10h-8z", "#ffd21f")},
  /* 7 青蛙：小皇冠、吊帶褲 */
  {n:"青蛙",
    side:f => legB(f, W.frog, W.yel, 6) + armB(f, "#fff", W.frog) + legF(f, W.frog, W.yel, 6) + torso("#fff") + p("M25 57q12 3 25-1l-1 7q-3 5-12 5t-12-5z", "currentColor") + p("M37 50h12v10H37z", "currentColor") + line("M38 50L34 43", "currentColor", 4) + e(39.500, 52.500, 1.300, 1.300, "#fff", "") + e(47, 52.500, 1.300, 1.300, "#fff", "")
      + e(34, 11, 8.500, 8.500, W.frog) + e(56, 10, 8, 8, W.frog) + p("M21 28q0-16 23-16t22 15q-1 17-22 17-22 0-23-16z", W.frog) + flat("M36 32q12 8 28 0-2 11-18 11-10-1-10-11z", "#e9f8c9") + e(36, 11, 5.6, 5.8, "#fff", "") + e(57.500, 10, 5.200, 5.600, "#fff", "") + `<ellipse cx="37.500" cy="11.300" rx="3.500" ry="4.200" fill="${K}"/><circle cx="38.800" cy="9.700" r="1.400" fill="#fff"/><ellipse cx="58.700" cy="10.300" rx="3.300" ry="4" fill="${K}"/><circle cx="59.900" cy="8.800" r="1.300" fill="#fff"/>`
      + line("M40 29q11 9 24-1", K, 2) + blush(38, 27) + e(50, 23, .9, .9, K, "") + e(54, 22.700, .9, .9, K, "") + e(27, 24, 2.300, 1.800, W.frogD, "") + p("M39 5l-1-9 5 4 3-6 3 6 5-4-1 9z", W.yel) + armF(f, "#fff", W.frog),
    back:(f, C) => bl(f, W.frog, W.yel, "#e8a800") + ba(f, "#fff", W.frog) + bt("#fff") + p("M15 65q17 5 34 0v7q-3 7-17 7t-17-7z", C) + line("M21 45l20 22M43 45L23 67", K, 8) + line("M21 45l20 22M43 45L23 67", C, 4.500) + e(32, 56.500, 3, 3, W.yel)
      + e(13, 6, 11, 11, W.frog) + e(51, 6, 11, 11, W.frog) + line("M7 1q3-4 7-4M45 1q3-4 7-4", "#fff8", 2.500) + p("M4 27Q4 6 32 6t28 21q-2 19-28 19T4 27z", W.frog) + flat("M7 33q8 9 25 9t25-9q-5 13-25 13T7 33z", K, .12) + [[18, 24, 4.500], [28, 34, 3], [42, 20, 3.500], [46, 32, 4.800]].map(q => e(q[0], q[1], q[2], q[2] * .8, W.frogD, "")).join("") + p("M22 7L20-8l7 6 5-10 5 10 7-6-2 15q-10 4-20 0z", W.yel) + e(32, 2, 2.200, 2.200, "#ff5470", "")},
  /* 8 小恐龍：背棘、大尾巴、頭巾 */
  {n:"小恐龍",
    side:f => p("M32 48Q22 52 17 60 11 66 1 62q4 11 18 10 12-1 20-7z", W.dino) + p("M22 50l-9-3 1 9zM15 58l-8-1 3 7z", W.yel) + legB(f, W.dino, W.dino, 7.500) + armB(f, W.dino, W.dino) + legF(f, W.dino, W.dino, 7.500) + torso(W.dino) + flat("M39 45q11-1 10 9-1 11-9 12-6-10-1-21z", "#efe6ff") + line("M41 52h8M40 58h8", "#c9b6f7", 1.500)
      + p("M39 10l2-12-11 6zM29 14l-4-11-6 11zM22 24l-10-5 2 12zM22 34l-8 1 7 8z", W.yel) + head(W.dino, 42, 27, 20, 18) + p("M46 30q3-5 12-4 11 0 10 8-2 8-14 8-9-1-8-12z", W.dino) + flat("M48 35q9 4 19 0-3 6-12 6-6-1-7-6z", "#efe6ff") + line("M48 35q9 4 19 0", K, 1.800) + flat("M53 36.800l1.700 3 1.700-3zM60 36.600l1.700 2.800 1.500-3z", "#fff") + e(60, 29, 1, 1.200, K, "") + e(65, 29, .9, 1.100, K, "") + eye(46, 24, 1.050) + eye(58, 22, .950) + blush(41, 32)
      + p(f ? "M23 20q-8-4-16 1l4 3-3 4q9 1 15-3z" : "M23 20q-7-8-15-7l2 4-5 3q8 5 17 5z", "currentColor") + line("M23 21Q40 11 60 15", K, 7.500) + line("M23 21Q40 11 60 15", "currentColor", 4.500) + e(23, 21.500, 3.200, 3.600, "currentColor") + armF(f, W.dino, W.dino),
    back:(f, C) => bl(f, W.dino, W.dino, "#d9c9ff", 10) + ba(f, W.dino, W.dino, 15) + bt(W.dino) + `<g transform="rotate(${sway(f)} 32 66)">` + p("M20 63q12-6 24 0 1 13 10 18 7 3 15-1-5 14-22 14Q22 93 20 63z", W.dino) + p("M27 62h10l-4-9zM30 73l9-2-7-7zM36 82l8-4-9-4zM46 88l5-6-9-1z", W.yel) + "</g>" + bh(W.dino, 24, 21)
      + p("M25 7L32-9 39 7zM24.500 25l7.500-14 7.500 14zM26 42l6-12 6 12z", W.yel) + line("M8 24q8-3 16-4M56 24q-8-3-16-4", K, 9) + line("M8 24q8-3 16-4M56 24q-8-3-16-4", C, 5.500) + p(`M54 25q10 0 16 ${8 + sway(f)}l-5 1 1 6q-9-3-14-10z`, C) + e(54, 24, 4, 4.500, C)}
];
// 現在用老師提供的 10 個角色。想改回原本的 8 個造型，把 NEW 改成 false
const NEW = true, A = globalThis.SKIN_ART;
// 側面圖檔：兩格之間上下跳、前後傾，看起來像在跑。腳下的圓盤是代表色
const shot = (id, f, a = A.side[id]) => { const s = Math.min(84 / a[1], 66 / a[0]), w = a[0] * s, h = a[1] * s; return `<ellipse cx="37" cy="76" rx="${f ? 21 : 25}" ry="4" fill="currentColor" opacity=".9"/><image href="${a[2]}" x="${37 - w / 2}" y="${77 - h - (f ? 3 : 0)}" width="${w}" height="${h}" transform="rotate(${f ? 3 : -2} 37 40)"/>`; };
// 背影畫在 skins10.js。如果有背影圖檔，會改用圖檔
const rear = (id, f, a = A.back[id]) => { const s = Math.min(112 / a[1], 84 / a[0]), w = a[0] * s, h = a[1] * s; return `<image href="${a[2]}" x="${32 - w / 2}" y="${95 - h - (f === 1 || f === 3 ? 3 : 0)}" width="${w}" height="${h}" transform="rotate(${({0:-3, 2:3})[f] || 0} 32 90)"/>`; };
const SKINS = NEW && A ? [null, ...SKINS10.map(s => ({n:s.n, side:f => shot(s.id, f), back:(f, C) => `<ellipse cx="32" cy="92" rx="25" ry="4" fill="${C}" opacity=".9"/>` + (A.back[s.id] ? rear(s.id, f) : s.back(f))}))] : CLASSIC;
const N = SKINS.length - 1, part = c => [c | 0, Math.round((c % 1) * 100)], join = (color, skin) => skin ? +(color + skin / 100).toFixed(2) : color;
/* 一般同學的側面：和背影同一套制服、書包。奇數色是馬尾女生，偶數色是男生 */
const kid = (f, girl) => { const S = "#f8cfa8", H = girl ? "#4a2f24" : "#2a2230";
  return legB(f, S, "currentColor", 5.500) + armB(f, "#fff", S) + legF(f, S, "currentColor", 5.500) + torso("#fff") + p("M25 58q12 3 25 0l1 7q-7 4-13 2-7 2-14-2z", "#2b3a63") + p("M14 45q0-5 6-5h8q4 0 4 5v15q0 4-4 4h-8q-6 0-6-5z", "currentColor") + p("M15 52h9v9h-6q-3 0-3-4z", "#0002") + line("M31 42q6 5 3 15", "currentColor", 3.500)
    + (girl ? p(f ? "M27 14Q12 10 6 22q-2 11 3 16 2-9 9-11 8-3 11-7z" : "M27 14Q12 4 2 14q-3 8-1 14 6-5 13-4 9 0 14-4z", H) : "") + head(S, 44, 28, 19.500, 17) + e(33, 32, 3.500, 4.200, S)
    + p(girl ? "M26 31Q21 8 43 7q20-1 21 18-6-1-10-7-5 6-15 6-4 1-5 6-4-1-8 1z" : "M26 32Q20 9 38 7l2-5 4 5 5-4 1 5q13 3 14 17-5-1-7-5l-2 4-7-5-3 5-7-4-2 5q-3 2-4 6-3-2-6 1z", H) + line("M34 13q5-3 10-3", "#fff6", 2.500)
    + (girl ? e(28, 14, 4, 4, "currentColor") : "") + eye(47, 30) + eye(58.5, 30) + (girl ? line("M43.500 26l-1.800-1M62.500 26l1.500-1", K, 1.400) : line("M44 23.500l5-.5M57 23l4 .5", K, 1.500)) + blush(43, 36.500) + p("M51 36.500q3 1.500 5.500-.3-.5 4.300-3 4.300-2.300-.3-2.500-4z", "#e2475a", `stroke="${K}" stroke-width="1"`) + armF(f, "#fff", S); };
const defs = document.querySelector("defs");
if (defs) defs.insertAdjacentHTML("beforeend", [["car", f => kid(f, 0)], ["carg", f => kid(f, 1)], ...SKINS.slice(1).map((s, i) => ["car" + (i + 1), s.side])].map(([id, d]) => `<symbol id="${id}" viewBox="-2 -12 78 93"><g>${`<animate attributeName="display" values="inline;none" dur=".36s" calcMode="discrete" repeatCount="indefinite"/>`}${d(0)}</g><g display="none"><animate attributeName="display" values="none;inline" dur=".36s" calcMode="discrete" repeatCount="indefinite"/><g transform="translate(0 -1.500)">${d(1)}</g></g></symbol>`).join(""));
const href = c => { const [k, s] = part(c); return "#car" + (s || (k % 2 ? "g" : "")); };
globalThis.Skins = {list:SKINS, N, part, join, href, BOX:"-12 -20 88 116", K:88 / 64};
})();
