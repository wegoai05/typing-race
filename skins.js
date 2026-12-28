// 獎勵造型：原創動物同學。得到前三名可以挑一個，之後進遊戲就能換上。
// 傳給其他人的顏色數字 c：整數部分是書包顏色 0 到 9，小數部分是造型編號（3.05 = 3 號色、5 號造型），資料庫規則不用改。
// fur 毛色、leg 手腳顏色；back 是背後看到的頭，tail 是尾巴（畫在書包下面），side 是側面的頭。
(() => {
const L = 'stroke="#15130f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x = 34, y = 10) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#15130f"/><circle cx="${x + .5}" cy="${y - .6}" r=".5" fill="#fff"/>`;
const ear2 = (c, d) => `<path d="M20 11L19-3l10 6zM44 11L45-3l-10 6z" fill="${c}" ${L}/><path d="M22 6l-1-5 5 3zM42 6l1-5-5 3z" fill="${d}"/>`;
const head = c => `<circle cx="32" cy="16" r="13.5" fill="${c}" ${L}/>`, face = c => `<circle cx="29" cy="11" r="9.5" fill="${c}" ${L}/>`;
const SKINS = [null,
  {n:"小企鵝", fur:"#2f4270", leg:"#ff9d2e", tail:`<path d="M27 58h10l-5 9z" fill="#2f4270" ${L}/>`,
    back:`<path d="M29 4q-1-6 3-7 0 3 4 4z" fill="#2f4270" ${L}/>${head("#2f4270")}<path d="M20 17q-1 7 5 10M44 17q1 7-5 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    side:`<path d="M26 3q-3-4 0-6 1 3 5 3z" fill="#2f4270" ${L}/>${face("#2f4270")}<path d="M30 6q8-2 8 6 0 6-7 7-4-2-4-6t3-7z" fill="#fff"/><path d="M37 10l7 2.5-7 2z" fill="#ff9d2e" ${L}/>${eye()}`},
  {n:"柴犬", fur:"#e59a50", leg:"#f7e3c6", tail:`<path d="M31 66q-9-2-6-10 5-6 11-1 3 6-3 8-4 0-3-4" fill="#e59a50" ${L}/><path d="M28 58q4-3 7 0" stroke="#fff3dc" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    back:`${ear2("#e59a50", "#b86f2f")}${head("#e59a50")}`,
    side:`<path d="M22 6l1-11 8 6z" fill="#e59a50" ${L}/><path d="M24 3l1-4 3 3z" fill="#fff3dc"/>${face("#e59a50")}<path d="M31 12q5-3 10 0 1 4-3 6-6 2-9-1z" fill="#fff3dc" ${L}/><circle cx="41" cy="12.5" r="1.8" fill="#15130f"/>${eye(33, 8.5)}<circle cx="32" cy="5" r="1.2" fill="#fff3dc"/>`},
  {n:"白兔", fur:"#fbf5ea", leg:"#fbf5ea", tail:`<circle cx="32" cy="61" r="5.5" fill="#fff" ${L}/>`,
    back:`<path d="M25 6q-7-20-1-23 6 1 6 21zM39 6q7-20 1-23-6 1-6 21z" fill="#fbf5ea" ${L}/>${head("#fbf5ea")}`,
    side:`<path d="M24 4q-9-14-5-19 7 2 9 17z" fill="#fbf5ea" ${L}/><path d="M29 3q-2-16 3-19 5 5 1 19z" fill="#fbf5ea" ${L}/><path d="M31 0q-1-9 1.5-12 1.5 5 0 12z" fill="#ffb3c4"/>${face("#fbf5ea")}<circle cx="35" cy="14" r="2" fill="#ffc3cf"/><path d="M38 11l2 1-2 1.500z" fill="#f0849c"/>${eye()}`},
  {n:"台灣黑熊", fur:"#34313c", leg:"#34313c", tail:`<circle cx="32" cy="60" r="4" fill="#34313c" ${L}/>`,
    back:`<circle cx="21" cy="5" r="5.5" fill="#34313c" ${L}/><circle cx="43" cy="5" r="5.5" fill="#34313c" ${L}/>${head("#34313c")}`,
    side:`<path d="M24 20l6 6 5-6" stroke="#fff3b8" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="23" cy="2.5" r="4.3" fill="#34313c" ${L}/>${face("#34313c")}<path d="M32 12q5-3 9 0 1 4-3 5.5-5 1-7-1z" fill="#d9b88f" ${L}/><circle cx="40.5" cy="12.5" r="1.7" fill="#15130f"/><circle cx="33" cy="8.5" r="1.9" fill="#fff"/><circle cx="33.4" cy="8.5" r="1.2" fill="#15130f"/>`},
  {n:"石虎", fur:"#cfa56b", leg:"#dcb985", tail:`<path d="M32 60q12 2 11 13" stroke="#15130f" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M32 60q12 2 11 13" stroke="#cfa56b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M37 60l-1 4M42 64l-4 3M45 70h-5" stroke="#5a3a22" stroke-width="2"/>`,
    back:`<path d="M19 11q-2-12 3-13 6 2 8 6zM45 11q2-12-3-13-6 2-8 6z" fill="#2b211c" ${L}/><circle cx="23" cy="3" r="1.8" fill="#fff"/><circle cx="41" cy="3" r="1.8" fill="#fff"/>${head("#cfa56b")}<path d="M28 5v9M32 4v11M36 5v9" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/><g fill="#5a3a22"><ellipse cx="23" cy="17" rx="1.8" ry="2.4"/><ellipse cx="41" cy="17" rx="1.8" ry="2.4"/><ellipse cx="28" cy="21" rx="1.6" ry="2"/><ellipse cx="36" cy="21" rx="1.6" ry="2"/></g>`,
    side:`<path d="M21 6q-1-10 3-10 5 2 7 6z" fill="#2b211c" ${L}/>${face("#cfa56b")}<path d="M29 2l1 5M33 2.500v4" stroke="#5a3a22" stroke-width="1.8" stroke-linecap="round"/><path d="M34 6v3" stroke="#fff" stroke-width="2"/><path d="M33 12q4-2 6 .5 0 4-4 4.5-3 0-4-2z" fill="#fff6e4"/><path d="M37.5 11l2 .8-1.5 1.500z" fill="#d9707f"/><g fill="#5a3a22"><circle cx="24" cy="10" r="1.5"/><circle cx="26" cy="15" r="1.4"/></g>${eye(33.5, 9.5)}`},
  {n:"台灣藍鵲", fur:"#23252f", leg:"#e2452f", tail:`<path d="M28 58h8l2 24-6 6-6-6z" fill="#2f74d0" ${L}/><path d="M26.5 80l5.5 7 5.5-7z" fill="#fff"/><path d="M32 60v20" stroke="#1c4c93" stroke-width="1.5"/>`,
    back:`<path d="M30 3l-2-6 5 3 3-3v6z" fill="#23252f" ${L}/>${head("#23252f")}<path d="M21 23q11 8 22 0-3 6-11 6.500T21 23z" fill="#2f74d0"/>`,
    side:`<path d="M25 3l-4-4 7 1z" fill="#23252f" ${L}/>${face("#23252f")}<path d="M22 17q6 5 13 1l-3 3h-7z" fill="#2f74d0"/><path d="M37 8q7 1 9 4.5-5 1.5-9 .5z" fill="#e2452f" ${L}/><circle cx="33.5" cy="9" r="2.2" fill="#ffd21f"/><circle cx="33.8" cy="9" r="1.2" fill="#15130f"/>`},
  {n:"青蛙", fur:"#74c04f", leg:"#74c04f", tail:"",
    back:`<circle cx="23" cy="4" r="6" fill="#74c04f" ${L}/><circle cx="41" cy="4" r="6" fill="#74c04f" ${L}/><path d="M17 17q0-13 15-13t15 13q-2 12-15 12.500T17 17z" fill="#74c04f" ${L}/><g fill="#4f9636"><circle cx="27" cy="13" r="2"/><circle cx="36" cy="11" r="2.6"/><circle cx="33" cy="20" r="1.8"/></g>`,
    side:`<path d="M19 12q0-9 10-9t11 8q0 8-10 9-10 0-11-8z" fill="#74c04f" ${L}/><circle cx="32" cy="2.5" r="4.6" fill="#74c04f" ${L}/><circle cx="33" cy="2" r="2.9" fill="#fff"/><circle cx="33.8" cy="2" r="1.6" fill="#15130f"/><path d="M31 14q5 1 8-2" stroke="#2f5f22" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="32" cy="10.5" r="1.7" fill="#ff9fae"/>`},
  {n:"小恐龍", fur:"#45b3a3", leg:"#45b3a3", tail:`<path d="M25 57h14q0 14-7 22-7-8-7-22z" fill="#45b3a3" ${L}/><path d="M29 60h6l-3 5zM30 67h4l-2 5z" fill="#ffb03b" ${L}/>`,
    back:`${head("#45b3a3")}<path d="M27 6l5-11 5 11zM28 14l4-8 4 8zM28 22l4-8 4 8z" fill="#ffb03b" ${L}/>`,
    side:`<path d="M21 3l-3-6 7 1zM18 9l-5-4 6-2zM18 15l-6-1 5-4z" fill="#ffb03b" ${L}/>${face("#45b3a3")}<path d="M32 9q8-2 11 2 0 6-5 7-7 1-9-2z" fill="#45b3a3" ${L}/><path d="M34 15.500q5 1 8-1.5" stroke="#1f5f56" stroke-width="1.4" fill="none"/><path d="M36 15.500l1 2 1.2-2z" fill="#fff"/><circle cx="41" cy="10.8" r=".7" fill="#1f5f56"/>${eye(32.5, 8)}`}
];
const N = SKINS.length - 1, part = c => [c | 0, Math.round((c % 1) * 100)], join = (color, skin) => skin ? +(color + skin / 100).toFixed(2) : color;
// 側面跑步圖：沿用 #car 的身體，換掉頭和膚色
const base = document.getElementById("car");
if (base) for (let i = 1; i <= N; i++) {
  const s = base.cloneNode(false), h = base.innerHTML, S = SKINS[i], cut = h.indexOf('<circle cx="29" cy="11"'); s.id = "car" + i; s.setAttribute("viewBox", "0 -14 48 62");
  s.innerHTML = h.slice(0, cut).replace(/#f2c39b/g, S.leg) + S.side; base.after(s);
}
// 造型代碼：5 碼，記錄有哪些造型和座號，換電腦或電腦還原後輸入就能取回
const AB = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", hash = v => { v = Math.imul(v + 7919, 0x9E3779B1); v ^= v >>> 15; v = Math.imul(v, 0x85EBCA6B); return (v ^ v >>> 13) >>> 0; };
const seat = name => { const m = /\d+/.exec((name || "").normalize("NFKC")); return m ? +m[0] % 100 : 0; };
const encode = (mask, st) => { const v = mask | st << 8, k = hash(v) & 1023; let x = ((v ^ hash(k + 99999) & 32767) * 1024) + k, s = ""; for (let i = 0; i < 5; i++) { s = AB[x & 31] + s; x >>>= 5; } return s; };
const decode = t => {
  const s = t.normalize("NFKC").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1"); if (s.length !== 5) return null;
  let x = 0; for (const c of s) { const i = AB.indexOf(c); if (i < 0) return null; x = x * 32 + i; }
  const k = x % 1024, v = Math.floor(x / 1024) ^ hash(k + 99999) & 32767; return (hash(v) & 1023) === k && v >> 8 < 100 ? {mask:v & 255, seat:v >> 8} : null;
};
globalThis.Skins = {list:SKINS, N, part, join, seat, encode, decode};
})();
