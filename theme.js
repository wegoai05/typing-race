// 校園版外觀：地圖站名、道具名稱、台詞和圖案都集中在這個檔案，換造型只要改這裡，不會動到比賽規則。
(() => {
const person = (x, {skin = "#f2c39b", hair = "#2b211c", top = "#fff", legs = "#2f3646", s = 1, wave = 0, extra = "", face = ""}) =>
  `<g transform="translate(${x} 70) scale(${s})"><path d="M-6-20h12v20h-5v-13h-2V0h-5z" fill="${legs}"/><path d="M-9-40q9-5 18 0l1 22h-20z" fill="${top}"/><path d="M${wave ? "8-37l9-13" : "9-37l4 15"}" stroke="${top}" stroke-width="5" stroke-linecap="round"/><circle cx="${wave ? 18 : 13.5}" cy="${wave ? -53 : -20}" r="3" fill="${skin}"/><path d="M-9-37l-4 15" stroke="${top}" stroke-width="5" stroke-linecap="round"/><circle cy="-50" r="9" fill="${skin}"/><path d="M-9.5-50q-1-11 9.5-11t9.5 11q-5-5-9.5-5t-9.5 5z" fill="${hair}"/><circle cx="-3" cy="-49" r="1.2"/><circle cx="4" cy="-49" r="1.2"/>${face}${extra}</g>`;
const officer = (x, s, blow) => person(x, {top:"#d9f227", legs:"#3c4a3a", hair:"#3c4a3a", s, wave:!blow,
  extra:`<path d="M-9-31h18v4h-18z" fill="#fff"/><path d="M-11-55h22l-2-8h-18z" fill="#3c4a3a"/>`, face: blow ? `<path d="M0-46h11v3.5H6a3.5 3.5 0 1 1-6-1z" fill="#e3261b" stroke="#15130f" stroke-width=".8"/><path d="M13-49l4-3M14-45h5M13-41l4 3" stroke="#fff" stroke-width="1.5"/>` : `<path d="M-1-45h5" stroke="#7a3d20" stroke-width="1.5"/>`});
const homeroom = (x, s) => person(x, {top:"#c23b6b", legs:"#39304d", hair:"#51301d", s, wave:1, face:`<ellipse cx="1" cy="-44.5" rx="3" ry="2.5" fill="#7a1420"/>`});
// 資訊老師的卡通造型：蓬鬆黑短髮、細框圓眼鏡、黑襯衫、比兩根手指的招牌手勢
const teacher = (x, s) => `<g transform="translate(${x} 70) scale(${s})"><path d="M-7-16h14v16h-6v-9h-2v9h-6z" fill="#33343d"/><path d="M-10-31q10-5 20 0l2 18h-24z" fill="#1b1b20" stroke="#6d7080" stroke-width=".8"/><path d="M-5-33l5 5 5-5M0-28v15" fill="none" stroke="#6d7080" stroke-width="1"/>
<path d="M-10-29l-5 13" stroke="#1b1b20" stroke-width="5.5" stroke-linecap="round"/><circle cx="-15" cy="-13.5" r="2.8" fill="#f2c39b"/><path d="M10-28l8 5 3-9" fill="none" stroke="#1b1b20" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="none" stroke="#f2c39b" stroke-linecap="round"><path d="M21-37v-9" stroke-width="2.6"/><path d="M23-37l5-7" stroke-width="2.6"/></g><circle cx="21.5" cy="-36.5" r="3.6" fill="#f2c39b"/>
<circle cx="-13" cy="-45" r="2.6" fill="#eeb88c"/><circle cx="13" cy="-45" r="2.6" fill="#eeb88c"/><path d="M-13-50q0 19 13 19t13-19q0-10-13-10t-13 10z" fill="#f2c39b"/>
<path d="M-14.5-46q-4-13 3-18 3-5 10-4 9-3 13 4 6 5 3 18l-2.5-6q-1-4-4-5l-2 3-3-4-3 5-3-4-3 4-3-2-2.5 5z" fill="#1f1a1a"/>
<circle cx="-5.5" cy="-45.5" r="1.4"/><circle cx="5.5" cy="-45.5" r="1.4"/><g fill="#ffffff55" stroke="#4a4038" stroke-width=".9"><circle cx="-5.5" cy="-45.5" r="4.6"/><circle cx="5.5" cy="-45.5" r="4.6"/><path d="M-1-46q1-1 2 0M-10-46.5l-3-.5M10-46.5l3-.5" fill="none"/></g>
<path d="M-4.5-38q4.5 1.5 9 0-1 5-4.5 5t-4.5-5z" fill="#fff" stroke="#8a3d2b" stroke-width="1"/></g>`;
const win = (x, y, n, w = 9, g = 5, h = 9, c = "#bfe3f5") => Array.from({length:n}, (_, i) => `<rect x="${x + i * (w + g)}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join("");
const room = (c, inner) => `<path d="M8 70V14h104v56z" fill="${c}"/><path d="M4 14h112V8H4z" fill="#5a4636"/><path d="M14 20h92v50H14z" fill="#fff6df"/>${inner}`;
const bus = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M2 6q0-6 6-6h68q8 0 10 8l4 18v12H2z" fill="#ffb400" stroke="#15130f" stroke-width="2"/><path d="M2 24h87v4H2z" fill="#1c7c4a"/>${win(8, 7, 5, 11, 3, 11)}<path d="M79 7h3l5 15h-8z" fill="#bfe3f5"/><circle cx="20" cy="38" r="8" fill="#15130f"/><circle cx="70" cy="38" r="8" fill="#15130f"/><circle cx="20" cy="38" r="3" fill="#ccc"/><circle cx="70" cy="38" r="3" fill="#ccc"/></g>`;

// 所有畫好的地點，圖案畫在 120x70 的框裡
const places = [
  ["校車", bus(14, 24, 1)],
  ["過馬路", `<path d="M0 60h120v10H0z" fill="#55565e"/>${[4, 26, 48, 70, 92].map(x => `<path d="M${x} 60h13l3 10H${x + 3}z" fill="#fff"/>`).join("")}${officer(62, .95)}`],
  ["7-11", `<path d="M10 22h100v48H10z" fill="#fff"/><path d="M6 12h108v5H6z" fill="#f58220"/><path d="M6 17h108v5H6z" fill="#e3261b"/><path d="M6 22h108v5H6z" fill="#128a4b"/><path d="M18 34h34v30H18zM76 34h26v30H76z" fill="#bfe3f5"/><path d="M56 34h16v36H56z" fill="#8fc6e0"/><text x="60" y="9" text-anchor="middle" font-size="11" font-weight="900" fill="#17130c">7-11</text>`],
  ["校門口", `<path d="M10 20h14v50H10zM96 20h14v50H96z" fill="#a8482f"/><path d="M6 12h108v10H6z" fill="#7d3222"/><path d="M28 48h20v22H28z" fill="none" stroke="#5d6470" stroke-width="2"/><path d="M33 48v22M38 48v22M43 48v22" stroke="#5d6470" stroke-width="2"/>${person(74, {top:"#2f3646", legs:"#2f3646", hair:"#8b8b8b", wave:1, s:.9, extra:`<path d="M-3-39h6l-3 14z" fill="#e3261b"/>`})}`],
  ["敬德樓", `<path d="M10 6h100v64H10z" fill="#d98a5b"/><path d="M6 3h108v5H6z" fill="#8a4a2b"/>${[14, 30, 46].map(y => win(18, y, 6, 10, 5)).join("")}<path d="M52 56h16v14H52z" fill="#5a3a26"/>`],
  ["操場", `<ellipse cx="60" cy="52" rx="58" ry="18" fill="#c8512f"/><ellipse cx="60" cy="52" rx="46" ry="12" fill="none" stroke="#fff"/><ellipse cx="60" cy="52" rx="36" ry="9" fill="#4c9a3f"/><path d="M98 48V12h14v10H98" fill="#fff" stroke="#5d6470" stroke-width="2"/><path d="M100 24h10" stroke="#e3261b" stroke-width="2"/>`],
  ["小木屋", `<path d="M0 70h12v-8h10v-8h10v-8h8v24z" fill="#a9a08c"/><path d="M42 34h62v36H42z" fill="#a86a35"/><path d="M36 36l37-26 37 26z" fill="#6b3d1b"/><path d="M42 46h62M42 57h62" stroke="#82501f" stroke-width="2"/><path d="M50 46h14v24H50z" fill="#4b2a12"/><path d="M74 52h11v18H74z" fill="#2b8a4b"/><path d="M89 52h11v18H89z" fill="#2b6cff"/>`],
  ["教務處", room("#7fa7c7", `<path d="M56 42h42v6H56zM60 48v22M94 48v22" fill="#a86a35" stroke="#a86a35" stroke-width="3"/><path d="M62 34h14v8H62zM80 30h10v12H80z" fill="#e3261b"/><path d="M22 28h22v26H22z" fill="#fff" stroke="#5d6470"/><path d="M26 34h14M26 39h14M26 44h9" stroke="#5d6470"/>`)],
  ["學務處", room("#8cbf8a", `<path d="M58 28h38v18H58z" fill="#256b4a"/><path d="M63 34h22M63 40h14" stroke="#fff" stroke-width="2"/>${officer(36, .8)}`)],
  ["成英樓", `<path d="M4 30Q60-14 116 30v40H4z" fill="#8f6bb3"/><path d="M14 36h92v34H14z" fill="#3a2350"/><path d="M14 36h92q-12 22-20 22H34q-8 0-20-22z" fill="#c22a3a"/><path d="M20 60h80v10H20z" fill="#b98247"/><path d="M60 38l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffcb05"/>`],
  ["實驗室", room("#79c2bd", `<path d="M20 54h80v5H20z" fill="#5d6470"/><path d="M34 32h8v8l7 14H27l7-14z" fill="#d9f0ff" stroke="#5d6470"/><path d="M31 46h14l4 8H27z" fill="#35d07f"/><path d="M62 34h5v20h-5zM72 34h5v20h-5z" fill="#ff7ab8" stroke="#5d6470"/><path d="M84 54V38h8M82 54h12" stroke="#17130c" stroke-width="3" fill="none"/>`)],
  ["音樂教室", room("#e3a75a", `<path d="M24 70V40h20q26 0 30 14h12v16z" fill="#17130c"/><path d="M24 50h20v5H24z" fill="#fff"/><path d="M88 42V26l12-3v16" fill="none" stroke="#e3261b" stroke-width="2.5"/><circle cx="85" cy="42" r="4" fill="#e3261b"/><circle cx="97" cy="39" r="4" fill="#e3261b"/>`)],
  ["表藝教室", room("#d98aa8", `<path d="M18 24h60v32H18z" fill="#cfe9f5"/><path d="M16 46h64" stroke="#a86a35" stroke-width="3"/><g stroke="#c23b6b" stroke-width="5" stroke-linecap="round" fill="none"><path d="M88 40v14M88 54l-9 15M88 54l12 6M88 42l-14-8M88 42l13-10"/></g><circle cx="88" cy="32" r="6" fill="#f2c39b"/>`)],
  ["電腦教室", room("#2b6cff", `${[20, 44].map(x => `<path d="M${x} 36h20v14H${x}z" fill="#17130c"/><path d="M${x + 2} 38h16v10h-16z" fill="#7fe0ff"/><path d="M${x + 8} 50h4v5h-4z" fill="#17130c"/>`).join("")}<path d="M16 55h52v4H16zM20 59v11M64 59v11" stroke="#a86a35" stroke-width="3"/>${teacher(84, .8)}`)]
];

// 這條路線會經過的地點，依序是起點到終點：[站名, 立體場景, 走廊牆壁的兩種顏色]
// 場景：street 街道、campus 校園、field 操場、hall 室內走廊、stairs 室內樓梯往上。想換地點就改這裡，站名要和上面一樣
const route = [
  ["校車", "street"], ["7-11", "street"], ["校門口", "campus"], ["操場", "field"], ["小木屋", "campus"],
  ["教務處", "stairs", ["#9fc3dd", "#93b8d3"]], ["電腦教室", "hall", ["#6f9dff", "#6390f5"]]
];
const stops = route.map(r => places.find(p => p[0] === r[0]));

globalThis.THEME = {
  teacherName: "資訊老師",
  items: {
    banana: {n:"牛奶瓶", d:"牛奶灑滿地，後面五個人滑倒", hit:"踩到灑出來的牛奶，滑倒了！"},
    ink:    {n:"粉筆灰", d:"前面五個人的畫面蒙上一層白霧", hit:"都是粉筆灰，瞇著眼睛打下去！"},
    caps:   {n:"班導點名", d:"往前一個一個點三個人，單字要打大寫", hit:"班導點名：「大聲一點！」紫色的單字要全部打大寫"},
    water:  {n:"教官哨子", d:"教官吹哨，前五名立正不能動", hit:"教官吹哨！立正不要動"},
    rocket: {n:"校車", d:"自動衝刺 5 秒，手可以休息", hit:"搭上校車，手放鬆休息一下"},
    mush:   {n:"下午的麵包", d:"狂按一個鍵，無敵衝刺撞開同學", hit:"狂按，無敵衝刺！"}
  },
  ev: {
    fly: f => `${f} 吹響哨子，教官來了！`, rocket: f => `${f} 搭上校車往前衝！`, mush: f => `${f} 吃了麵包，無敵衝刺！`, bump: (f, t) => `${f} 一路撞開 ${t}`,
    banana: (f, t) => `${f} 灑了牛奶，${t} 滑倒了`, ink: (f, t) => `${f} 的粉筆灰撒到 ${t}`, caps: (f, t) => `班導點名 ${t}，是 ${f} 害的`, water: (f, t) => `教官吹哨，${t} 立正站好`,
    miss: (f, n) => `${f} 的${n}落空了`
  },
  stops: stops.map(s => s[0]),
  env: route.map(r => r[1]), wall: route.map(r => r[2]),
  say: {fin:"準時抵達！歡迎來到電腦教室", win:n => `${n} 最準時，第一個抵達電腦教室！`}
};
const sym = {
  banana: ["0 0 32 32", `<path d="M12 2h8v5l4 7v13q0 3-3 3H11q-3 0-3-3V14l4-7z" fill="#fff" stroke="#15130f" stroke-width="1.8"/><path d="M11.5 1.5h9V6h-9z" fill="#2b6cff"/><path d="M8.5 16h15v8h-15z" fill="#7cc6ff"/><circle cx="16" cy="20" r="2.5" fill="#fff"/>`],
  ink: ["0 0 32 32", `<g fill="#fff"><circle cx="8" cy="10" r="5"/><circle cx="16" cy="7" r="6"/><circle cx="25" cy="11" r="5"/><circle cx="12" cy="14" r="5"/><circle cx="21" cy="14" r="5"/></g><path d="M4 19h24v5H4z" fill="#a86a35" stroke="#15130f" stroke-width="1.5"/><path d="M4 24h24v5H4z" fill="#3a3a44" stroke="#15130f" stroke-width="1.5"/>`],
  caps: ["0 0 32 32", `<rect x="4" y="2" width="24" height="28" rx="3" fill="#7a2fd0" stroke="#fff" stroke-width="1.5"/><path style="display:var(--en,inline)" d="M16 6l7 18h-4l-1.4-4h-3.2L13 24H9zM16 12.5L15 17h2z" fill="#fff"/><text style="display:var(--zh,none)" x="16" y="22.500" font-size="18" font-weight="900" text-anchor="middle" fill="#fff" font-family="Noto Sans TC,Microsoft JhengHei,sans-serif">罰</text>`],
  water: ["0 0 32 32", `<path d="M2 9h17l10-3v7l-7 2a9 9 0 1 1-17-1H2z" fill="#e3261b" stroke="#15130f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="18" r="4" fill="#15130f"/><path d="M10 6l-2-4M15 5V1M20 5l2-4" stroke="#fff" stroke-width="2"/>`],
  rocket: ["0 0 32 32", bus(1, 7, .33)],
  mush: ["0 0 32 32", `<path d="M3 17Q3 6 16 6t13 11q0 9-4 9H7q-4 0-4-9z" fill="#d98a3a" stroke="#15130f" stroke-width="1.8"/><path d="M8 13q3-4 8-4" stroke="#ffd9a0" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M12 15l3 3M18 13l3 3" stroke="#8a4d15" stroke-width="2"/>`],
  officer: ["0 0 60 70", officer(28, 1.05, true)], homeroom: ["0 0 60 70", homeroom(26, 1.05)], teacher: ["0 0 60 70", teacher(27, 1)]
};
stops.forEach((s, i) => sym["stop" + i] = ["0 0 120 70", s[1]]);
THEME.art = sym;
document.querySelector("svg defs").insertAdjacentHTML("beforeend", Object.entries(sym).map(([k, [v, h]]) => `<symbol id="${k}" viewBox="${v}">${h}</symbol>`).join(""));
})();
