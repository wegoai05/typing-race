// 首頁封面：清晨趕上學的插畫。整張是向量圖，人物沿用遊戲裡的背影（scene.js 的 Scene.runner）
(() => {
const kid = (x, y, h, c, d) => {                       // x、y 是腳的位置，h 是身高
  const k = h / 96;
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14-2q14-7 28 0l22 62h-58z" fill="url(#cvS)"/><g class="cvR" style="animation-delay:-${d}s"><g transform="translate(-32 -95)">${[0, 1, 2, 3].map(f => `<g class="cvF" style="animation-delay:${(f - 4) * .13 - d}s">${Scene.runner(c, f)}</g>`).join("")}</g></g></g>`;
};
const windows = (x, y, cols, rows, lit) => Array.from({length:cols * rows}, (_, i) => { const a = i % cols, b = i / cols | 0; return `<rect x="${x + a * 27}" y="${y + b * 34}" width="17" height="21" rx="1.5" fill="${lit.includes(i) ? "#ffe9a8" : "#6f8fb5"}"/><path d="M${x + a * 27 + 8.5} ${y + b * 34}v21" stroke="#f4e3c9" stroke-width="1.6"/>`; }).join("");
const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0l1-44h6l1 44z" fill="#3b2a35"/><circle cx="0" cy="-72" r="34" fill="${c[0]}"/><circle cx="-24" cy="-52" r="24" fill="${c[0]}"/><circle cx="25" cy="-50" r="25" fill="${c[0]}"/><path d="M-20-92a34 34 0 0 1 52 8q-20-8-28 6-14-14-24-14z" fill="${c[1]}"/></g>`;
const cloud = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#fff"><rect x="-90" y="-9" width="180" height="18" rx="9"/><rect x="-46" y="-23" width="104" height="20" rx="10"/><rect x="-120" y="5" width="130" height="13" rx="6.5"/></g>`;
globalThis.coverArt = () => `<svg class="cvA" viewBox="0 0 1600 760" preserveAspectRatio="${innerWidth > 900 ? "xMaxYMax meet" : "xMaxYMax slice"}" aria-hidden="true"><defs>
<linearGradient id="cvK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3f77"/><stop offset=".42" stop-color="#5a7fb0"/><stop offset=".72" stop-color="#f4a77a"/><stop offset="1" stop-color="#ffd98f"/></linearGradient>
<radialGradient id="cvG"><stop offset="0" stop-color="#fff6cf"/><stop offset=".25" stop-color="#ffe39a" stop-opacity=".85"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient>
<linearGradient id="cvT" gradientUnits="userSpaceOnUse" x1="0" y1="436" x2="0" y2="800"><stop offset="0" stop-color="#ef9a63"/><stop offset=".35" stop-color="#cf5b3b"/><stop offset="1" stop-color="#8e2f2a"/></linearGradient>
<linearGradient id="cvL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5bf63"/><stop offset=".4" stop-color="#5d8f4e"/><stop offset="1" stop-color="#234c40"/></linearGradient>
<linearGradient id="cvB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e3c4"/><stop offset="1" stop-color="#dfae86"/></linearGradient>
<linearGradient id="cvS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1030" stop-opacity=".5"/><stop offset="1" stop-color="#2a1030" stop-opacity="0"/></linearGradient></defs>
<path d="M-3000-900h4900V440h-4900z" fill="#1c3f77"/><path d="M-3000 0h4900v440h-4900z" fill="url(#cvK)"/><circle cx="1130" cy="330" r="420" fill="url(#cvG)"/>
${cloud(1430, 92, 1, .5)}${cloud(860, 128, .8, .35)}${cloud(1330, 190, .55, .5)}${cloud(300, 250, 1.1, .16)}
<g id="cvH"><path d="M0 420V330l60-14 40 12V286h46v36l54 8v-62h40v66l60-10v-44h54v52l46 8v-34h38v-96l8-14 5-34 5 34 8 14v96h30v28l70-22v-30h50v40l64 8 60-34 90 30 80-16 620 0V420z" fill="#4d5f92" opacity=".42"/>
<path d="M0 440v-54q180-60 360-22t330 6 330 10 580-34v94z" fill="#46618a" opacity=".55"/></g><use href="#cvH" x="-1600"/>
<path d="M-3000 428h4900v900h-4900z" fill="#234c40"/><path d="M-3000 428h4900v340h-4900z" fill="url(#cvL)"/>
<g><path d="M820 268h230v168H820zM1210 268h230v168h-230z" fill="url(#cvB)"/><path d="M812 258h242v13H812zM1206 258h242v13h-242z" fill="#a4503a"/><path d="M820 420h620v16H820z" fill="#a4503a"/>${windows(838, 286, 7, 4, [2, 9, 10, 17, 26])}${windows(1232, 286, 7, 4, [1, 4, 12, 15, 23])}
<path d="M1050 190h160v246h-160z" fill="#fbead0"/><path d="M1040 178h180v15h-180z" fill="#a4503a"/><path d="M1056 178l74-52 74 52z" fill="#8a3d30"/><path d="M1130 128V84" stroke="#5a3a3a" stroke-width="4"/><path d="M1132 86q18-9 34 0t30-1v22q-14 8-30 1t-34 0z" fill="#ffcb05"/>
<circle cx="1130" cy="240" r="38" fill="#fff" stroke="#17233f" stroke-width="6"/>${Array.from({length:12}, (_, i) => `<path d="M1130 209v${i % 3 ? 4 : 8}" stroke="#17233f" stroke-width="${i % 3 ? 2 : 3.4}" transform="rotate(${i * 30} 1130 240)"/>`).join("")}<g stroke-linecap="round"><path d="M1130 240v-17" stroke="#17233f" stroke-width="5" transform="rotate(239.5 1130 240)"/><path d="M1130 240v-26" stroke="#17233f" stroke-width="3.6" transform="rotate(354 1130 240)"/><path class="cvC" d="M1130 246v-34" stroke="#e3261b" stroke-width="2"/></g><circle cx="1130" cy="240" r="3.5" fill="#e3261b"/>
<rect x="1070" y="296" width="120" height="27" rx="4" fill="#2b5fd9"/><text x="1130" y="316" text-anchor="middle" font-size="19" font-weight="900" fill="#fff" letter-spacing="3">電腦教室</text>
<path d="M1088 436v-72q0-32 42-32t42 32v72z" fill="#17233f"/><path d="M1094 436v-70q0-28 36-28t36 28v70z" fill="#fff3c2"/><path d="M1130 338v98" stroke="#d9b36a" stroke-width="3"/></g>
${tree(790, 446, .9, ["#4e7d4a", "#8fae5a"])}${tree(1470, 448, 1.05, ["#4e7d4a", "#8fae5a"])}${tree(1548, 470, 1.4, ["#3c6b45", "#7fa252"])}${tree(690, 462, 1.15, ["#3f6f48", "#7fa252"])}
<path d="M1088 436h84l1161 804H-24z" fill="url(#cvT)"/><path d="M1088 436L-24 1240H30L1091 436zM1172 436l1161 804h-54L1169 436z" fill="#fff" opacity=".9"/><path d="M1115 436L740 1240h25L1117 436zM1144 436l402 804h-25L1142 436z" fill="#fff" opacity=".55"/>
<path d="M1094 437h72l70 60H1010z" fill="#fff3c2" opacity=".35"/>
${kid(1128, 500, 72, 4, .1)}${kid(1232, 560, 124, 3, .33)}${kid(1352, 652, 204, 1, .2)}
<g class="cvM" stroke="#fff" stroke-linecap="round" opacity=".5"><path d="M905 560l-60 44M880 640l-90 66M1450 610l70 50M1500 700l64 46" stroke-width="4"/></g>
${kid(1050, 738, 286, 0, 0)}</svg>`;
})();
