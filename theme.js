// 校園版外觀：地圖站名、道具名稱、台詞和圖案都集中在這個檔案，換造型只要改這裡，不會動到比賽規則。
(() => {
const person = (x, {skin = "#f2c39b", hair = "#2b211c", top = "#fff", legs = "#2f3646", s = 1, wave = 0, extra = "", face = ""}) =>
  `<g transform="translate(${x} 70) scale(${s})"><path d="M-6-20h12v20h-5v-13h-2V0h-5z" fill="${legs}"/><path d="M-9-40q9-5 18 0l1 22h-20z" fill="${top}"/><path d="M${wave ? "8-37l9-13" : "9-37l4 15"}" stroke="${top}" stroke-width="5" stroke-linecap="round"/><circle cx="${wave ? 18 : 13.5}" cy="${wave ? -53 : -20}" r="3" fill="${skin}"/><path d="M-9-37l-4 15" stroke="${top}" stroke-width="5" stroke-linecap="round"/><circle cy="-50" r="9" fill="${skin}"/><path d="M-9.5-50q-1-11 9.5-11t9.5 11q-5-5-9.5-5t-9.5 5z" fill="${hair}"/><circle cx="-3" cy="-49" r="1.2"/><circle cx="4" cy="-49" r="1.2"/>${face}${extra}</g>`;
const officer = (x, s, blow) => person(x, {top:"#d9f227", legs:"#3c4a3a", hair:"#3c4a3a", s, wave:!blow,
  extra:`<path d="M-9-31h18v4h-18z" fill="#fff"/><path d="M-11-55h22l-2-8h-18z" fill="#3c4a3a"/>`, face: blow ? `<path d="M0-46h11v3.5H6a3.5 3.5 0 1 1-6-1z" fill="#e3261b" stroke="#15130f" stroke-width=".8"/><path d="M13-49l4-3M14-45h5M13-41l4 3" stroke="#fff" stroke-width="1.5"/>` : `<path d="M-1-45h5" stroke="#7a3d20" stroke-width="1.5"/>`});
const homeroom = (x, s) => person(x, {top:"#c23b6b", legs:"#39304d", hair:"#51301d", s, wave:1, face:`<ellipse cx="1" cy="-44.5" rx="3" ry="2.5" fill="#7a1420"/>`});
// 資訊老師的卡通造型，畫在 240x280 的框裡：中分蓬鬆短髮、細框圓眼鏡、黑襯衫、招牌的兩根手指
const teacherArt = (() => {
const O = "#17131a", SK = "#f8cfa9", SD = "#e5a97f", HR = "#2b2123", HL = "#655049", SH = "#2d303d", SS = "#20222d", CO = "#3b3f50", RIM = "#666e88";
const limb = (d, c, w, o = w + 6) => `<path d="${d}" stroke="${O}" stroke-width="${o}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
<g stroke="${O}" stroke-width="3.4"><path d="M83 254h24v18H72q-3-13 11-18zM117 254h24q14 5 11 18h-35z" fill="#fdfbf5"/><path d="M73 267h33M118 267h33" stroke="#aeb4c6" stroke-width="3.4"/><path d="M88 258l7 3M136 258l-7 3" stroke="#aeb4c6" stroke-width="2.4"/></g>
${limb("M80 150Q58 170 53 184Q58 197 78 207", SH, 17)}<path d="M66 163q-9 10-11 20" stroke="${RIM}" stroke-width="2.6"/>
<path d="M70 197l11 7-5 10-12-7z" fill="${CO}" stroke="${O}" stroke-width="3"/><path d="M78 206l9 7" stroke="${SK}" stroke-width="9"/>
<path d="M81 194h62l-1 62h-26l-4-40-4 40H82z" fill="#434859" stroke="${O}" stroke-width="3.4"/><path d="M112 205v11M83 207q8 1 11 14" stroke="${O}" stroke-width="2.6"/><path d="M88 226l2 26M136 212l-1 40" stroke="#5a6076" stroke-width="2.4"/>
<path d="M92 132Q76 134 74 148l6 52q32 8 64 0l6-52q-2-14-18-16z" fill="${SH}" stroke="${O}" stroke-width="3.4"/>
<path d="M78 170l4 29q12 3 24 3-20-9-28-32zM146 172l-4 27-14 3q13-9 18-30z" fill="${SS}"/>
<path d="M99 116h26v18l-13 14-13-14z" fill="${SK}" stroke="${O}" stroke-width="3.4"/><path d="M101 121h22v9q-11 7-22-1z" fill="${SD}"/>
<path d="M101 134q11 8 22 0l-11 22z" fill="#13141a"/>
<path d="M112 157v46" stroke="${O}" stroke-width="2.4"/><path d="M115.500 158v44" stroke="${RIM}" stroke-width="1.3"/><g fill="#a3abc2"><circle cx="112" cy="167" r="1.9"/><circle cx="112" cy="180" r="1.9"/><circle cx="112" cy="193" r="1.9"/></g>
<path d="M98 126l-9 7 12 20 11-11zM126 126l9 7-12 20-11-11z" fill="${CO}" stroke="${O}" stroke-width="3"/><path d="M93 134l8 13M131 134l-8 13" stroke="${RIM}" stroke-width="1.6"/>
<path d="M124 168h13v10q-6 4-13 0z" stroke="${SS}" stroke-width="2.4"/><path d="M125 170h11" stroke="${RIM}" stroke-width="1.4"/>
${limb("M144 149Q160 172 178 180Q190 180 190 152", SH, 17)}<path d="M151 156q12 15 26 21" stroke="${RIM}" stroke-width="2.6"/>
<path d="M145 145q-3 12 4 19" stroke="${SH}" stroke-width="10"/>
<path d="M179 143h23v12h-23z" fill="${CO}" stroke="${O}" stroke-width="3"/><circle cx="196" cy="149" r="1.6" fill="#a3abc2"/>
<g>${limb("M187 121L183 93", SK, 8, 14)}${limb("M195 121L206 95", SK, 8, 14)}
<path d="M180 122q0-6 7-6h9q9 0 9 8v7q0 12-10 12h-7q-8-1-8-11z" fill="${SK}" stroke="${O}" stroke-width="3"/><path d="M187 121l-1-7M195 121l3-7" stroke="${SK}" stroke-width="8"/>
<path d="M203 125q-5-3-9 0M203 132q-4-3-8 0" stroke="${SD}" stroke-width="2.2"/><path d="M182 133q7 3 13-4" stroke="${O}" stroke-width="10"/><path d="M182 133q7 3 13-4" stroke="${SK}" stroke-width="5.500"/></g>
<g transform="translate(112 126) scale(.94 .96) translate(-112 -140)">
<path d="M66 100Q48 58 66 34h92q18 24 0 66z" fill="${HR}" stroke="${O}" stroke-width="3.4"/>
<g fill="${SK}" stroke="${O}" stroke-width="3.4"><path d="M74 84q-12-7-13 5t14 17zM150 84q12-7 13 5t-14 17z"/></g><path d="M66 90q4 1 5 8M158 90q-4 1-5 8" stroke="${SD}" stroke-width="2.4"/>
<path d="M72 64C69 96 73 112 88 127Q100 140 112 140T136 127C151 112 155 96 152 64C146 34 78 34 72 64z" fill="${SK}" stroke="${O}" stroke-width="3.4"/>
<path d="M151 82C151 104 147 116 134 126Q124 136 113 138 129 128 138 116 146 104 151 82z" fill="${SD}" opacity=".5"/>
<path d="M76 72Q80 82 90 78L100 72 111 52Q124 72 138 74Q145 78 149 72L149 60 112 40 80 60z" fill="${SD}" opacity=".7"/>
<g fill="#f2836f" opacity=".4"><ellipse cx="84" cy="114" rx="5" ry="3"/><ellipse cx="140" cy="114" rx="5" ry="3"/></g>
<path d="M82 79q8-6 18-2M142 79q-8-6-18-2" stroke="${HR}" stroke-width="4.600"/>
<g fill="#2a1c1a"><ellipse cx="93" cy="96" rx="5" ry="6.600"/><ellipse cx="131" cy="96" rx="5" ry="6.600"/></g><g fill="#7a4a34"><ellipse cx="93" cy="99" rx="2.800" ry="2.600"/><ellipse cx="131" cy="99" rx="2.800" ry="2.600"/></g><g fill="#fff"><circle cx="95" cy="93" r="2.200"/><circle cx="133" cy="93" r="2.200"/></g>
<path d="M85 91q7-6 14-1M125 90q7-5 14 1" stroke="${O}" stroke-width="2.600"/>
<g stroke="#5a4a4c" stroke-width="2"><circle cx="92" cy="96" r="15.500" fill="#e4f1ff" fill-opacity=".16"/><circle cx="132" cy="96" r="15.500" fill="#e4f1ff" fill-opacity=".16"/><path d="M107 93q5-4 10 0M76.500 93l-5-2M147.500 93l5-2"/></g>
<path d="M80 95q1-7 6-9.500M120 95q1-7 6-9.500" stroke="#78aeff" stroke-width="2.600"/>
<path d="M110 106q3 3.500 6 0" stroke="#d08c62" stroke-width="2.800"/>
<path d="M98 116q14 4 28 0-1 13-14 13t-14-13z" fill="#96343b" stroke="${O}" stroke-width="2.600"/><path d="M100 117.800q12 3 24 0-.5 4-2 5.200-10 1.800-20 0-1.500-1.200-2-5.200z" fill="#fff"/><path d="M95 114.500l3 1.500M129 114.500l-3 1.500" stroke="${O}" stroke-width="2.400"/>
<path d="M66 97C57 82 53 66 57 52L52 53Q56 32 74 23L71 20Q82 13 94 14 104 5 117 11 128 5 139 14 152 17 156 27L161 26Q170 40 167 54L171 55Q170 80 158 97 159 86 154 77L152 84Q149 74 142 69L142 76Q120 64 111 44 109 58 98 70L99 61Q91 74 78 78L80 70Q68 78 66 97z" fill="${HR}" stroke="${O}" stroke-width="3.400"/>
<g fill="${HL}"><path d="M103 25Q76 32 66 62 80 42 103 25zM105 33Q92 52 80 64 98 56 105 33zM118 23Q146 30 158 64 146 42 118 23zM116 33Q124 54 142 65 128 48 116 33z"/></g><g fill="#94786d"><path d="M92 20Q72 25 63 44 76 29 92 20zM128 17Q150 22 160 44 148 27 128 17z"/></g>
<path d="M111 43Q107 28 112 15M88 27Q70 40 63 70M134 26Q154 40 161 70" stroke="${O}" stroke-width="1.800"/>
</g></g>`;
})();
const teacher = (x, s) => `<g transform="translate(${x} 70) scale(${s * .25}) translate(-112 -274)">${teacherArt}</g>`;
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
  ["電腦教室", room("#2b6cff", `${[20, 44].map(x => `<path d="M${x} 36h20v14H${x}z" fill="#17130c"/><path d="M${x + 2} 38h16v10h-16z" fill="#7fe0ff"/><path d="M${x + 8} 50h4v5h-4z" fill="#17130c"/>`).join("")}<path d="M16 55h52v4H16zM20 59v11M64 59v11" stroke="#a86a35" stroke-width="3"/>${teacher(84, .82)}`)]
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
    dog:    {n:"寵物狗", d:"放出貴賓狗，擋住前後各五名的畫面", hit:"貴賓狗跑來擋路，等牠玩夠就會走"},
    ink:    {n:"粉筆灰", d:"前面五個人的畫面蒙上一層白霧", hit:"都是粉筆灰，瞇著眼睛打下去！"},
    caps:   {n:"班導點名", d:"前面十個人的下一個單字，要全部打大寫", hit:"班導點名：「大聲一點！」紫色的單字要全部打大寫"},
    water:  {n:"教官哨子", d:"教官吹哨，前五名立正不能動", hit:"教官吹哨！立正不要動"},
    rocket: {n:"校車", d:"自動衝刺 5 秒，手可以休息", hit:"搭上校車，手放鬆休息一下"},
    mush:   {n:"下午的麵包", d:"狂按一個鍵，無敵衝刺撞開同學", hit:"狂按，無敵衝刺！"}
  },
  ev: {
    fly: f => `${f} 吹響哨子，教官來了！`, rocket: f => `${f} 搭上校車往前衝！`, mush: f => `${f} 吃了麵包，無敵衝刺！`, bump: (f, t) => `${f} 一路撞開 ${t}`,
    banana: (f, t) => `${f} 灑了牛奶，${t} 滑倒了`, dog: (f, t) => `${f} 的貴賓狗跑去找 ${t} 玩`, ink: (f, t) => `${f} 的粉筆灰撒到 ${t}`, caps: (f, t) => `班導點名 ${t}，是 ${f} 害的`, water: (f, t) => `教官吹哨，${t} 立正站好`,
    miss: (f, n) => `${f} 的${n}落空了`
  },
  stops: stops.map(s => s[0]),
  env: route.map(r => r[1]), wall: route.map(r => r[2]),
  say: {fin:"準時抵達！歡迎來到電腦教室", win:n => `${n} 最準時，第一個抵達電腦教室！`}
};
// 貴賓狗：蓬鬆的毛用一圈小圓弧畫成。pup 是跑出來擋路的全身，dog 是道具圖示的頭
const puff = (x, y, rx, ry, n, f, a = 0) => { const p = Array.from({length:n}, (_, i) => { const t = a + i * 6.2832 / n; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; }), r = Math.PI * (rx + ry) / n * .56; return `<path d="M${p[0].map(v => v.toFixed(1))}${p.map((_, i) => `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${p[(i + 1) % n].map(v => v.toFixed(1))}`).join("")}z" fill="${f}"/>`; };
const FUR = "#c9824a", FD = "#a9652f", FL = "#e3a56c", curl = (x, y, s = 1) => `<path d="M${x - 4 * s} ${y}q${2 * s}-${5 * s} ${5 * s}-${2 * s}t-${2 * s} ${4 * s}" fill="none" stroke="${FD}" stroke-width="2"/>`;
const dogHead = `<g stroke="#17131a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
${puff(33, 66, 13, 23, 10, FD)}${puff(107, 66, 13, 23, 10, FD)}
${puff(70, 60, 32, 29, 14, FUR)}${puff(70, 29, 23, 17, 11, FL, .3)}
<path d="M52 44q8 9 18 5 10 4 18-5" fill="none" stroke="none"/>
<g stroke="${FD}" stroke-width="2">${puff(70, 77.5, 14.5, 10.5, 11, "#f0c394")}</g>
<g stroke="none"><ellipse cx="55" cy="60" rx="5.6" ry="6.8" fill="#241a1b"/><ellipse cx="85" cy="60" rx="5.6" ry="6.8" fill="#241a1b"/><circle cx="57" cy="57.400" r="2.300" fill="#fff"/><circle cx="87" cy="57.400" r="2.300" fill="#fff"/><circle cx="53.500" cy="63" r="1.200" fill="#fff"/><circle cx="83.500" cy="63" r="1.200" fill="#fff"/><g fill="#ee8674" opacity=".55"><ellipse cx="47" cy="71" rx="4.500" ry="2.800"/><ellipse cx="93" cy="71" rx="4.500" ry="2.800"/></g></g>
<path d="M66 81h8.500v7q0 5-4.200 5t-4.300-5z" fill="#f27a86" stroke-width="2.600"/><path d="M62 78q4 5 8 1 4 4 8-1" fill="none" stroke-width="2.600"/>
<path d="M63.500 69q6.500-4 13 0-1 6-6.500 6.500-5.500-.5-6.500-6.500z" fill="#241a1b" stroke="none"/><path d="M67 69.800q2-1 4-.3" stroke="#fff" stroke-width="1.600" opacity=".8"/>
${curl(62, 25)}${curl(80, 30)}${curl(72, 18, .8)}${curl(32, 62)}${curl(35, 78, .8)}${curl(108, 60)}${curl(106, 77, .8)}
<g fill="#2563eb" stroke-width="2.600"><path d="M92 26l-10-7q-3 7 0 14zM92 26l10-7q3 7 0 14z"/><circle cx="92" cy="26" r="3.400" fill="#ffcb05"/></g></g>`;
const PUP = `<g stroke="#17131a" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="round"><g class="wag">${`<path d="M103 134q14-6 17-20" fill="none" stroke-width="10"/><path d="M103 134q14-6 17-20" fill="none" stroke="${FUR}" stroke-width="4.500"/>`}${puff(121, 107, 11, 11, 9, FL)}</g>
${puff(46, 143, 14, 12, 9, FD)}${puff(94, 143, 14, 12, 9, FD)}${puff(70, 121, 27, 26, 13, FUR)}${puff(70, 111, 15, 14, 10, "#f0c394")}
<path d="M57 122v22M83 122v22" stroke-width="16"/><path d="M57 122v22M83 122v22" stroke="${FUR}" stroke-width="10"/>${puff(57, 146, 10, 8, 8, FL)}${puff(83, 146, 10, 8, 8, FL)}
<path d="M50 98q20 12 40 0" fill="none" stroke-width="9"/><path d="M50 98q20 12 40 0" fill="none" stroke="#e3342b" stroke-width="4.500"/><circle cx="70" cy="107" r="5" fill="#ffcb05" stroke-width="2.600"/>${curl(48, 126)}${curl(96, 124)}</g>${dogHead}`;
const sym = {
  dog: ["12 4 116 96", dogHead], pup: ["0 0 140 160", PUP],
  // 道具箱：藍色手提工具箱，上面一個黃色問號。文章裡的標記也用這張圖
  box: ["0 0 32 32", `<path d="M11.500 7V5.500q0-3.500 4.500-3.500t4.500 3.500V7" fill="none" stroke="#14264a" stroke-width="2.600"/><rect x="3.500" y="11" width="25" height="19" rx="3.500" fill="#2563eb" stroke="#14264a" stroke-width="2"/><rect x="1.500" y="6.500" width="29" height="8" rx="3" fill="#5a92ff" stroke="#14264a" stroke-width="2"/><path d="M5 9.300h22" stroke="#a9c7ff" stroke-width="1.600" stroke-linecap="round"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M11.600 15.200q.3-4.700 4.600-4.700t4.400 4q0 2.400-2.500 3.700-1.900 1-1.900 3" stroke="#14264a" stroke-width="7"/><path d="M11.600 15.200q.3-4.700 4.600-4.700t4.400 4q0 2.400-2.500 3.700-1.900 1-1.900 3" stroke="#ffd21f" stroke-width="3.600"/></g><circle cx="16.200" cy="26" r="3.500" fill="#14264a"/><circle cx="16.200" cy="26" r="2.100" fill="#ffd21f"/>`],
  banana: ["0 0 32 32", `<path d="M12 2h8v5l4 7v13q0 3-3 3H11q-3 0-3-3V14l4-7z" fill="#fff" stroke="#15130f" stroke-width="1.8"/><path d="M11.5 1.5h9V6h-9z" fill="#2b6cff"/><path d="M8.5 16h15v8h-15z" fill="#7cc6ff"/><circle cx="16" cy="20" r="2.5" fill="#fff"/>`],
  ink: ["0 0 32 32", `<g fill="#fff"><circle cx="8" cy="10" r="5"/><circle cx="16" cy="7" r="6"/><circle cx="25" cy="11" r="5"/><circle cx="12" cy="14" r="5"/><circle cx="21" cy="14" r="5"/></g><path d="M4 19h24v5H4z" fill="#a86a35" stroke="#15130f" stroke-width="1.5"/><path d="M4 24h24v5H4z" fill="#3a3a44" stroke="#15130f" stroke-width="1.5"/>`],
  tap: ["0 0 32 32", `<g fill="none" stroke="#ffcb05" stroke-width="2.4" stroke-linecap="round"><path d="M13 2v3.500M5 5.500l2.400 2.400M21 5.500l-2.400 2.400M2 13h3.500"/></g><path d="M10.500 12a2.600 2.600 0 0 1 5.200 0v6l7 1.500q3.300.8 2.800 4.200l-1 6.300H12.500l-6-8q-1-2.200 1-3 1.600-.4 3 1.200z" fill="#fff" stroke="#15130f" stroke-width="1.800" stroke-linejoin="round"/>`],
  caps: ["0 0 32 32", `<rect x="4" y="2" width="24" height="28" rx="3" fill="#7a2fd0" stroke="#fff" stroke-width="1.5"/><path d="M16 6l7 18h-4l-1.4-4h-3.2L13 24H9zM16 12.5L15 17h2z" fill="#fff"/>`],
  water: ["0 0 32 32", `<path d="M2 9h17l10-3v7l-7 2a9 9 0 1 1-17-1H2z" fill="#e3261b" stroke="#15130f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="18" r="4" fill="#15130f"/><path d="M10 6l-2-4M15 5V1M20 5l2-4" stroke="#fff" stroke-width="2"/>`],
  rocket: ["0 0 32 32", bus(1, 7, .33)],
  mush: ["0 0 32 32", `<path d="M3 17Q3 6 16 6t13 11q0 9-4 9H7q-4 0-4-9z" fill="#d98a3a" stroke="#15130f" stroke-width="1.8"/><path d="M8 13q3-4 8-4" stroke="#ffd9a0" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M12 15l3 3M18 13l3 3" stroke="#8a4d15" stroke-width="2"/>`],
  officer: ["0 0 60 70", officer(28, 1.05, true)], homeroom: ["0 0 60 70", homeroom(26, 1.05)], teacher: ["6 -10 240 290", teacherArt]
};
stops.forEach((s, i) => sym["stop" + i] = ["0 0 120 70", s[1]]);
THEME.art = sym;
document.querySelector("svg defs").insertAdjacentHTML("beforeend", Object.entries(sym).map(([k, [v, h]]) => `<symbol id="${k}" viewBox="${v}">${h}</symbol>`).join(""));
})();
