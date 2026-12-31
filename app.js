(() => {
const {CFG, FLAG, cleanText, stats, size, Racer, Engine} = Core, app = document.getElementById("app"), {items:ITEMS, stops:STOPS} = THEME;
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const ico = (n, c = "") => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0"); };
const KIND = {1:"banana", 2:"ink", 3:"caps", 4:"rocket", 5:"mush", 6:"dog"}, HITS = ["banana", "ink", "caps", "water", "dog"];      // HITS：會影響別人的道具
// 角色的側面圖。c 含代表色和造型，見 skins.js
const av = (c, cls = "", at = "") => `<svg class="${cls} c${c | 0}" ${at}><use href="${Skins.href(c)}"/></svg>`;
const mem = (k, v) => { try { return v === undefined ? localStorage.getItem("tr." + k) : v === null ? localStorage.removeItem("tr." + k) : localStorage.setItem("tr." + k, v); } catch { return null; } };
const tab = (k, v) => { try { return v === undefined ? sessionStorage.getItem("tr." + k) : v === null ? sessionStorage.removeItem("tr." + k) : sessionStorage.setItem("tr." + k, v); } catch { return null; } };
let tt; const toast = s => { const t = $("#toast"); t.textContent = s; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 4000); };
const online = () => FIREBASE_CONFIG ? Net.cloud(FIREBASE_CONFIG) : Promise.resolve(Net.local());

// 分頁被蓋住時，瀏覽器會放慢計時器；用 Worker 計時，老師切換視窗時比賽才不會停
function ticker(f, ms) {
  try { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = f; w.onerror = () => { w.terminate(); setInterval(f, ms); }; return () => w.terminate(); }
  catch { const i = setInterval(f, ms); return () => clearInterval(i); }
}
let cleanup = []; const leave = () => { cleanup.forEach(f => f()); cleanup = []; };

const texts = zh => zh ? TEXTS_ZH : TEXTS, speed = zh => zh ? "字／分" : "WPM";
const langs = zh => `<div class="langs" role="group" aria-label="練習哪一種打字"><button type="button" data-l="" aria-pressed="${!zh}">英打</button><button type="button" data-l="1" aria-pressed="${!!zh}">中打</button></div>`;
const lens = v => `<div class="lens" role="group" aria-label="文章長度"><span>文章長度</span>${Object.entries(Zh.LEN).map(([k, n]) => `<button type="button" data-n="${k}" aria-pressed="${+k === +v}">${n}</button>`).join("")}</div>`;
const about = (t, zh, n) => { if (!zh) return `<b>${t.no} ${esc(t.n)}</b>　${esc(t.t)}，${t.x.length} 字元<br>練習按鍵：${esc(t.k)}<br><i>${esc(t.x.slice(0, 78))}...</i>`; const p = Zh.pick(t, n); return `<b>${t.no} ${esc(t.n)}</b>　${esc(t.k)}，${p.text.length} 字<br><i>${esc(p.text.slice(0, 40))}...</i>`; };
const stages = zh => [1, 2, 3, 4].map(l => `<div class="cup"><b>${LEVELS[l]}<small>${"★".repeat(l)}</small></b>${texts(zh).map((t, i) => t.lv === l ? `<button type="button" role="radio" data-t="${i}"><span class="num">${t.no}</span>${esc(t.n)}</button>` : "").join("")}</div>`).join("");

/* ---------- 練習選單元 ---------- */
const isZh = () => mem("lang") === "zh", zlen = () => +(mem("zlen") || 2);
const unit = (zh = isZh()) => texts(zh).find(t => t.no === mem(zh ? "unitz" : "unit"));      // 沒選就是隨機，從故事盃和挑戰盃抽一篇。中打和英打分開記
function units(start) {
  const b = document.createElement("div"); b.className = "dress units"; let zh = isZh(), len = zlen(), v;
  const draw = () => {
    v = texts(zh).indexOf(unit(zh)); v = v < 0 ? "" : String(v);
    b.innerHTML = `<div><h2>選練習單元</h2>${langs(zh)}<div class="cups" role="radiogroup" aria-label="選練習單元">${stages(zh)}<button type="button" role="radio" data-t="">隨機：從故事盃、挑戰盃抽一篇</button></div>${zh ? lens(len) : ""}<p class="peek"></p><div class="end"><button class="txt" type="button">取消</button><button class="go">開始練習</button></div></div>`;
    const show = () => { b.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-checked", x.dataset.t === v)); b.querySelectorAll("[data-n]").forEach(x => x.setAttribute("aria-pressed", +x.dataset.n === len)); $(".peek", b).innerHTML = v === "" ? "<b>隨機</b>　每次從故事盃和挑戰盃的八篇裡抽一篇" : about(texts(zh)[v], zh, len); };
    b.querySelectorAll("[data-t]").forEach(x => x.onclick = () => { v = x.dataset.t; show(); }); b.querySelectorAll("[data-n]").forEach(x => x.onclick = () => { len = +x.dataset.n; show(); }); show();
    b.querySelectorAll("[data-l]").forEach(x => x.onclick = () => { zh = !!x.dataset.l; draw(); });
    $(".txt", b).onclick = () => b.remove();
    $(".go", b).onclick = () => { mem("lang", zh ? "zh" : "en"); mem("zlen", len); mem(zh ? "unitz" : "unit", v === "" ? null : texts(zh)[v].no); b.remove(); start(); };
  };
  draw(); app.append(b);
}

/* ---------- 玩法介紹：操作方式和每個道具。首頁、等待畫面、老師開房間都能打開 ---------- */
const HOW = {rocket:["幫自己", () => "自動往前衝 5 秒，手可以休息。快到站時，從黃色的字接著打。"], mush:["幫自己", zh => zh ? "4 秒內狂按 Enter，衝過去還會撞倒同學。手機狂點畫面。" : "4 秒內狂按畫面上指定的鍵，衝過去還會撞倒同學。手機狂點按鍵就可以。", "對付身邊的人"],
  banana:["對付後面", () => "牛奶灑滿地，後面五個人滑倒，停下來一下。"], dog:["對付前後", () => "貴賓狗跑去前後各五名那裡，坐在正在打的字上，3 秒後離開。"], ink:["對付前面", () => "前面五個人的畫面蒙上白霧，字還是看得到。"], water:["對付前五名", () => "教官吹哨，前五名立正，暫時不能動。"], caps:["對付前面", () => "前面十個人要打大寫單字。第一名就點後面十個。"]};
function guide(zh) {
  const b = document.createElement("div"), back = document.activeElement; b.className = "dress guide"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "玩法介紹");
  const step = (t, art, d, pc, ph) => `<article><div class="pic">${art}</div><h3>${t}</h3><p>${d}</p><dl><dt>電腦</dt><dd>${pc}</dd><dt>手機</dt><dd>${ph}</dd></dl></article>`;
  const word = (s, n, box) => `<div class="demo">${[...s].map((c, i) => `<s class="${i < n ? "d" : i === n ? "n" : i === box ? "b" : ""}">${c}</s>`).join("")}</div>`;
  const draw = () => {
    b.innerHTML = `<div><header><h2>玩法介紹</h2>${langs(zh)}<button class="go" type="button">知道了</button></header>
    <section class="steps">${step("起跑加速", `<div class="cd num"><i>3</i><i>2</i><i>1</i><i>跑！</i></div>`, "看到「跑！」的那一秒馬上按，開場就能衝出去。每場只能試一次，太早按就沒有了。", zh ? "用滑鼠點一下畫面" : "按 <kbd>Enter</kbd>", zh ? "點一下畫面" : "點一下上面的跑道")}
    ${zh ? step("打字往前跑", word("我在操場跑步", 2), "照著黃色的字打。字選對就往前跑，不用等送出。選錯了就重選，或刪掉重打。", "切到注音，按 <kbd>↓</kbd> 選字", "點畫面叫出鍵盤，切到中文") : step("打字往前跑", word("run to school", 4), "照著黃色的字打，打對就往前跑。大寫字母打小寫也算對。", "切到英文輸入法", "用畫面上的按鍵")}
    ${step("拿道具、用道具", zh ? word("我在操場跑步", 2, 4) : word("run to school", 4, 9), `打到頭上有<svg class="bx" aria-label="問號道具箱"><use href="#box"/></svg>的字，就會拿到一個道具。最多存兩個，先拿到的先用，用掉後下一個會補上來。${zh ? "習慣用鍵盤的話，按 Enter 也可以。" : ""}`, zh ? "用滑鼠點一下畫面" : "按 <kbd>Enter</kbd> 使用", zh ? "點一下畫面" : "點畫面上的道具")}</section>
    <h3>${zh ? "中打" : "英打"}的道具</h3><section class="items">${["rocket", "mush", "dog", "banana", "ink", "water", "caps"].filter(k => Core.kinds(zh).includes(k)).map(k => `<article>${ico(k)}<div><h4>${ITEMS[k].n}<small class="${HOW[k][0] === "幫自己" ? "me" : ""}">${HOW[k][0]}</small>${HOW[k][2] ? `<small>${HOW[k][2]}</small>` : ""}</h4><p>${HOW[k][1](zh)}</p></div></article>`).join("")}</section>
    <ul><li>名次越後面，越容易拿到厲害的道具。</li><li>被打到後有 ${CFG.levels[CFG.lv].shield / 1000} 秒保護（寵物狗和點名 ${CFG.dogGap / 1000} 秒）。</li><li>用道具和被道具影響的時間，不算進打字速度。</li></ul></div>`;
    b.querySelectorAll("[data-l]").forEach(x => x.onclick = () => { zh = !!x.dataset.l; draw(); });
    $(".go", b).onclick = close; $(".go", b).focus({preventScroll:true});
  };
  const close = () => { b.remove(); back?.isConnected && back.focus({preventScroll:true}); };
  b.onclick = e => { if (e.target === b) close(); }; b.onkeydown = e => { if (e.key === "Escape") close(); };
  app.append(b); draw();
}
const shut = () => app.querySelectorAll(".dress").forEach(e => e.remove());      // 比賽開始時，把還開著的介紹和造型櫃收起來
function dress(done) {      // 造型櫃
  const b = document.createElement("div"); b.className = "dress"; b.innerHTML = `<div><h2>選造型</h2><div class="mycar">${both(myLook())}</div><div class="wdr"></div><button class="go" type="button">好了</button></div>`; app.append(b);
  wardrobe($(".wdr", b), () => $(".mycar", b).innerHTML = both(myLook())); $(".go", b).onclick = () => { b.remove(); done(); };
}

document.documentElement.style.setProperty("--box", `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${$("#box").innerHTML}</svg>`)}")`);      // 文章裡的道具箱圖

/* ---------- 首頁 ---------- */
function home() {
  leave(); tab("role", null);
  app.innerHTML = `<div class="home"><header>${coverArt()}<p class="clk"><span class="num">8:09</span>再一分鐘就上課</p><h1>打字<br>別遲到<em>！</em></h1><p>從校門口一路跑到電腦教室，打得越快，越準時到。</p><div class="play1">${langs(isZh())}<button id="solo">開始練習</button><button id="unit"><small>練習單元，點這裡換</small>${unit() ? unit().no + " " + esc(unit().n) : "隨機"}</button><button id="how"><small>第一次玩？</small>玩法介紹</button></div></header>
  <div class="doors"><form id="join"><h2>加入比賽</h2><div class="two"><label>房號<input id="jc" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4 位數" required pattern="[0-9]{4}"></label><label>座號<input id="js" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="07" required pattern="[0-9]{1,2}" title="請填數字"></label><label>姓名<input id="jn" maxlength="9" autocomplete="off" placeholder="小明" required></label><button class="go">出發</button></div></form>
  <div class="alt"><div><h2>老師開房間</h2><p>投影給全班看，學生輸入房號加入</p></div><button id="host">開新房間</button></div>
  <div class="alt look"><div><h2>選造型</h2><p>換角色和代表色</p></div><span class="now">${av(myLook())}</span><button id="skin">打開造型櫃</button></div>
  ${FIREBASE_CONFIG ? "" : `<p class="note">這是試玩版，不能跨電腦連線。按「開始練習」可以看到學生和投影兩種畫面。</p>`}</div></div>`;
  $("#jc").value = /^#\d{4}$/.test(location.hash) ? location.hash.slice(1) : ""; const old = /^(\d{1,2})\s+(.+)$/.exec(mem("name") || ""); $("#js").value = old ? old[1] : ""; $("#jn").value = old ? old[2] : mem("name") || "";
  for (const i of [$("#jc"), $("#js")]) i.oninput = i.onchange = e => { if (e.isComposing) return; const v = i.value.normalize("NFKC"); if (v !== i.value) i.value = v; };      // 輸入法打出的全形數字也收
  $("#join").onsubmit = async e => { e.preventDefault(); const b = $("#join button"), w = $("#jn").value.trim(), n = $("#js").value.trim() + " " + w; if (!w) return; b.disabled = true; mem("name", n);
    try { await join(await online(), $("#jc").value, n); } catch (x) { fail(x); b.disabled = false; } };
  $("#host").onclick = async e => { e.target.disabled = true; try { await hostRoom(await online()); } catch (x) { fail(x); e.target.disabled = false; } };
  $("#solo").onclick = solo; $("#unit").onclick = () => units(solo); app.querySelectorAll(".play1 [data-l]").forEach(b => b.onclick = () => { mem("lang", b.dataset.l ? "zh" : "en"); app.querySelectorAll(".play1 [data-l]").forEach(x => x.setAttribute("aria-pressed", x === b)); const u = unit(); $("#unit").lastChild.textContent = u ? u.no + " " + u.n : "隨機"; });
  $("#skin").onclick = () => dress(() => $(".look .now").innerHTML = av(myLook())); $("#how").onclick = () => guide(isZh());
}
const fail = x => { console.error(x); toast(x.user || (/quota|too-many/i.test(x.code || "") ? "短時間內新加入的電腦太多，請稍後再試" : "連不上伺服器，請檢查網路後再試一次")); };
const oops = s => Object.assign(new Error(s), {user:s});

/* ---------- 老師 ---------- */
async function hostRoom(net, code) {
  let old = false;
  if (code) old = (await net.get(`rooms/${code}/host`)) === net.me;
  if (!old) {
    const prev = mem("room"); if (prev && (await net.get(`rooms/${prev}/host`)) === net.me) await net.set("rooms/" + prev, null);
    for (let i = 0; ; i++) {
      code = String(1000 + Math.random() * 9000 | 0);
      const at = await net.get(`rooms/${code}/at`);
      if (!at || at < net.now() - 432e5) break;
      if (i > 20) throw oops("目前房間都滿了，請稍後再試");
    }
  }
  const E = new Engine(net, code);
  if (old) await E.open();
  else {
    const st = {phase:"lobby", round:0, text:"", title:""};
    if (net.kind === "cloud") await net.set("rooms/" + code, {host:net.me, at:net.now(), state:st});
    else { await net.set("rooms/" + code, null); await net.set(`rooms/${code}/host`, net.me); await net.set(`rooms/${code}/at`, net.now()); await net.set(`rooms/${code}/state`, st); }
    await E.open(st);
  }
  leave(); mem("room", code); tab("role", "host:" + code);
  cleanup.push(() => E.close(), ticker(() => E.tick(), 250));
  app.innerHTML = `<div id="A" hidden></div><div id="B"></div>`;
  const A = $("#A"), B = $("#B"), mine = `rooms/${code}/players/${net.me}`;
  // 房主自己也下場：和學生走同一套流程，畫在 A；投影和設定畫在 B。換畫面只是藏起其中一個，比賽照常主持
  const H = {on:false, stop:null,
    view(play) { A.hidden = !play; B.hidden = play; dispatchEvent(new Event("resize")); if (play) $("#ty", A)?.focus({preventScroll:true}); },
    swap() { H.view(A.hidden); },
    join(name, old) {
      H.stop?.(); H.on = true; tab("play", name); mem("hname", name); const rec = on => ({n:name, c:myLook(), on}), n = cleanup.length;
      net.set(mine, rec(true)).catch(fail);
      cleanup.push(net.live(up => { if (up && H.on) { net.drop(mine, rec(false)); net.set(mine, rec(true)); } }));
      playView(net, "rooms/" + code, name, myLook(), A, {old, quit() {}, exit() {}, swap:H.swap, host:true, end:() => E.finish()});
      const own = cleanup.splice(n); H.stop = () => { H.stop = null; own.forEach(f => f()); net.undrop(mine); A.innerHTML = ""; };
    },
    leave() { H.stop?.(); H.on = false; tab("play", null); E.kick(net.me); }};
  cleanup.push(() => H.stop?.());
  const was = old && tab("play"); if (was) H.join(was, await net.get(`rooms/${code}/progress/${net.me}`)); else tab("play", null);
  hostView(E, B, null, H);
}
const opt = {}; try { Object.assign(opt, JSON.parse(mem("opt") || "{}")); } catch {}

function hostView(E, root, soloBtn, H) {
  let phase = "", raf;
  const draw = () => { if (E.st.phase !== phase) { phase = E.st.phase; clearInterval(raf); shut(); ({lobby:setup, race:() => { raf = stage(E, root, soloBtn, H); }, done:() => results(root, E.results || [], {E, me:H?.on ? E.net.me : "", soloBtn, zh:E.st.zh})})[phase](); H?.view(phase === "race" && H.on); } else if (phase === "lobby") chips(); };
  const setup = () => {
    root.innerHTML = `<div class="setup"><form><h2>這場比賽</h2>${langs(opt.zh)}
    <input type="hidden" id="tx"><div id="cups"></div><p class="peek"></p>
    <label id="ownl" hidden>自己的文章<textarea id="own" rows="5" placeholder="貼上英文，50 到 1500 字元"></textarea></label>
    <div class="row"><label>時間上限<select id="lim">${[1, 2, 3, 4, 5].map(m => `<option value="${m * 60}">${m} 分鐘</option>`).join("")}</select></label><label>電腦同學<input id="bn" type="number" min="0" max="55" value="${E.bots.length}"></label></div>
    <label class="chk"><input type="checkbox" id="it">開啟道具</label>
    <label class="chk"><input type="checkbox" id="kb"><span id="kbt"></span></label>
    <button class="go">開始比賽</button><button type="button" class="txt" id="bye">關閉房間</button></form>
    <section><h2>房號</h2><div class="num code">${E.code}</div><p class="url">${location.protocol === "file:" || !FIREBASE_CONFIG ? "試玩版：在同一台電腦再開一個分頁，輸入房號加入" : esc(location.host + location.pathname.replace(/index\.html$/, ""))}</p>
    <div class="join2"><label class="chk"><input type="checkbox" id="me">我也要下場比賽</label><div id="mer" hidden><label>我的名字<input id="men" maxlength="12" autocomplete="off"></label><button type="button" id="mes">選造型</button></div><button type="button" id="how">玩法介紹</button></div><h2 id="cnt"></h2><div class="chips"></div></section></div>`;
    let zh = !!opt.zh, len = +(opt.zlen || 2); $("#lim", root).value = opt.max || "180"; $("#it", root).checked = opt.it ?? true; $("#kb", root).checked = opt.kb ?? true;
    const pickT = v => {
      const t = texts(zh)[v]; if (!t) v = "own"; $("#tx", root).value = v; $("#ownl", root).hidden = v !== "own";
      root.querySelectorAll("[data-t]").forEach(b => b.setAttribute("aria-checked", b.dataset.t === String(v))); root.querySelectorAll("[data-n]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.n === len));
      $(".peek", root).innerHTML = t ? about(t, zh, len) : zh ? "<b>自訂賽道</b>　貼上 10 到 400 個中文字，標點只留下，。！？" : "<b>自訂賽道</b>　貼上 50 到 1500 個英文字元，240 個左右大約 1 分鐘";
    };
    const cups = () => {
      root.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-pressed", !!b.dataset.l === zh));
      $("#cups", root).innerHTML = `<div class="cups" role="radiogroup" aria-label="選擇賽道">${stages(zh)}<button type="button" role="radio" data-t="own">自訂賽道：貼上自己的文章</button></div>${zh ? lens(len) : ""}`;
      $("#own", root).value = (zh ? opt.ownz : opt.own) || ""; $("#own", root).placeholder = zh ? "貼上中文，10 到 400 字" : "貼上英文，50 到 1500 字元"; $("#kbt", root).textContent = zh ? "顯示注音鍵盤和提示" : "顯示鍵盤和手指提示";
      root.querySelectorAll("[data-t]").forEach(b => b.onclick = () => pickT(b.dataset.t)); root.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { len = +b.dataset.n; pickT($("#tx", root).value); });
      pickT((zh ? opt.tz : opt.tx) ?? "0");
      if (!!E.st.zh !== zh) E.setState({zh});      // 讓等待中的學生先切換輸入法
    };
    root.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { opt[zh ? "ownz" : "own"] = $("#own", root).value; opt[zh ? "tz" : "tx"] = $("#tx", root).value; zh = !!b.dataset.l; cups(); }); cups();
    $("#how", root).onclick = () => guide(zh);
    const mn = $("#men", root); mn.value = mem("hname") || "老師"; const enter = () => { mn.value = mn.value.trim() || "老師"; H.join(mn.value); };
    $("#me", root).onchange = e => { e.target.checked ? enter() : H.leave(); chips(); };
    mn.onchange = () => { if (H.on) enter(); }; $("#mes", root).onclick = () => dress(() => { if (H.on) enter(); });
    $("#bn", root).onchange = e => { E.setBots(+e.target.value, STARS); e.target.value = E.bots.length; };
    $("#bye", root).onclick = async () => { E.close(); await E.net.set("rooms/" + E.code, null); mem("room", null); home(); };
    $("form", root).onsubmit = e => {
      e.preventDefault(); const v = $("#tx", root).value;
      Object.assign(opt, {zh, zlen:len, [zh ? "tz" : "tx"]:v, max:$("#lim", root).value, it:$("#it", root).checked, kb:$("#kb", root).checked, [zh ? "ownz" : "own"]:$("#own", root).value}); mem("opt", JSON.stringify(opt));
      const t = v === "own" ? {t:"自訂賽道", x:zh ? "" : cleanText(opt.own)} : texts(zh)[v], z = zh && (v === "own" ? {text:Zh.clean(opt.ownz)} : Zh.pick(t, len)), x = zh ? z.text : t.x;
      if (zh ? x.length < 10 || x.length > 400 : x.length < 50 || x.length > 1500) return toast(zh ? `文章要 10 到 400 個中文字，現在是 ${x.length} 個` : `文章要 50 到 1500 個英文字元，現在是 ${x.length} 個`);
      if (+$("#bn", root).value !== E.bots.length) E.setBots(+$("#bn", root).value, STARS);
      if (!E.all().length) return toast("還沒有人加入，也可以先加幾位電腦同學試跑");
      $("button.go", root).disabled = true;
      E.start({text:x, zh, gap:z?.gap, zy:z?.zy, title:t.no ? `${t.no} ${t.n}` : t.t, limit:+opt.max, items:opt.it, lv:CFG.lv, kb:opt.kb}).catch(fail);
    };
    chips();
  };
  const chips = () => {
    if (H) { $("#me", root).checked = H.on; $("#mer", root).hidden = !H.on; }
    const L = E.all(); $("#cnt", root).textContent = L.length ? `已加入 ${L.length} 位（點名字可以移除）` : "等學生加入";
    const c = $(".chips", root); c.innerHTML = L.map(a => `<button type="button" class="${a.on ? "" : "off"}" data-i="${esc(a.id)}">${av(a.c, "")}${esc(a.n)}</button>`).join("");
    c.onclick = e => { const b = e.target.closest("button"); if (!b) return; const id = b.dataset.i; if (id.startsWith("bot")) { E.bots = E.bots.filter(x => x.id !== id); E.bots.forEach((x, i) => x.id = "bot" + i); $("#bn", root).value = E.bots.length; E.roster(); chips(); } else if (id === E.net.me) { H.leave(); chips(); } else E.kick(id); };
  };
  E.onchange = draw; draw(); cleanup.push(() => clearInterval(raf));
}

const laneHTML = a => `<div class="lane"><span class="r"></span><span class="nm">${esc(a.n)}</span><div class="run"><div class="mv">${av(a.c, "car")}<span></span></div></div></div>`;
function setLane(el, rank, frac, fl) {
  $(".r", el).textContent = rank; el.classList.toggle("top", rank <= 3);
  const mv = $(".mv", el); mv.style.transform = `translateX(${(100 * frac).toFixed(2)}%)`; mv.classList.toggle("stun", fl === 1);
  const s = mv.lastElementChild; if (s.dataset.f != fl) { s.dataset.f = fl; s.innerHTML = fl > 1 ? ico(KIND[fl], "fx") : ""; }
}
function evText(e, zh) {
  const f = esc(e.f), t = e.t.map(esc).join("、"), V = THEME.ev;
  return ico(e.k === "fly" ? "water" : e.k === "bump" ? "mush" : e.k) + (t || !ITEMS[e.k] || e.k === "rocket" || e.k === "mush" ? V[e.k](f, t) : V.miss(f, ITEMS[e.k].n));
}
// 音效開關。投影和自己練習預設開；學生的電腦預設關，免得整間教室同時響
const sndKey = (b, key, dflt, after) => { const show = () => { b.textContent = "音樂音效：" + (Sound.on ? "開" : "關"); b.setAttribute("aria-pressed", Sound.on); }; Sound.set((mem(key) ?? dflt) === "1"); show(); b.onclick = () => { mem(key, Sound.set(!Sound.on) ? "1" : "0"); show(); after?.(); }; };
const at = f => Math.min(STOPS.length - 1, Math.floor(f * (STOPS.length - 1) + 1e-6));
// 座號：名字裡的第一個數字，照數字大小排；沒寫座號的排最後
const seat = n => { const m = /^\s*(\d+)/.exec(String(n).normalize("NFKC")); return m ? +m[1] : Infinity; };
const bySeat = L => L.map((a, i) => [a, seat(a.n), i]).sort((x, y) => x[1] === y[1] ? x[2] - y[2] : x[1] - y[1]).map(x => x[0]);
function stage(E, root, soloBtn, H) {
  const quiet = soloBtn || H?.on;      // 自己也在跑的時候，聲音由打字畫面負責
  root.innerHTML = `<div class="stage"><div class="bar"><div class="num clock"></div><div class="lead"></div>${soloBtn ? `<button id="sw2">回到打字畫面</button>` : `${quiet ? `<button id="sw2">回到打字畫面</button>` : `<button id="snd2"></button>`}<button id="end">結束比賽</button>`}</div><div class="track"></div><div class="kerb"></div><div class="tick"></div></div><div class="pop" hidden>${ico("officer")}<b>嗶！</b></div><div class="big num" hidden></div>`;
  if (quiet) $("#sw2", root).onclick = soloBtn || H.swap; if (!soloBtn) $("#end", root).onclick = () => E.finish(); if (!quiet) { sndKey($("#snd2", root), "sndHost", "1"); }
  const tr = $(".track", root), lanes = new Map(); let sig = "", seen = 0, cd = 9, home3 = 0;
  // 每一欄最上面是地點，直線往下貫穿所有跑道，位置和角色的跑步距離對齊
  const head = `<div class="lane hd"><span>名次</span><span>名字</span><div class="run">${STOPS.map((t, i) => { const x = i / (STOPS.length - 1); return `<i class="${i % 2 ? "odd" : ""}" style="left:calc((100% - var(--cw)) * ${x} + var(--cw) / 2);width:${i < STOPS.length - 1 ? `calc((100% - var(--cw)) / ${STOPS.length - 1})` : "0px"}"></i><b style="left:calc((100% - var(--cw)) * ${x} + var(--cw) / 2);width:calc((100% - var(--cw)) / ${STOPS.length - 1} * .74)">${ico("stop" + i)}<span>${esc(t)}</span></b>`; }).join("")}</div></div>`;
  const fit = () => {
    tr.querySelectorAll(".hd").forEach(e => e.remove());
    const n = lanes.size, cols = n > 14 && innerWidth > 800 ? 2 : 1, rows = Math.ceil(n / cols) || 1, top = Math.max(62, Math.min(104, innerHeight * .095)), h = Math.min(90, (tr.clientHeight - 8 - top) / rows), L = [...tr.children];
    for (let c = 0; c < cols; c++) L[c * rows]?.insertAdjacentHTML("beforebegin", head);
    tr.style.cssText = `grid-template-rows:${top}px repeat(${rows},${h}px);grid-template-columns:repeat(${cols},minmax(0,1fr));align-content:start;--f:${Math.max(11, Math.min(30, h * .62))}px;--cw:${Math.max(24, Math.min(110, h * 1.12))}px;--all:${rows * h}px;--top:${top}px`;
  };
  const f = () => {
    const now = E.net.now(), R = E.ranked(), len = size(E.st), A = bySeat(E.all()), s = A.map(a => a.id + a.n + a.c).join();
    if (s !== sig) { sig = s; lanes.clear(); tr.innerHTML = A.map(laneHTML).join(""); A.forEach((a, i) => lanes.set(a.id, tr.children[i])); fit(); }
    R.forEach((a, i) => { const el = lanes.get(a.id); setLane(el, i + 1, a.p / len, E.flag(a.id, now)); el.classList.toggle("off", !a.on); });
    $(".lead", root).innerHTML = R.slice(0, 3).map((a, i) => `<span><b>${i + 1}</b>${esc(a.n)}</span>`).join("");
    const w = E.ev.find(e => e.k === "water" && now - e.at < 1800); $(".pop", root).hidden = !w;
    $(".clock", root).textContent = mmss(E.st.endAt - Math.max(now, E.st.startAt));
    const b = $(".big", root), c = Math.ceil((E.st.startAt - now) / 1000); b.hidden = c < 0 || now > E.st.startAt + 900; b.textContent = c > 3 ? "預備" : c > 0 ? c : "跑！"; b.classList.toggle("txt", c > 3 || c <= 0); b.classList.toggle("go", c <= 0);
    if (!quiet) {
      if (c !== cd) { if (c > 0 && c <= 3) Sound.play("tick"); else if (c === 0 && cd === 1) Sound.play("bell"); cd = c; }
      const in3 = R.filter(a => a.t).length; if (in3 > home3 && home3 < 3) Sound.play("fin"); home3 = in3;
      Sound.music(c <= 0 && now < E.st.endAt, R.length > 0 && R[0].p > len * .8);
    }
    const e = E.ev[E.ev.length - 1]; if (e && e.i !== seen) { seen = e.i; $(".tick", root).innerHTML = evText(e, E.st.zh); if (!quiet) Sound.play(e.k === "fly" ? "use_water" : e.k === "rocket" || e.k === "mush" ? "use_" + e.k : e.t.length ? "hit_" + e.k : "whoosh", .7); } else if (!e) $(".tick", root).textContent = E.st.title;
  };
  f(); addEventListener("resize", fit); cleanup.push(() => removeEventListener("resize", fit)); if (!quiet) cleanup.push(() => Sound.music(false)); return setInterval(f, 250);
}

/* ---------- 造型 ---------- */
function myLook() {      // 目前選的代表色和造型
  let c = mem("color"); if (c === null || c === undefined || !(+c >= 0 && +c < 10)) { c = Math.random() * 10 | 0; mem("color", c); }
  const k = +(mem("skin") || 0); return Skins.join(+c | 0, Skins.list[k] ? k : 0);
}
// 造型櫃：選造型和代表色
function wardrobe(el, change) {
  const [c, k] = Skins.part(myLook());
  el.innerHTML = `<div class="skins">${Skins.list.map((s, i) => `<button type="button" data-k="${i}" aria-pressed="${i === k}">${av(Skins.join(c, i))}<span>${s ? s.n : "同學"}</span></button>`).join("")}</div>
  <div class="cols">${Array.from({length:10}, (_, i) => `<button type="button" class="c${i}" data-c="${i}" aria-label="代表色 ${i + 1}" aria-pressed="${i === c}"></button>`).join("")}</div>`;
  const pick = (key, v) => { mem(key, v); wardrobe(el, change); change(); };
  el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => pick("skin", b.dataset.k));
  el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => pick("color", b.dataset.c));
}

// 正面看到的側面，加上比賽中自己看到的背影
const both = c => `${av(c)}<svg viewBox="${Skins.BOX}">${Scene.runner(c, "stand", 1)}</svg>`;

/* ---------- 成績 ---------- */
const AGAIN = `<button class="go" id="re">再練一次</button><button id="un">換單元</button><button id="hm">回首頁</button>`;      // 自己練習結束後可以按的
const onAgain = (root, again) => { $("#re", root).onclick = again; $("#un", root).onclick = () => units(again); $("#hm", root).onclick = home; };
function results(root, L, {E, me, soloBtn, again, zh, exit}) {
  Sound.music(false); if (!me || again || E && !soloBtn) Sound.play("win", 3);
  const top = L.find(a => a.t), P = [L[1], L[0], L[2]].map(a => a ? `<div>${av(a.c)}<br>${esc(a.n)}<p><span class="num">${a.rank}</span>${a.wpm} ${speed(zh)}，正確率 ${a.acc}%</p></div>` : "<div></div>").join("");
  const mine = me && L.find(a => a.id === me);
  root.innerHTML = `<div class="res"><div class="bar"><h2>${mine ? `你是第 ${mine.rank} 名，每分鐘 ${mine.wpm} 個字，正確率 ${mine.acc}%` : "比賽結果"}</h2>${E && !soloBtn ? `<button class="go" id="re">再來一場</button><button id="cp">複製成績</button>` : again ? AGAIN : `<b>等老師開始下一場</b>${exit ? `<button id="quit">退出房間</button>` : ""}`}</div><div class="kerb"></div><div class="pod">${P}<aside>${ico("teacher")}<b>${esc(top ? THEME.say.win(top.n) : "上課鐘響了，下次早點到電腦教室！")}</b></aside></div>
  <div class="sort" role="group" aria-label="排序"><button type="button" data-s="1">依座號</button><button type="button" data-s="">依名次</button></div><div class="list"></div></div>`;
  const seats = L.some(a => seat(a.n) < Infinity) && !again; let order = L;
  const list = on => {
    order = on ? bySeat(L) : L; root.querySelectorAll("[data-s]").forEach(b => b.setAttribute("aria-pressed", !!b.dataset.s === on));
    const n = order.length, cols = innerWidth > 900 ? Math.min(4, Math.floor(innerWidth / 400), Math.ceil(n / 14)) : 1, rows = Math.ceil(n / cols), row = a => `<div class="${a.id === me ? "me" : ""}${a.rank <= 3 ? " top3" : ""}"><b class="num">${a.rank}</b><span>${esc(a.n)}</span><span>${a.t ? mmss(a.t) : "跑到 " + a.pct + "%"}</span><span>${a.wpm}</span><span>${a.acc}%</span></div>`, el = $(".list", root);      // 每一欄都有標題，全班盡量在一個畫面看完
    el.style.cssText = `--c:${cols};--r:${rows + 1};--so:${seats ? 44 : 0}px`;
    el.innerHTML = Array.from({length:cols}, (_, c) => `<section><div class="hd"><span>名次</span><span>名字</span><span>時間</span><span>${speed(zh)}</span><span>正確</span></div>${order.slice(c * rows, (c + 1) * rows).map(row).join("")}</section>`).join("");
  };
  $(".sort", root).hidden = !seats; root.querySelectorAll("[data-s]").forEach(b => b.onclick = () => list(!!b.dataset.s)); list(seats);
  if (E && !soloBtn) {
    $("#re", root).onclick = () => E.lobby();
    $("#cp", root).onclick = () => { const s = `名次\t名字\t完成時間\t${speed(zh)}\t正確率\t完成度\n` + order.map(a => [a.rank, a.n, a.t ? mmss(a.t) : "", a.wpm, a.acc + "%", a.pct + "%"].join("\t")).join("\n");
      navigator.clipboard.writeText(s).then(() => toast("已複製，可以直接貼到 Excel 或 Google 試算表"), () => toast("瀏覽器不允許複製，請直接選取表格")); };
  } else if (again) onAgain(root, again); else if (exit) $("#quit", root).onclick = exit;
}

/* ---------- 學生 ---------- */
async function join(net, code, name) {
  const base = "rooms/" + code; let gone = false;
  if (!(await net.get(base + "/host"))) throw oops("找不到這個房號，請再看一次投影幕");
  const color = myLook();
  const mePath = `${base}/players/${net.me}`, rec = on => ({n:name, c:myLook(), on});
  const old = await net.get(`${base}/progress/${net.me}`);
  await net.set(mePath, rec(true)); leave(); tab("role", `join:${code}`);
  cleanup.push(net.live(async up => { if (up && !gone) { net.drop(mePath, rec(false)); net.set(mePath, rec(true)); } }));
  const quit = why => { if (gone) return; gone = true; net.undrop(mePath); home(); if (why) toast(why); };
  cleanup.push(() => { gone = true; net.undrop(mePath); });
  playView(net, base, name, color, app, {old, quit, exit:() => { net.set(mePath, null); quit("你已經退出房間。輸入房號可以再進來"); }});
  let first = true; cleanup.push(net.sub(mePath, v => { if (v) first = false; else if (!first) quit("你已經離開房間，可以用新的名字再加入"); }));
}

const FING = {}; [["1qaz", "左手小指"], ["2wsx", "左手無名指"], ["3edc", "左手中指"], ["45rtfgvb", "左手食指"], ["67yuhjnm", "右手食指"], ["8ik,", "右手中指"], ["9ol.", "右手無名指"], ["0p;/-['=]", "右手小指"], [" ", "大拇指"]].forEach(([k, f]) => [...k].forEach(c => FING[c] = f));
const SH = {"!":"1", "@":"2", "#":"3", "$":"4", "%":"5", "^":"6", "&":"7", "*":"8", "(":"9", ")":"0", "_":"-", "+":"=", ":":";", '"':"'", "<":",", ">":".", "?":"/"};
const ROWS = ["1234567890-", "qwertyuiop", "asdfghjkl;'", "zxcvbnm,./"];
// 手機和平板：用遊戲自己的螢幕按鍵，不叫出系統鍵盤（系統鍵盤會自動改字，也會遮住畫面）
const TOUCH = matchMedia("(pointer:coarse)").matches;
const touchKeys = text => {
  const extra = [...new Set(text.replace(/[A-Za-z0-9 ]/g, ""))].sort().slice(0, 12), k = (c, w = "") => `<i data-k="${esc(c)}" class="${w}">${esc(c)}</i>`, dig = [...new Set(text.replace(/\D/g, ""))].sort(), all = dig.length + extra.length <= 10;      // 數字和標點不多就併成一排，只放文章用得到的
  if (all && dig.length) extra.unshift(...dig); const few = extra.length <= 4;
  return `<div class="kb tk">${dig.length && !all ? `<div>${[..."1234567890"].map(c => k(c)).join("")}</div>` : ""}${few ? "" : `<div>${extra.map(c => k(c)).join("")}</div>`}<div>${[..."qwertyuiop"].map(c => k(c)).join("")}</div><div>${[..."asdfghjkl"].map(c => k(c)).join("")}</div><div><i class="wd" data-k="L">大寫</i>${[..."zxcvbnm"].map(c => k(c)).join("")}</div><div><i class="sp" data-k=" ">空白</i>${few ? extra.map(c => k(c)).join("") : ""}</div></div>`;
};

function playView(net, base, name, color, root, o) {
  let st = null, R = null, board = {l:[], ev:[]}, ro = [], sent = "", sentAt = 0, useN = 0, fxSeen, loop, old = o.old, warn = "", warnTo = 0, shown = {}, scene, anim, pick = 0, hitBy = "", lastEv = 0, flashTo = 0, prey = {k:"", n:0, to:0};
  let comp = null, pend = null, ended = {to:0, next:0}, zy = [], sp = 0, spAt = 0;      // 中打：正在選字的內容、滑倒時先收著的字、上一次送出、每個字的注音、畫面上的位置
  const IT = k => st?.zh && k === "mush" ? {...ITEMS.mush, d:TOUCH ? "狂點畫面，無敵衝刺撞開同學" : "狂按 Enter，無敵衝刺撞開同學"} : ITEMS[k], unit5 = () => st.zh ? Zh.U : 1, sys = () => TOUCH && st.zh;      // sys：手機打中文要用系統鍵盤
  const me = net.me, say = s => { warn = s; warnTo = net.now() + 1800; };
  const push = force => { if (!R || (!force && net.now() - sentAt < 700)) return; const s = JSON.stringify(R.packet()); if (s === sent) return; sent = s; sentAt = net.now(); net.set(`${base}/progress/${me}`, R.packet()).catch?.(() => { sent = ""; }); };
  const rank = () => { const i = ro.findIndex(a => a[0] === me), k = board.l.findIndex(x => x[0] === i); return k < 0 ? 1 : k + 1; };

  const wear = () => { color = myLook(); net.set(`${base}/players/${me}`, {n:name, c:color, on:true}); net.drop(`${base}/players/${me}`, {n:name, c:color, on:false}); };      // 換造型，讓全班都看到
  function lobby() {
    root.innerHTML = `<div class="wait"><section><h2>${esc(name)}，準備好了</h2><div class="mycar">${both(color)}</div><div class="wdr"></div><div class="try"></div><div class="acts"><button id="how">玩法介紹</button><button id="out">退出房間</button></div></section><section class="mates"><h3 id="many"></h3><p class="new" role="status"></p><div></div></section></div>`; seen = null;
    wardrobe($(".wdr", root), () => { wear(); $(".mycar", root).innerHTML = both(color); });
    $("#out", root).onclick = o.exit; $("#how", root).onclick = () => guide(st.zh); many(); ready();
  }
  function ready() {      // 等待畫面：告訴學生要用哪一種輸入法。中打可以先試打
    const t = $(".try", root); if (!t || t.dataset.z === String(!!st.zh)) return; t.dataset.z = !!st.zh;
    t.innerHTML = st.zh ? `<p><b>這場是中打</b>，請把輸入法切到注音，等老師開始。</p><input id="tz" autocomplete="off" placeholder="先在這裡試打：早安"><p id="tzr"></p>` : `<p>${TOUCH ? "等老師開始。" : "把輸入法切到英文，手指放在 F 和 J 上，等老師開始。"}</p>`;
    if (st.zh) $("#tz", root).oninput = e => { const v = e.target.value; $("#tzr", root).textContent = /[\u4e00-\u9fff]/.test(v) ? "輸入法沒問題！" : /[a-z0-9]/i.test(v) ? "現在是英文，請切換到中文輸入法" : ""; };
  }
  let seen = null;      // 等待畫面右邊的名單：照座號排，剛進來的人會亮一下
  const many = () => {
    const p = $("#many", root); if (!p) return; p.textContent = `已經進房間的同學：${ro.length} 位`;
    const L = bySeat(ro.map(a => ({id:a[0], n:a[1], c:a[2], off:a[3] === 0}))), fresh = seen && ro.length ? L.filter(a => !seen.has(a.id) && a.id !== me) : [], gone = seen ? [...seen].filter(([id]) => !ro.some(a => a[0] === id)).map(x => x[1]) : [];
    $(".mates div", root).innerHTML = L.map(a => { const m = seat(a.n) < Infinity && /^\s*(\S+)\s+(.+)$/.exec(a.n); return `<span class="${a.id === me ? "me" : ""}${a.off ? " off" : ""}${fresh.includes(a) ? " in" : ""}">${av(a.c, "")}<b class="num">${m ? esc(m[1]) : ""}</b><em>${esc(m ? m[2] : a.n)}</em>${a.off ? "<small>斷線</small>" : a.id === me ? "<small>你</small>" : ""}</span>`; }).join("");
    if (fresh.length || gone.length) $(".mates .new", root).textContent = fresh.length ? `${fresh.slice(0, 2).map(a => a.n).join("、")}${fresh.length > 2 ? ` 等 ${fresh.length} 位` : ""} 進來了` : `${gone[0]} 離開了`;
    if (ro.length) seen = new Map(L.map(a => [a.id, a.n]));
  };

  function race() {
    W8 = null; held = false; hist = new Map();
    R = st.zh ? new Zh.Han(st, old) : new Racer(st, old); comp = pend = null; zy = st.zy ? st.zy.split(" ") : []; sp = R.pos; spAt = 0; R.foe = {}; R.prey = {}; old = null; sent = ""; shown = {};
    if (board.r !== st.round) board = {l:[], ev:[]};
    root.innerHTML = `<div class="play${TOUCH ? " touch" : ""}${st.zh ? " zh" : ""}${sys() ? " sys" : ""}"><div class="bar"><div>第<span class="num rk"></span><span id="of"></span></div><div class="spd"><span class="num" id="kmh">0</span>km/h<i><u id="gauge"></u></i></div><div><span class="num" id="wpm"></span>${speed(st.zh)}</div><div>正確率<span class="num" id="acc"></span></div><div>剩下<span class="num" id="ck"></span></div><button id="snd"></button>${o.again ? `<button id="out">回首頁</button>` : ""}${o.swap ? `<button id="sw">看投影畫面</button>` : ""}${o.end ? `<button id="end2">結束比賽</button>` : ""}${o.exit && !o.host ? `<button id="quit">退出房間</button>` : ""}</div>
    <div class="route"><div>${STOPS.map((s, i) => `<b style="left:${100 * i / (STOPS.length - 1)}%">${ico("stop" + i)}<span>${esc(s)}</span></b>`).join("")}<p></p></div></div>
    <div class="view"><canvas aria-hidden="true"></canvas><div class="tower"></div><div class="combo num" hidden></div><div class="held"></div><div class="flash" role="status" hidden></div><div class="prey" role="status" hidden></div><div class="guard" hidden>${ico("officer")}<b>嗶！</b></div></div>
    <div class="desk"><div class="paper"><div class="words" aria-label="${esc(st.text)}"></div><div class="cover" hidden></div></div>${st.zh ? `<div class="ime"><input id="ty" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="打字區" placeholder="用注音打在這裡，選對字就會往前跑"></div>` : ""}<div class="pup" hidden><p></p><svg aria-hidden="true"><use href="#pup"/></svg></div></div>
    <div class="under"><p class="msg" role="status"></p>${st.zh ? st.kb && !TOUCH && zy.length ? zhKeys() : "" : TOUCH ? touchKeys(st.text) : st.kb ? `<div class="kb" aria-hidden="true">${ROWS.map((r, i) => `<div>${i === 3 ? `<i class="wd" data-k="L">Shift</i>` : ""}${[...r].map(c => `<i data-k="${esc(c)}" class="${"fj".includes(c) ? "hm" : ""}">${esc(c)}</i>`).join("")}${i === 3 ? `<i class="wd" data-k="R">Shift</i>` : ""}</div>`).join("")}<div><i class="sp" data-k=" ">空白</i></div></div>` : ""}</div>
    <div class="count num" hidden></div><div class="after" hidden></div><div class="watch" hidden></div><div class="chalk" hidden>${ico("ink")}<div></div><b>${ITEMS.ink.hit}</b></div>
    ${st.zh ? "" : `<input id="ty" ${TOUCH ? `inputmode="none"` : ""} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="打字區">`}</div>`;
    if (!st.zh) { let h = "", i = 0; for (const w of st.text.split(/(?<= )/)) { h += "<w>"; for (const c of w) h += `<s class="${st.items && Core.boxAt(i + 1, R.len) ? "b" : ""}" data-i="${i++}">${esc(c)}</s>`; h += "</w>"; } $(".words", root).innerHTML = h; }
    const twice = (b, ask, now, f) => { const old = b.textContent; let sure; b.onclick = () => {      // 打字時容易誤點，所以要按兩次；跑完了就按一次
      if (now() || b.classList.contains("sure")) { clearTimeout(sure); return f(); }
      b.classList.add("sure"); b.textContent = ask; sure = setTimeout(() => { b.classList.remove("sure"); b.textContent = old; }, 3000); ty.focus({preventScroll:true}); }; };
    if (o.end) twice($("#end2", root), "再按一次結束", () => false, o.end);
    if (o.exit && !o.host) twice($("#quit", root), "再按一次退出", () => R.t, o.exit);
    if (o.swap) $("#sw", root).onclick = o.swap; if (o.again) $("#out", root).onclick = home;
    const ty = $("#ty", root), P = $(".play", root);
    ty.onpaste = ty.ondrop = e => e.preventDefault();
    if (st.zh) typeZh(ty, P); else {
    ty.onkeydown = e => {
      if (e.key === "Tab") return e.preventDefault();
      if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) net.now() < st.startAt + CFG.dashWin && !R.item ? launch() : useItem(); return; }
      if (e.repeat) return e.preventDefault();
      if (e.isComposing || e.keyCode === 229) say("偵測到中文輸入法，請切換成英文輸入");
    };
    ty.oninput = e => { if (e.isComposing || /Composition|Paste|Drop/.test(e.inputType || "")) return; const v = ty.value; ty.value = ""; [...v].slice(0, 2).forEach(type); };
    ty.addEventListener("compositionend", () => { ty.value = ""; say("偵測到中文輸入法，請切換成英文輸入"); });
    }
    if (!sys()) P.onpointerdown = e => { if (!e.target.closest("button")) { e.preventDefault(); ty.focus({preventScroll:true}); if (st.zh && !e.button) tap(e); } };
    $(".held", root).onclick = () => { if (R.item && !st.zh) useItem(); };
    if (TOUCH && !st.zh) {
      let up = false; const sh = $(".tk .wd", root), shift = v => { up = v; sh.classList.toggle("lock", v); };
      $(".tk", root).onpointerdown = e => {
        const i = e.target.closest("i"); if (!i) return; e.preventDefault(); i.classList.add("hit"); setTimeout(() => i.classList.remove("hit"), 110);
        if (R.mash) return type(R.mash.key);      // 狂按的時候，按哪個鍵都算
        if (i === sh) return shift(!up);
        const cap = R.capped(); type(up ? i.dataset.k.toUpperCase() : i.dataset.k); if (up && cap && !R.capped()) shift(false);
      };
      $(".view", root).addEventListener("pointerdown", () => { if (net.now() < st.startAt + CFG.dashWin) launch(); }); $(".paper", root).addEventListener("pointerdown", () => { if (net.now() < st.startAt + CFG.dashWin) launch(); });
    }
    if (!sys()) ty.focus({preventScroll:true}); clearInterval(loop); loop = setInterval(frame, 100); scene = new Scene($("canvas", root), st.zh ? {...st, unit:Zh.U, text:Array.from({length:R.len}, (_, i) => i % 5 === 3 ? " " : "x").join("")} : st, color); hitBy = ""; pick = 0; lastEv = 0; flashTo = 0; prey = {k:"", n:0, to:0}; mini(); frame(); cancelAnimationFrame(anim); anim = requestAnimationFrame(paint);
    sndKey($("#snd", root), o.again ? "sndSolo" : o.host ? "sndHost" : "sndMe", o.again || o.host ? "1" : "0", () => ty.focus({preventScroll:true}));
  }
  /* ---- 中打 ---- */
  const locked = now => now < st.startAt || now >= st.endAt || !!R.t || !!R.mash || !!R.auto && now < R.auto.at + R.auto.ms - CFG.handover;
  const tailOf = s => (/[\u3100-\u312f\u31a0-\u31bfˉˊˇˋ˙]+$/.exec(s) || [""])[0];
  function typeZh(ty, P) {
    ty.onkeydown = e => {
      if (e.key === "Tab") return e.preventDefault();
      if (R.mash) { e.preventDefault(); if (/Enter$/.test(e.code) && !e.repeat) { tapAt = net.now(); type(R.mash.key); } return; }      // 麵包：狂按 Enter，點畫面也算。字母鍵會被輸入法拿去變成注音，所以不用
      if (comp || e.isComposing || e.keyCode === 229) { if (!e.repeat && !locked(net.now())) { scene.key(true); Sound.play("step"); } return; }      // 選字中：Enter、空白、數字都交給輸入法
      if (e.key === "Enter") { e.preventDefault(); const now = net.now(); const gap = now - tapAt; tapAt = now; if (e.repeat || performance.now() < ended.to || gap < 400 && now < R.grace.to + 2500) return; now < st.startAt + CFG.dashWin && !R.item ? launch() : useItem(); return; }
      if (/^[a-z0-9]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) say("現在是英文，請切換到中文輸入法");
    };
    ty.addEventListener("compositionstart", () => { const now = performance.now(); comp = {str:"", dead:locked(net.now()), base:now < ended.to ? ended.next : pend ? pend.base + pend.str.length : R.cur()}; });
    ty.addEventListener("compositionupdate", e => { if (!comp) return; comp.str = e.data || ""; if (!comp.dead) { R.typed = net.now(); feed(comp.str, false, comp.base); } frame(); });
    ty.addEventListener("compositionend", e => {
      const c = comp, s = [...(e.data || "")].filter(x => !Zh.bopo(x)).join(""); comp = null; setTimeout(() => { if (!comp) ty.value = ""; });
      if (c && !c.dead && s) { ended = {to:performance.now() + 60, next:c.base + s.length, s}; commit(s, c.base); } else ended = {to:performance.now() + 60, next:R.cur()};
      frame();
    });
    ty.oninput = e => {      // 不經過選字、直接送出的字，例如標點
      if (e.isComposing || comp || /omposition|Paste|Drop|delete/.test(e.inputType || "")) return;
      const v = e.data ?? ty.value; ty.value = ""; if (!v || locked(net.now()) || (v === ended.s && performance.now() < ended.to)) return;
      if ([...v].some(c => /[\u4e00-\u9fff]/.test(c) || Zh.isP(Zh.norm(c)))) commit(v, pend ? pend.base + pend.str.length : R.cur());
    };
    if (sys()) {      // 手機：點畫面叫出系統鍵盤，畫面高度跟著鍵盤縮放
      const vv = window.visualViewport, fit = () => { if (!P.isConnected) return vv?.removeEventListener("resize", fit); if (vv) P.style.height = vv.height + "px"; scrollTo(0, 0); }; vv?.addEventListener("resize", fit);
      P.onpointerdown = e => { if (R.mash && !e.target.closest("button")) { e.preventDefault(); tap(e); } };
      P.onclick = e => { if (e.target.closest("button") || R.mash || R.t) return; tap(e); if (document.activeElement !== ty) ty.focus({preventScroll:true}); };
      ty.onfocus = ty.onblur = () => frame();
    }
  }
  // 中打的道具都用點的：麵包狂按 Enter 或狂點畫面、「跑！」的時候點一下加速、手上有道具就點一下使用。點輸入框，或手機鍵盤收起來時點文章，只是回去打字
  let tapAt = 0;
  function tap(e) {
    const now = net.now(), gap = now - tapAt; tapAt = now; if (R.mash) return type(R.mash.key);
    if (now > st.startAt - CFG.dashPre && now < st.startAt + CFG.dashWin && !R.item) return launch();
    if (R.item && !e.target.closest(".ime") && !(TOUCH && document.activeElement !== $("#ty", root) && !e.target.closest(".view")) && !(gap < 400 && now < R.grace.to + 2500)) useItem();      // 麵包結束後手還沒停下來，先不要用掉下一個道具
  }
  function commit(str, base) { if (net.now() < R.freeze) pend = pend ? {base:pend.base, str:pend.str + str} : {base, str}; else feed(str, true, base); }
  function feed(str, final, base) {
    const now = net.now(), k = R.streak, r = R.feed(str, final, base, now, rank(), board.l.length, now > (board.w || 0)); if (!r || r === "frozen") return;
    if (r === "err") { say(`「${[...str][Math.max(0, R.q - base)] || str}」不對，這裡要打「${R.want()}」`); Sound.play("err"); scene.key(false); const el = $(`[data-j="${R.q}"]`, root); if (el) { el.classList.add("x"); setTimeout(() => el.classList.remove("x"), 400); } return; }
    scene.key(true); Sound.play(r === "fin" ? "fin" : "step"); if (k < 10 && R.streak >= 10) Sound.play("board");
    if (r === "item") { pick = now; scene.add("burst"); Sound.play("item"); }
    if (r === "fin") { comp = null; push(true); }
  }
  // 每一格都檢查：鎖住或打開輸入框、補上滑倒時收著的字
  function stepZh(now) {
    const ty = $("#ty", root), lock = locked(now);
    if (!TOUCH && ty.readOnly !== lock) { ty.readOnly = lock; if (!lock) { ty.value = ""; if (document.activeElement === ty) { ty.blur(); ty.focus({preventScroll:true}); } } }
    if (pend && now >= R.freeze && !lock) { const p = pend; pend = null; feed(p.str, true, p.base); }
    if (comp && !comp.dead && comp.str && !lock && now >= R.freeze) feed(comp.str, false, comp.base);
  }
  // 下一個字要按什麼：{key 注音或標點, z 整個字的注音, bad 選錯的字}
  function hintZh(at) {
    const s = R.seq[at]; if (!s) return {}; const p = Zh.PKEY[s.c]; if (p) return {key:p, p:s.c};
    const rest = comp && !comp.dead ? comp.str.slice(Math.max(0, at - comp.base)) : "", c0 = rest[0], z = zy[s.i] || "", t = tailOf(rest);
    if (c0 && !Zh.bopo(c0) && Zh.norm(c0) !== Zh.norm(s.c)) return {bad:c0, z};
    if (!z || z === "-") return {}; const full = /[ˊˇˋ˙]$/.test(z) ? z : z + " "; return {z, key:full.startsWith(t) ? full[t.length] || "" : ""};
  }
  const zhKeys = () => `<div class="kb zy" aria-hidden="true">${Zh.ROWS.map((r, i) => `<div>${i === 3 ? `<i class="wd" data-k="L">Shift</i>` : ""}${r.map(c => `<i data-k="${c[1]}" data-p="${c[0]}" class="${"ㄑㄨ".includes(c[1]) ? "hm" : "ˊˇˋ˙".includes(c[1]) ? "tn" : ""}">${c[1]}<small>${c[0]}</small></i>`).join("")}${i === 3 ? `<i class="wd" data-k="R">Shift</i>` : ""}</div>`).join("")}<div><i class="sp" data-k=" ">空白（一聲）</i></div></div>`;
  function wordsZh(at) {      // 文章：打好的字變淡
    const W = $(".words", root), G = new Set(st.gap || []);
    put("seq", R.seq.length, () => { W.innerHTML = R.seq.map((s, j) => `<s data-j="${j}" class="${st.items && Core.boxAt((s.i + 1) * Zh.U, R.len) ? "b" : ""}${G.has(s.i) && R.seq.findIndex(q => q.i === s.i) === j ? " g" : ""}">${s.c}</s>`).join(""); });
    put("pos", at + "/" + R.seq.length + "/" + R.seq.filter(s => s.ok).length, () => {
      [...W.children].forEach((el, j) => { el.classList.toggle("d", j < at); el.classList.toggle("n", j === at); el.classList.toggle("ok", j > at && !!R.seq[j].ok); });
      const cur = $(".n", W); if (cur) { const y = cur.offsetTop - 14, line = parseFloat(getComputedStyle(W).lineHeight); W.scrollTop = Math.max(0, Math.round(y / line - (W.clientHeight > line * 2.6 ? 1 : 0)) * line); } trim(W);
    });
  }
  function type(c) {
    if (c > "~") return say("這是全形字，請切換成半形英文輸入");
    const now = net.now(), r = R.key(c, now, rank(), board.l.length, now > (board.w || 0));
    if (r === "err" || r === "skid") { const el = $(`[data-i="${R.pos}"]`, root); el.classList.add("x"); setTimeout(() => el.classList.remove("x"), 180);
      if (r === "err") say(R.capped() && c.toUpperCase() === R.want() ? "班導點名，這個字要打大寫" : `要打的是 ${R.want() === " " ? "空白鍵" : R.want()}`); }
    Sound.play({ok:"step", item:"step", err:"err", skid:"skid", mash:"bite", fin:"fin"}[r], r === "mash" ? .06 : 0); if (r === "ok" && R.streak === 30) Sound.play("board");
    if (r) scene.key(r !== "err" && r !== "skid" && r !== "frozen");
    if (r === "item") { pick = now; scene.add("burst"); Sound.play("item"); }
    if (r === "fin") { push(true); }
    frame();
  }
  function launch() {
    const k = R.launch(net.now()); if (!k) return;
    if (k === "dash") { flash("起跑加速成功！", 900); Sound.play("dash"); } else { flash(`太早${st.zh ? "點" : "按"}了，下次看到「跑！」再${st.zh ? "點" : "按"}`, 1600); Sound.play("err"); }
    frame();
  }
  function useItem() {
    if (st.zh && net.now() < R.grace.to) return;      // 麵包剛結束，手還在狂點，別把下一個道具也點掉
    const k = R.use(net.now()); if (!k) return;
    if (st.zh && !TOUCH && comp && (k === "mush" || k === "rocket")) { const y = $("#ty", root); y.blur(); y.focus({preventScroll:true}); }      // 收掉選到一半的字，衝完再重新打
    if (HITS.includes(k)) { scene.add("throw", {i:k}); flash(ico(k) + `你用了${IT(k).n}！`, 1500); }
    Sound.play("use_" + k);
    // 資料庫規則只認得原本六種道具；寵物狗借用 ink 傳送，n 帶 .5 表示是狗，這樣規則不用重新發布
    net.set(`${base}/use/${me}`, {k:k === "dog" ? "ink" : k, r:st.round, n:++useN + Date.now() % 1e9 + (k === "dog" ? .5 : 0), at:net.now()}); frame();
  }
  const flash = (h, ms) => { const f = $(".flash", root); if (!f) return; f.innerHTML = h; f.hidden = false; f.style.animation = "none"; f.offsetWidth; f.style.animation = ""; flashTo = net.now() + ms; };
  function mini() {                                 // 收到新名次時更新：賽道上的對手、名次塔、全班位置
    if (!R || !scene || !$(".tower", root)) return;
    const L = board.l, n = L.length, k = rank() - 1, who = i => ro[L[i][0]] || ["", "", 0];
    scene.rivals(L.map((x, i) => ({id:who(i)[0], name:who(i)[1], color:who(i)[2], pos:x[1], flag:x[2], rank:i + 1})).filter(x => x.id && x.id !== me));
    $("#of", root).textContent = n ? `名，全班 ${n} 人` : "名";
    $(".route p", root).innerHTML = L.map((x, i) => who(i)[0] === me ? "" : `<i class="c${who(i)[2] | 0}" style="left:${100 * x[1] / R.len}%"></i>`).join("") + `<i class="mine c${color | 0}" style="left:${100 * R.pos / R.len}%"><b>我</b></i>`;
    const cnt = STOPS.map(() => 0), here = at(R.pos / R.len); L.forEach(x => cnt[at(x[1] / R.len)]++);      // 每一站旁邊標出有幾位同學在這一段
    root.querySelectorAll(".route b[style]").forEach((b, i) => { b.className = i === here ? "here" : i < here ? "past" : ""; b.lastChild.textContent = STOPS[i] + (cnt[i] ? ` ${cnt[i]}人` : ""); });
    if (!$(".after", root).hidden) after(); if (W8) seen8();
    if (!n) { $(".tower", root).innerHTML = ""; return; }
    const near = ($(".view", root).clientHeight < 200 ? [k - 1, k, k + 1] : [k - 2, k - 1, k, k + 1, k + 2]).filter(i => i >= 0 && i < n);
    $(".tower", root).innerHTML = `<div class="who"><p>${k ? `前面 ${k} 人` : "你是第一名！"}</p>${near.map(i => `<div class="${i === k ? "me" : ""}"><b class="num">${i + 1}</b><span>${esc(who(i)[1])}</span><em>${i === k ? "" : L[i][3] ? "到了" : (d => i < k && d <= 0 ? "快超過了" : i > k && d > 0 ? "追上來了" : d > 0 ? `前 ${d} 字` : d < 0 ? `後 ${-d} 字` : "並排")(Math.round((L[i][1] - R.pos) / unit5()))}</em></div>`).join("")}<p>${n - 1 - k ? `後面 ${n - 1 - k} 人` : "後面沒有人了，衝啊！"}</p></div>`;
    for (const e of board.ev || []) if (e.i > lastEv) { const first = !lastEv; lastEv = e.i; if (first && net.now() - e.at > 3000) continue;
      if (e.o === me && HITS.includes(e.k)) e.t.length ? got(e.k, e.t) : flash(ico(e.k) + `${IT(e.k).n}落空了，沒有打中人`, 2000);
      else if (e.o === me && e.k === "bump") got(e.k, e.t);
      else if (e.k === "fly" && k < 5 && !R.t && st.lv < 2) flash(ico("officer") + "小心！教官往前五名走過來了", 1400);
    }
  }
  // 用道具打中別人：在跑道上方列出打中了誰，一下就消失。只放老師的電腦確認真的有打中的人
  function got(k, names) {
    const now = net.now(), el = $(".prey", root), max = innerWidth < 700 ? 3 : 5; if (!el || R.t) return hits(names);
    hits(names); if (prey.k !== k || now > prey.to) { prey = {k, n:0, to:0}; el.innerHTML = `${ico(k === "bump" ? "mush" : k)}<b></b><p></p>`; }
    names.forEach((n, i) => { if (prey.n++ < max) $("p", el).insertAdjacentHTML("beforeend", `<span style="animation-delay:${i * .09}s">${av(ro.find(a => a[1] === n)?.[2] || 0)}${esc(n)}</span>`); });
    $("b", el).textContent = k === "bump" ? `撞倒 ${prey.n} 人！` : `${IT(k).n}打中 ${prey.n} 人！`; $("em", el)?.remove(); if (prey.n > max) el.insertAdjacentHTML("beforeend", `<em>還有 ${prey.n - max} 人</em>`);
    prey.to = now + 2600; el.hidden = false; $(".flash", root).hidden = true; flashTo = 0; Sound.play("got");
  }
  // 自己先跑完：改看成績和全班即時賽況，比完會自動換成總成績
  const hits = L => L.forEach(n => { R.prey[n] = (R.prey[n] || 0) + 1; R.got = (R.got || 0) + 1; }), most = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
  function after() {
    const s = stats(R, R.t), L = board.l, left = L.filter(x => !x[3]).length, b = $(".after", root); b.hidden = false;
    if (!b.firstChild) { b.onpointerdown = e => { if (e.target.closest("[data-w]")) { held = true; addEventListener("pointerup", () => setTimeout(() => { held = false; }), {once:true}); addEventListener("pointercancel", () => { held = false; }, {once:true}); } };      // 手指還按著時先不重畫名單，才不會點不到
      b.onclick = e => { const x = e.target.closest("[data-w]"); if (x) watch(x.dataset.w || next(rank() - 1, 1)); };
      b.innerHTML = `<section><div class="sum"></div>${o.again ? `<nav>${AGAIN}</nav>` : ""}</section><section></section>`; if (o.again) onAgain(b, o.again); }      // 按鈕只放一次，名次更新時才不會按到一半消失
    b.firstChild.firstChild.innerHTML = `${ico("teacher")}<h2>第 <span class="num">${rank()}</span> 名</h2><p>準時抵達電腦教室！</p><dl>${[["時間", mmss(R.t)], ["每分鐘", s.wpm + " 字"], ["正確率", s.acc + "%"], ["最長連對", R.best + " 字"]].map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join("")}</dl>${[["最常打中你", most(R.foe)], ["你最常打中", most(R.prey)]].filter(x => x[1]).map(([k, v]) => `<p class="feud">${k}：<b>${esc(v[0])}</b>，${v[1]} 次</p>`).join("")}${R.got ? `<p class="feud">你的道具一共打中同學 <b>${R.got} 次</b></p>` : ""}`;
    if (held) return; b.lastChild.innerHTML = `<h3>${left ? `還有 ${left} 位同學在路上，點名字看他的畫面<button data-w="">看同學比賽</button>` : "全班都到了"}</h3><div class="live" style="--r:${Math.ceil(L.length / (L.length > 14 ? 2 : 1))}">${L.map((x, i) => { const p = ro[x[0]] || ["", "", 0]; return `<div class="${p[0] === me ? "me" : ""}"${x[3] || p[0] === me ? "" : ` data-w="${esc(p[0])}"`}><b class="num">${i + 1}</b><span>${esc(p[1])}</span><i><u class="c${p[2] | 0}" style="width:${100 * x[1] / R.len}%"></u></i><em>${x[3] ? mmss(x[3]) : STOPS[at(x[1] / R.len)]}</em></div>`; }).join("")}</div>`;
  }
  // 跑完以後看其他同學：不傳畫面，用全班都收得到的名次資料，在自己的電腦上重畫那位同學的賽道和文章進度
  let W8 = null, held = false, hist = new Map();
  // 記住每個人最近 4 秒的位置，換到誰都馬上知道他正用多快的速度在跑，不用等下一次名次
  function note() { const now = performance.now(); for (const x of board.l) { const id = ro[x[0]]?.[0]; if (!id) continue; const h = hist.get(id) || []; h.push([now, x[1], x[2]]); while (h.length > 2 && now - h[0][0] > 4200) h.shift(); hist.set(id, h); } }
  const pace = id => { const h = hist.get(id) || []; let d = 0, s = 0; for (let i = 1; i < h.length; i++) { const a = h[i - 1], b = h[i], ms = b[0] - a[0], up = b[1] - a[1]; if (a[2] === 1 || b[2] === 1 || up < 0 || up > 18 * ms / 1000 + 6) continue; d += up; s += ms; } return s ? Math.min(12, d * 1000 / s) : 0; };      // 滑倒和搭校車的那幾秒不算
  const row = id => { const i = ro.findIndex(a => a[0] === id); return board.l.findIndex(x => x[0] === i); };
  const next = (from, step) => { const L = board.l, n = L.length; for (let j = 1; j <= n; j++) { const x = L[(from + step * j + n * j) % n], p = ro[x[0]]; if (p && !x[3] && p[0] !== me && p[0] !== W8?.id) return p[0]; } return ""; };      // 名次往前或往後，下一位還在跑的人
  function unwatch() { W8 = null; const w = $(".watch", root); if (w) { w.hidden = true; w.innerHTML = ""; } }
  function watch(id) {
    const i = row(id), w = $(".watch", root); if (i < 0) return unwatch();
    const p = ro[board.l[i][0]], G = new Set(st.gap || []);
    w.innerHTML = `<div class="wb"><button data-g="-1">前一名</button><p>正在看<b class="num"></b>${av(p[2])}<span>${esc(p[1])}</span></p><button data-g="1">後一名</button><button class="go" data-g="0">回到我的成績</button></div><div class="view"><canvas aria-hidden="true"></canvas><p class="ws" hidden></p></div><div class="paper"><div class="words">${st.zh ? [...st.text].map((c, j) => `<s class="${G.has(j) ? "g" : ""}">${esc(c)}</s>`).join("") : st.text.split(/(?<= )/).map(x => `<w>${[...x].map(c => `<s>${esc(c)}</s>`).join("")}</w>`).join("")}</div></div><p class="wm"></p>`;
    w.hidden = false; W8 = {id, sp:0, v:pace(id), to:0, f:0, t:0, end:0, at:-1, S:new Scene($("canvas", w), st.zh ? {...st, unit:Zh.U, text:Array.from({length:R.len}, (_, i) => i % 5 === 3 ? " " : "x").join("")} : st, p[2])};
    w.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const g = +b.dataset.g; if (!g) return unwatch(); const n = next(row(W8.id), g); if (n) watch(n); else say2("沒有其他同學還在跑了"); });
    W8.sp = Math.max(0, board.l[i][1] - W8.v * .5); const S = W8.S; S.on = true; S.vel = S.v = board.l[i][2] === 1 ? 0 : W8.v; S.pos = Math.max(0, W8.sp - S.v * 8.5 / 18);      // 一打開就已經在跑
    seen8(); for (const c of S.cars.values()) { c.v = pace(c.id); c.sp = c.v; }
  }
  const say2 = s => { const m = $(".watch .wm", root); if (m) m.textContent = s; };
  function seen8() {      // 收到新名次：更新這位同學的位置和狀態
    const w = $(".watch", root), i = row(W8.id), L = board.l; if (i < 0) return unwatch();
    const x = L[i], who = k => ro[L[k][0]] || ["", "", 0]; W8.to = x[1]; W8.v = pace(W8.id); W8.fin = x[3]; W8.f = x[2]; if (x[3] && !W8.end) W8.end = net.now();
    $(".wb .num", w).textContent = `第 ${i + 1} 名`;
    W8.S.rivals(L.map((y, k) => ({id:who(k)[0], name:who(k)[1], color:who(k)[2], pos:y[1], flag:y[2], rank:k + 1})).filter(y => y.id && y.id !== W8.id));
    const s = x[3] ? "到電腦教室了！" : {1:"滑倒了！", 2:"被粉筆灰擋住視線", 3:"被班導點名", 4:"搭上校車！", 5:"吃了麵包，無敵衝刺！", 6:"被寵物狗擋住了"}[x[2]] || "", e = $(".ws", w); e.hidden = !s; e.textContent = s;
    words8(true);
  }
  function words8(force) {      // 文章跟著他的腳步一個字一個字往前
    const w = $(".watch", root), n = Math.floor(R.len / unit5()), at8 = W8.fin ? n : Math.min(n, Math.floor(W8.sp / unit5() + .02)); if (at8 === W8.at && !force) return;
    say2(W8.fin ? `用了 ${mmss(W8.fin)}` : `經過${STOPS[at(Math.min(1, W8.sp / R.len))]}，還差 ${n - at8} 個字`); if (at8 === W8.at) return;
    W8.at = at8; const D = $(".words", w); D.querySelectorAll("s").forEach((el, j) => { el.classList.toggle("d", j < at8); el.classList.toggle("n", j === at8); });
    const c = $(".n", D); if (c) { const y = c.offsetTop - 14, line = parseFloat(getComputedStyle(D).lineHeight); D.scrollTop = Math.max(0, Math.round(y / line - (D.clientHeight > line * 2.6 ? 1 : 0)) * line); }
  }
  function paint8(t) {
    const dt = Math.min(100, t - (W8.t || t)); W8.t = t; const off = W8.to - W8.sp, stop = W8.f === 1 || W8.end;      // 名次大約每秒來一次：平常照他的速度一直跑，再慢慢修正誤差，才不會跑一下停一下
    W8.sp = Math.min(R.len, Math.max(W8.sp, W8.sp + (stop || off > 12 ? off * (1 - Math.exp(-dt / 400)) : Math.max(0, W8.v + Math.max(-W8.v * .6, off * .5)) * dt / 1000))); if (off < -W8.v * 1.6 - unit5()) W8.sp = Math.min(W8.sp, W8.to + W8.v * 1.6 + unit5());
    words8();
    W8.S.draw(t, {pos:W8.sp, auto:W8.f === 4, dash:false, mash:W8.f === 5, spin:W8.f === 1, hold:false, eligible:true, streak:0, run:W8.f !== 1 && !W8.end});
    if (W8.end && net.now() > W8.end + 2500) { const n = next(row(W8.id), 1); n ? watch(n) : unwatch(); }      // 他到了，換看下一位
  }
  // 貴賓狗跑到正在打的字上面坐下，擋住那個字和後面的字，坐到時間到才走
  function pup(now) {
    const p = $(".pup", root), on = now < R.dogTo && !R.t; if (!on) { p.hidden = true; return; }
    p.classList.toggle("bye", R.dogTo - now < 450); if (!p.hidden) return;
    const c = $(".words .n", root); if (!c) return;
    const D = $(".desk", root).getBoundingClientRect(), P = $(".paper", root).getBoundingClientRect(), V = $(".view", root).getBoundingClientRect(), x = c.getBoundingClientRect().left - D.left, L = P.left - D.left;
    const w = Math.min(P.height * 2.2, 420, P.width * .64, (P.bottom - V.top - 26) * 140 / 160);
    p.hidden = false; $("p", p).textContent = `${hitBy || "同學"}的貴賓狗`; p.style.width = w + "px"; p.style.top = P.bottom - D.top - w * 160 / 140 + "px";
    p.style.left = "-40%"; p.offsetWidth; p.style.left = Math.max(L, Math.min(L + P.width - w, x - w * .3)) + "px";
  }
  const trim = W => { const end = W.scrollTop + W.clientHeight - 4; W.querySelectorAll("s.b").forEach(e => e.classList.toggle("far", e.offsetTop > end)); };      // 還沒捲到的那一行，先不要露出半個道具箱
  const hot30 = () => st.zh ? 10 : 30;
  function paint(t) {
    if (!scene || !R || st.phase !== "race" || !scene.cv.isConnected) return;
    anim = requestAnimationFrame(paint); const now = net.now(); R.tick(now);
    const n = board.l.length, el = st.items && n > 1 && (rank() - 1) / (n - 1) >= .5, wob = now < R.freeze && R.why !== "water";
    if (st.zh) {      // 中打一次前進一個字，畫面上把它拉平，看起來才會一直在跑；拼注音的時候也會慢慢往前
      const syl = comp && !comp.dead ? Math.min(.8, tailOf(comp.str).length * .22) * Zh.U : 0, to = R.auto || R.mash ? R.pos : Math.min(R.len, R.pos + syl), dt = Math.min(100, t - (spAt || t)); spAt = t; sp += (to - sp) * (1 - Math.exp(-dt / 350));
    } else sp = R.pos;
    if (W8) paint8(t); else scene.draw(t, {pos:sp, auto:!!R.auto && !R.auto.dash, dash:!!R.auto && !!R.auto.dash && now >= st.startAt, mash:!!R.mash, spin:wob, hold:!!R.next, eligible:true, streak:R.streak * (st.zh ? 3 : 1), run:now >= st.startAt && now < st.endAt && !R.t && !R.auto && now > R.freeze});
    const kmh = Math.min(320, Math.round(scene.v * 36)); const going = now >= st.startAt && now < st.endAt && !R.t;
    if (shown.bus && !R.auto) Sound.play("brake"); shown.bus = !!R.auto && !R.auto.dash;
    Sound.motion(scene.v, !going || now < R.freeze ? "" : shown.bus ? "bus" : R.streak >= hot30() ? "skate" : "run"); Sound.music(now >= st.startAt, !R.t && R.pos > R.len * .8);      // 先到終點的人，音樂也繼續到全班比完
    if (t - (shown.kt || 0) > 90) { shown.kt = t; $("#kmh", root).textContent = kmh; $("#gauge", root).style.width = Math.min(100, kmh / 2.4) + "%"; }
  }
  const put = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } };
  function frame() {
    if (!R || st.phase !== "race" || !$(".play", root)) return;
    const now = net.now(); R.tick(now); if (st.zh) stepZh(now); push();
    const s = stats(R, (R.t || Math.max(0, Math.min(now, st.endAt) - st.startAt)));
    put("rk", rank(), v => $(".rk", root).textContent = v); put("ck", mmss(st.endAt - Math.max(now, st.startAt)), v => $("#ck", root).textContent = v);
    put("wpm", R.k > 4 ? s.wpm : 0, v => $("#wpm", root).textContent = v); put("acc", s.acc || 100, v => $("#acc", root).textContent = v + "%");
    put("mine", R.pos, v => { const m = $(".mine", root); if (m) m.style.left = 100 * v / R.len + "%"; });
    put("combo", R.streak >= (st.zh ? 5 : 10) ? R.streak : 0, v => { const c = $(".combo", root); c.hidden = !v; c.innerHTML = `${v}<small>${v >= hot30() ? "滑板模式！" : "連續打對"}</small>`; c.classList.toggle("fire", v >= hot30()); });
    if (R.t && now > st.startAt + R.t + 2500 && $(".after", root).hidden) after();
    if (prey.to && now > prey.to) { prey.to = 0; $(".prey", root).hidden = true; }
    if (flashTo && now > flashTo) { flashTo = 0; $(".flash", root).hidden = true; }
    const left = R.auto ? R.auto.at + R.auto.ms - now : 0, near = R.auto && (R.auto.dash || left < CFG.handover), at = st.zh ? near || !R.auto ? R.cur() : R.q : near ? R.auto.b : R.pos;      // 校車快到站，先翻到要接手的地方
    if (st.zh) wordsZh(at); else put("pos", at + "/" + R.capA + "/" + R.capB, () => {
      const W = $(".words", root);
      W.querySelectorAll("s").forEach((el, i) => { const u = i >= R.capA && i < R.capB; el.classList.toggle("d", i < at); el.classList.toggle("n", i === at); el.classList.toggle("u", u && i >= at); const c = i < at ? el.textContent : R.want(i); if (el.textContent !== c) el.textContent = c; });
      const cur = $(".n", W); if (cur) { const y = cur.offsetTop - 14, line = parseFloat(getComputedStyle(W).lineHeight); W.scrollTop = Math.max(0, Math.round(y / line - (W.clientHeight > line * 2.6 ? 1 : 0)) * line); } trim(W);
    });
    const zh = st.zh && !R.mash && !R.t && (!R.auto || near) ? hintZh(at) : {};
    if (st.zh && !TOUCH) put("key", (zh.key || "") + (zh.p || ""), () => { root.querySelectorAll(".kb .on").forEach(x => x.classList.remove("on")); root.querySelectorAll(".kb i").forEach(e => { if (zh.p ? e.dataset.p === zh.key || e.dataset.k === "L" : zh.key && e.dataset.k === zh.key) e.classList.add("on"); }); });
    const key = st.zh ? "" : R.mash ? R.mash.key : R.t || R.auto && !near ? "" : R.capped(at) ? R.want(at) : R.want(at).toLowerCase();
    if (!st.zh && (st.kb || TOUCH)) put("key", key, k => { root.querySelectorAll(".kb .on").forEach(x => x.classList.remove("on")); if (!k) return; const b = TOUCH ? k.toLowerCase() : SH[k] || k.toLowerCase(), q = [b]; if (b !== k) q.push(TOUCH ? "L" : (FING[b] || "")[0] === "左" ? "R" : "L"); q.forEach(x => root.querySelectorAll(".kb i").forEach(e => e.dataset.k === x && e.classList.add("on"))); });
    const slip = Math.ceil((R.freeze - now) / 1000), pre = Math.ceil((st.startAt - now) / 1000), hot = TOUCH && !st.zh || document.activeElement === $("#ty", root);
    const cv = R.t ? `t` : pre > 0 ? "p" : now > st.endAt ? "e" : slip > 0 ? R.why + slip : R.auto && !near ? "a" + Math.ceil(left / 1000) : R.mash ? "m" + R.mash.key + Math.ceil((R.mash.to - now) / 1000) : hot ? "" : "f";
    const blame = (k, name) => `${ico(k)}<div><b class="who2">${esc(hitBy || "同學")}</b> 用「${name}」打中你！</div>`;
    if (pre !== shown.pre) { if (pre > 0 && pre <= 3) Sound.play("tick"); else if (pre === 0 && shown.pre === 1) Sound.play("bell"); shown.pre = pre; const c = $(".count", root), t = pre > 3 ? "預備" : pre > 0 ? pre : pre > -1 ? R.auto?.dash ? "加速！" : "跑！" : ""; c.hidden = !t; c.textContent = t; c.className = "count num" + (pre === 0 ? " now" : "") + (pre > 0 && pre < 4 ? "" : " txt"); c.style.animation = "none"; c.offsetWidth; c.style.animation = ""; }
    put("cv", cv, v => { const c = $(".cover", root); c.hidden = !v; c.className = "cover" + (/^banana/.test(v) ? " spin" : v[0] === "p" ? " pre" : ""); c.innerHTML = !v ? "" : v === "t" ? `${ico("teacher")}${THEME.say.fin}<small>等其他同學抵達</small>` : v[0] === "p" ? `<small>賽道 ${esc(st.title)}</small>${st.zh ? sys() ? "點這裡叫出鍵盤，切到中文。" : "先把輸入法切到注音。" : ""}看到「跑！」的時候${sys() ? "再點一下" : st.zh ? "點一下畫面" : TOUCH ? "點這裡" : "按 Enter"}，起跑加速！<small>快上課了，打字就會往前跑${st.items ? "　拿到道具也是" + (st.zh ? "點一下畫面就能用" : TOUCH ? "點一下就能用" : "按 Enter 使用") : ""}</small>` : v.startsWith("bump") ? ico("mush") + `<div><b class="who2">${esc(hitBy || "同學")}</b> 無敵衝刺，把你撞倒了！</div>` : v === "e" ? "上課鐘響了，時間到！" : v.startsWith("skid") ? "連續打錯，打滑了！" : v.startsWith("banana") ? blame("banana", ITEMS.banana.n) + `<small>${ITEMS.banana.hit}</small>` : v.startsWith("water") ? blame("officer", ITEMS.water.n) + `<small>${ITEMS.water.hit}</small>` : v[0] === "a" ? `<span class="num">${v[1]}</span>${ITEMS.rocket.hit}` : v[0] === "m" ? `${st.zh ? TOUCH ? ico("tap") : `<span class="num">Enter</span>` : `<span class="num">${v[1].toUpperCase()}</span>`}${st.zh ? TOUCH ? "狂點畫面" : "狂按 Enter 鍵" : TOUCH ? "狂點按鍵" : `狂按 ${v[1].toUpperCase()} 鍵`}，無敵衝刺！<small>剩 ${v[2]} 秒，撞到誰誰就跌倒</small>` : sys() ? "點一下這裡，叫出鍵盤" : "點一下這裡繼續打字"; });
    put("ink", now >= R.inkTo ? 0 : now > R.inkTo - 500 ? 1 : 2, v => { const c = $(".chalk", root); c.hidden = !v; c.children[1].innerHTML = `<b class="who2">${esc(hitBy || "同學")}</b> 對你撒了「${ITEMS.ink.n}」！`; c.classList.toggle("out", v === 1); });
    pup(now);
    const n = board.l.length, back = n > 1 && (rank() - 1) / (n - 1) >= .5;
    const kinds = Core.kinds(st.zh), roll = now - pick < 700 ? "~" + kinds[Math.floor(now / 90) % kinds.length] : "";      // 剛拿到的那一格先轉一下
    let nb = 0; for (let i = R.pos + 1; i < R.len && !nb; i++) if (Core.boxAt(i, R.len)) nb = Math.ceil((i - R.pos) / unit5());
    const none = nb ? `再打 ${nb} 個字，拿到道具` : "前面沒有道具箱了，衝向終點！", busy = shown.bus || R.mash;
    const one = busy ? "=" + (R.auto ? "rocket" : "mush") : R.item ? !R.next && roll || R.item : "-" + none, two = busy ? R.item : R.next && (roll || R.next);
    put("held", !st.items || R.t ? "" : one + "|" + (two || ""), v => {
      const e = $(".held", root), [a, b] = v.split("|"), k = a.slice(1), c = a[0]; $(".play", root).classList.toggle("full", !!R.next); $(".play", root).classList.toggle("mash", !!R.mash); $(".play", root).classList.toggle("can", st.zh && !busy && !!R.item);      // 兩格都滿時，文章裡的道具箱變淡：現在打到也拿不到
      e.hidden = !v; e.className = "held" + ("-=~".includes(c) ? "" : " has"); e.classList.toggle("near", c === "-" && nb > 0 && nb <= (st.zh ? 2 : 8));
      e.innerHTML = !v ? "" : (c === "-" ? `<i>${ico("box")}</i><div><b>還沒有道具</b><span>${k}</span></div>` : c === "~" ? `<i>${ico(k)}</i><div><b>抽道具中</b></div>` : c === "=" ? `<i>${ico(k)}</i><div><b>${IT(k).n}使用中</b></div>` : `<i>${ico(a)}</i><div><b>${IT(a).n}</b><span>${IT(a).d}</span><kbd>${st.zh ? "點畫面使用" : TOUCH ? "點這裡使用" : "按 Enter 使用"}</kbd></div>`) + (b ? `<aside><small>下一個</small>${ico(b.replace("~", ""))}<small>${b[0] === "~" ? "抽選中" : IT(b).n}</small></aside>` : "");
    });
    put("guard", now < R.freeze && R.why === "water", v => { $(".guard", root).hidden = !v; });
    const saf = now < R.safe - st.shield + 2000 && now > R.freeze && now > R.inkTo && now > R.dogTo;
    const m = now < warnTo ? warn : R.t || now < R.freeze ? "" : near ? R.auto.dash ? "起跑加速，從黃色的字開始打" : "快到站了，從黃色的字接著打" : R.auto ? "" : now < R.inkTo ? ITEMS.ink.hit : now < R.dogTo ? ITEMS.dog.hit : R.capB > R.pos && R.capA < R.capB ? IT("caps").hit : zh.bad ? `「${zh.bad}」不對，要選「${R.want(at)}」。按 ↓ 選字，或刪掉重打` : saf ? `接下來 ${Math.round(st.shield / 1000)} 秒，道具打不到你` : st.zh && now > st.startAt && zh.p ? `下一個：${{"，":"逗號", "。":"句號", "？":"問號", "！":"驚嘆號"}[zh.p]}，按住 Shift 再按 ${zh.key}` : st.zh && st.kb && now > st.startAt && zh.z ? `下一個字：${R.want(at)}　${zh.z}` : st.kb && !TOUCH && key && now > st.startAt ? `下一個鍵：${key === " " ? "空白鍵" : key}　${FING[SH[key] || key.toLowerCase()] || ""}${key !== key.toLowerCase() || SH[key] ? "，加另一手的 Shift" : ""}` : "";
    put("msg", (now < warnTo ? "!" : " ") + m, v => { const e = $(".msg", root); e.textContent = m; e.className = "msg" + (v[0] === "!" ? " bad" : ""); });
  }
  const parse = s => { try { return JSON.parse(s); } catch { return null; } };
  let ph = "", res = null;
  const show = () => {
    if (!st) return;
    const k = st.phase + st.round; if (k === ph && st.phase === "lobby") ready(); if (k === ph && st.phase !== "done") return; ph = k;
    if (st.phase === "race") { shut(); fxSeen = undefined; race(); return; }
    clearInterval(loop); cancelAnimationFrame(anim); Sound.motion(0, ""); Sound.music(false); if (st.phase === "lobby") { R = null; lobby(); }
    else if (res && !o.host) { results(root, res, {me, E:o.E, soloBtn:o.swap, again:o.again, zh:st.zh, exit:o.exit}); }
  };
  cleanup.push(() => { clearInterval(loop); cancelAnimationFrame(anim); Sound.motion(0, ""); Sound.music(false); },
    net.sub(base + "/state", v => { if (!v) { if (st) o.quit("老師已經關閉房間"); return; } st = v; if (v.phase !== "done") res = null; show(); }),
    net.sub(base + "/roster", v => { ro = parse(v) || []; many(); mini(); }),
    net.sub(base + "/board", v => { const b = parse(v); if (b && (!st || b.r === st.round)) { board = b; note(); mini(); } }),
    net.sub(base + "/results", v => { res = parse(v); if (res && st?.phase === "done") show(); }),
    net.sub(`${base}/fx/${me}`, v => { const isNew = v && v.i !== fxSeen; if (v) fxSeen = v.i; if (v) hitBy = v.b || ""; if (isNew && R && v.r === st.round && net.now() - +v.i.split("-")[1] < 6000) { if (R.hit(v.k, net.now())) { if (hitBy) R.foe[hitBy] = (R.foe[hitBy] || 0) + 1; Sound.play("hit_" + v.k); if (v.k === "caps") flash(ico(v.k) + `<div><b class="who2">${esc(hitBy || "同學")}</b> 對你用了「${IT("caps").n}」<br>${st.zh ? "紫色的詞要多寫一遍" : "紫色的單字要全部打大寫"}</div>`, 3000); } push(true); frame(); } }));
}

/* ---------- 自己練習 ---------- */
async function solo() {
  leave(); tab("role", null);
  app.innerHTML = `<div id="A"></div><div id="B" hidden></div>`;
  const [h, p] = Net.solo(), E = new Engine(h, "0000"), base = "rooms/0000", A = $("#A"), B = $("#B");
  await h.set(base + "/host", "host"); const st = {phase:"lobby", round:0, text:"", title:""}; await h.set(base + "/state", st); await E.open(st);
  const name = mem("name") || "我", color = myLook();
  await p.set(`${base}/players/me`, {n:name, c:color, on:true});
  const go = () => { const zh = isZh(), Z = texts(zh).filter(t => t.lv >= 3), t = unit() || Z[Math.random() * Z.length | 0], z = zh && Zh.pick(t, zlen()); A.hidden = false; B.hidden = true; E.setBots(41, STARS, zh ? null : CLASS_WPM, ACES[zh ? "zh" : "en"]); return E.start({text:zh ? z.text : t.x, zh, gap:z?.gap, zy:z?.zy, title:`${t.no} ${t.n}`, limit:zh ? {1:120, 2:180, 4:300}[zlen()] : 180, items:true, demo:true, lv:CFG.lv, kb:true}); };
  const swap = () => { A.hidden = !A.hidden; B.hidden = !B.hidden; dispatchEvent(new Event("resize")); if (!A.hidden) $("#ty")?.focus(); };
  await go();
  playView(p, base, name, color, A, {quit:home, swap, E, again:go});
  hostView(E, B, swap); const oc = E.onchange; E.onchange = () => { oc(); if (E.st.phase === "done") { A.hidden = false; B.hidden = true; } };
  cleanup.push(() => E.close(), ticker(() => E.tick(), 250));
}

/* ---------- 開場：重新整理後回到原本的房間 ---------- */
(async () => {
  const [role, code] = (tab("role") || "").split(":");
  if (role) { app.innerHTML = `<div class="wait"><h2>正在回到房間</h2></div>`;
    try { const net = await online(); if (role === "host") return await hostRoom(net, code); return await join(net, code, mem("name") || "同學"); } catch (e) { home(); return fail(e); } }
  home();
})();
})();
