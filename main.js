// 《日落神教》流程：开场三问 → 十二个月（主线、续段、配角、路上碰到、两次空闲）→ 年底大典 → 结局
const $ = id => document.getElementById(id);
let FAST = 1, run = 0, skip = false;
const sleep = t => new Promise(r => setTimeout(r, t * FAST));
const pic = n => `img/${n}.webp`, esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const read = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || "{}") }; } catch { return { ...d }; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 无痕模式存不了，照样能玩 */ } };
const MONTH = "一二三四五六七八九十".split("").concat("十一", "十二").map(x => x + "月");
const ABOUT = { y: "黄圣女秋小芸。胆子很小，一害怕就先出手，出手很重。", g: "绿圣女柳叶青。说话不好听，下毒是她打招呼的方式，解药要预约。", r: "红圣女陆小樱。嘴上说的跟心里想的永远相反，帮了人一定说是顺路。", b: "蓝圣女水若兰。话很少，想好了才开口，所以老是在回答上一个问题。", c: "橙圣女沐湘澄。跟谁都熟，什么都要办活动，祸也是她闯的。", p: "紫圣女凤天薇。样样都要第一，连发呆都排进时辰表。", d: "靛圣女琉璃蓝，眼睛一蓝一紫。白天对你很好，太阳一下山变成琉璃紫，专门欺负你。" };
const NOTE = { qiu: "黄圣女，一怕就先出手", liu: "绿圣女，下毒像打招呼", ying: "红圣女，嘴硬，扛着棍子散步", shui: "蓝圣女，话少，而且慢", mu: "橙圣女，什么都要办活动", feng: "紫圣女，样样都要第一", duo: "靛圣女。白天叫琉璃蓝，对你很好；太阳一下山变成琉璃紫，专门欺负你" }, YARDS = Object.keys(LINE);
const KIND = { f: "陪她", k: "练功", n: "找别人", l: "偷懒", s: "支线" };
const HOW = ["赢下大典，武力和好感都够高", "赢下大典，可是她信不过你", "赢下大典，你自己的武功却还不够", "输了大典，她不肯让你忘", "输了大典，你一个人走", "查清了二十年前那一夜", "只能留一个，你留下了琉璃蓝", "只能留一个，你留下了琉璃紫", "在岔路口选了另一条路，走到了底"], how = e => HOW[e[0] !== "d" && e[2] === "7" ? 8 : e[2] - 1];
const clue = x => CLUES[S.line]?.[x], endT = e => SC[e].t.replace(/^.*?：/, ""), endsOf = p => seen.ends.filter(e => e[0] === p).length;
const least = l => { const m = Math.min(...l.map(endsOf)), a = l.filter(p => endsOf(p) === m); return a[Math.floor(Math.random() * a.length)]; };   // 看过结局最少的院子
const endN = p => Object.keys(SC).filter(k => k[0] === p && /^.e\d$/.test(k)).length;
const endPic = e => pic(NOPIC.includes(e) ? "bg_" + SC[e].bg.split(" ")[0] : e);   // 结局图还没画的，先放场景
const REC = 200, clamp = v => Math.max(0, Math.min(100, v)), gain = (v, d) => clamp(d <= 0 ? v + d : v + d * .6 * (1 - v / 125));
const fresh = () => ({ line: "", m: 1, step: 0, w: 10, h: 10, f: [], used: [], pick: 0, won: null, meet: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11].sort(() => Math.random() - .5).slice(0, 6), n: 0, score: "", xin: 0, mai: [0, 0, 0], eq: [] });
let S = fresh(), seen = read("rl_seen", { sc: [], ends: [], who: [], runs: 0 });
const add = (l, x) => { if (!l.includes(x)) l.push(x); };
const save = () => { if (S.line) write("rl_run", S); write("rl_seen", seen); };
// 三个存档位。rl_run 是自动存的那份，只在每一小段开头写；存档位抄的是它，不抄演到一半的 S，免得同一段加两次
const okRun = r => !!(r && LINE[r.line] && r.m >= 1 && r.m <= 12 && Array.isArray(r.f) && Array.isArray(r.used));
const slotKey = i => "rl_slot" + i, saved = i => { const d = read(slotKey(i), {}); return okRun(d.run) ? d : null; }, SLOTS = [1, 2, 3];
const lastRun = () => { const r = read("rl_run", {}); return okRun(r) ? r : null; }, kept = r => SLOTS.some(i => JSON.stringify(saved(i)?.run) === JSON.stringify(r));
const putSlot = i => { const fork = read("rl_fork", {}); write(slotKey(i), { run: lastRun(), fork: fork.line ? fork : null, at: Date.now() }); return kept(lastRun()); };
const getSlot = i => { const d = saved(i); write("rl_run", d.run); write("rl_fork", d.fork || {}); };
const resume = () => { S = { ...fresh(), ...lastRun() }; play(); };
class Quit extends Error { }
const live = id => { if (id !== run) throw new Quit(); };

// ---- 画面 ----
const SAME = { zi: "duo", lanb: "duo", zip: "duo" };   // 琉璃紫，还有最后只剩一个时的样子，都站在同一个位置
const base = n => { const b = n.split("_")[0]; return SAME[b] || b; }, girlOf = () => LINE[S.line]?.img || "";
function put(el, n, how) {
  if (!n) { el.hidden = true; el.dataset.n = ""; return; }
  const same = el.dataset.n && base(el.dataset.n) === base(n), first = el.hidden; if (el.dataset.n !== n) { el.dataset.n = n; if (!el.classList.contains("legs") || !same) dress(el, n); } el.hidden = false;
  if (first || !same) return walk(el, n);
  if (how && !el.classList.contains("walk")) { el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); }
}
// 走进来：画过迈步图的一格一格换，没画过的一颠一颠地走
const STEPS = n => (base(n) === "qiu" ? [1, 4, 3, 4] : [1, 2, 3, 4]).map(i => `${base(n)}_w${i}`).filter(x => SIZE[x]);
function walk(el, n) {
  const w = STEPS(n), id = el.wid = (el.wid || 0) + 1, end = () => { if (el.wid !== id) return; clearInterval(el.wt); el.classList.remove("walk", "legs"); if (el.dataset.n) dress(el, el.dataset.n); };
  clearInterval(el.wt); el.classList.remove("in", "hop", "walk", "legs"); void el.offsetWidth; if (!FAST) return; el.classList.add("walk"); el.classList.toggle("legs", w.length > 1);
  if (w.length > 1) { let i = 0; dress(el, w[0]); el.wt = setInterval(() => dress(el, w[++i % w.length]), 130); }
  setTimeout(end, 1050);
}
const dress = (el, n) => { el.src = pic(n); el.style.setProperty("--r", SIZE[n]?.[2] || 1); el.style.setProperty("--a", SIZE[n] ? SIZE[n][0] / SIZE[n][1] : .6); };
function show(n) {
  if (!n) return; const g = girlOf();
  if (base(n) === "hero") put($("hero"), mien(n), "hop"); else if (g && base(n) === g) put($("girl"), n, "hop"); else put($("other"), n);
  const who = Object.keys(CASTIMG).find(k => CASTIMG[k] === base(n)); if (who && S.line) add(seen.who, S.line + base(n));
}
const HARD = { tense: { "": "hero_grim", calm: "hero_grim", proud: "hero_firm", bowl: "hero_grim", cheer: "hero_firm" }, part: { "": "hero_sad", calm: "hero_sad", proud: "hero_sad", bowl: "hero_sad", cheer: "hero_sad" } };   // 出大事的时候，主角不嬉皮笑脸
const mien = n => base(n) !== "hero" ? n : HARD[tune || (bgNow.includes("fire") ? "tense" : "")]?.[n.split("_")[1] || ""] || n;
const slot = n => !n ? null : base(n) === "hero" ? $("hero") : base(n) === girlOf() ? $("girl") : $("other");
const focus = el => { for (const i of ["hero", "girl", "other"]) $(i).classList.toggle("off", !!el && $(i) !== el); };
// 这些段落整段用「心动」或「紧张」，其他的跟着场景走
const AMBS = ["wind", "leaves", "rain", "fire", "night", "market", "birds"];
let bgNow = "", tune = "";
const YARDTUNE = { homer: "ring", homeb: "tea", homec: "town", homep: "hall", homed: "night", gates: "gate", tomb: "night" };   // 五个新院子和 gates 借用气氛相近的曲子
const setTune = t => { tune = t; if (/^hero_(calm|grim|sad)$/.test($("hero").dataset.n || "")) put($("hero"), mien("hero_calm")); $("game").dataset.tune = t; Sound.mood(t || (bgNow.includes("fire") ? "tense" : YARDTUNE[bgNow.split(" ")[0]] || bgNow.split(" ")[0])); };
function scene(b) {
  if (!b || b === bgNow) return; const [n, ...fx] = b.split(" "); const el = $("bg"); if (bgNow.split(" ")[0] !== n) { el.classList.remove("cut"); void el.offsetWidth; el.classList.add("cut"); } bgNow = b;
  el.style.backgroundImage = `url(${pic("bg_" + n)})`; $("game").dataset.fx = fx.join(" ");
  const kind = ["snow", "rain", "petal", "leaf", "fire"].find(k => fx.includes(k)), air = $("air"); air.className = kind || ""; air.innerHTML = "";
  if (kind) for (let i = 0; i < (kind === "rain" ? 80 : kind === "snow" ? 110 : 26); i++) { const d = document.createElement("i"); d.style.cssText = `left:${Math.random() * 108 - 4}%;animation-delay:${-Math.random() * 9}s;--s:${.6 + Math.random() * .9};--x:${Math.random() * 16 - 8}vw`; air.append(d); }
  if (kind === "rain") for (let i = 0; i < 18; i++) { const d = document.createElement("b"); d.style.cssText = `left:${Math.random() * 98}%;top:${66 + Math.random() * 30}%;animation-delay:${-Math.random()}s`; air.append(d); }   // 地上的水花
  const amb = fx.includes("rain") ? "rain" : fx.includes("fire") ? "fire" : fx.includes("snow") || n === "gate" ? "wind" : fx.includes("leaf") ? "leaves" : n === "town" ? "market" : n === "night" || n === "homed" || fx.includes("dark") ? "night" : n === "path" || n === "herb" || n === "homeb" ? "birds" : "";
  Sound.ambient(AMBS.includes(amb) ? amb : "");
  if (!tune) Sound.mood(fx.includes("fire") ? "tense" : n);
}
const clear = () => { put($("girl"), null); put($("other"), null); put($("hero"), mien("hero_calm")); focus(null); };
const hud = () => {
  $("when").innerHTML = `<b>${MONTH[S.m - 1]}</b><span>${LINE[S.line]?.yard || ""}</span>`; for (const [k, c] of [["w", ".w"], ["h", ".h"]]) { const e = document.querySelector("#hud " + c); e.querySelector("b").textContent = Math.floor(S[k]); e.querySelector("u").style.setProperty("--v", S[k] + "%"); }
};
let tt; const toast = (t, cls = "") => { const e = $("toast"); e.innerHTML = t; e.className = "go " + cls; clearTimeout(tt); tt = setTimeout(() => e.className = "", FAST ? 2100 : 0); };
const shake = () => { const g = $("game"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake"); };

// 旁白提到什么，就真的发生什么
const CUE = [[/打雷(?!放假)/, "thunder"], [/鸡(叫|飞|跑|看着|冲)|只鸡|追鸡/, "hen"], [/狗(叫|冲|追|跑|看着)|只狗|条狗/, "dog"], [/刮大风|刮风|风一吹/, "gale"], [/敲了敲门|来敲门|敲门，|敲门。/, "knock"], [/敲着锣|锣响|锣声/, "gong"]];
function cue(t) {
  const k = CUE.find(c => c[0].test(t))?.[1]; if (!k || !FAST) return; Sound.play(k); if (k !== "thunder" && k !== "gale") return;
  const d = document.createElement("div"); d.className = "cue " + k; if (k === "gale") for (let i = 0; i < 22; i++) { const s = document.createElement("i"); s.style.cssText = `top:${Math.random() * 90}%;width:${18 + Math.random() * 30}%;animation-delay:${Math.random() * 1.8}s`; d.append(s); }
  $("stage").classList.toggle("blown", k === "gale"); $("game").append(d); setTimeout(() => { d.remove(); $("stage").classList.remove("blown"); }, 3400);
}

// ---- 对白 ----
let tapped = null; const tap = () => new Promise(r => { tapped = r; }), fire = () => { const t = tapped; tapped = null; t?.(); };
const pass = c => !c || (/^选\d$/.test(c) ? S.pick === +c[1] : c === "胜" ? S.won === true : c === "负" ? S.won === false : S.f.includes(c));
async function say([who, text, img, cond]) {
  if (!pass(cond)) return; const id = run, box = $("box"), p = $("text"); $("ask").hidden = true; $("stage").classList.remove("asking"); box.hidden = false;
  show(img); focus(who ? slot(img) : null); for (const i of ["hero", "girl", "other"]) $(i).classList.toggle("talk", !!who && $(i) === slot(img)); box.className = who === "你" ? "me" : who ? "" : /^「[^」]*」$/.test(text) ? "note" : "tell"; $("name").textContent = who;
  if (skip) { p.textContent = text; await sleep(18); live(id); return; }
  $("more").hidden = true; Sound.play(who ? "pop" : "tap"); if (!who) cue(text); let done = false; const wait = tap().then(() => { done = true; });
  for (let i = 1; i <= text.length && !done; i++) { p.textContent = text.slice(0, i); await sleep(/[，。！？…]/.test(text[i - 1]) ? 60 : 24); live(id); }
  p.textContent = text; $("more").hidden = false; document.querySelector("#stage .talk")?.classList.remove("talk"); if (done) { if (!skip) await tap(); } else await wait; live(id);
}
const talk = async b => { if (b?.bg) scene(b.bg); if (b?.tune) setTune(b.tune); for (const l of b?.l || []) await say(l); };

// ---- 选择 ----
let leave = () => { };
async function choose(list) {
  const id = run; skip = false; $("fast").classList.remove("on"); const a = $("ask"), o = $("opts"); $("box").hidden = true; a.hidden = false; focus(null); o.innerHTML = "";
  const k = await new Promise(r => {
    list.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.dataset.n = "一二三"[i]; b.textContent = c.no ? "（她脸色不对，等不到太阳下山了……）" : c.lock ? "（总觉得还有件事没想明白……）" : c.t; b.disabled = !!c.lock; b.onclick = () => r(i); o.append(b); });
    leave = () => r(-1); $("stage").classList.add("asking"); $("stage").style.setProperty("--askh", a.offsetHeight + "px");
  });
  live(id); if (k < 0) throw new Quit(); Sound.play("pick"); a.hidden = true; $("stage").classList.remove("asking"); return k;
}
// 只能留一个：画面压暗，跟着音乐里的心跳一下一下地震（一下心跳 60/54 秒，跟 audio/make.py 的 PART_BEAT 一样）
const HEART = 60 / 54, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
async function fate(list) {
  const g = $("game"), parts = [$("bg"), $("stage"), $("opts")]; skip = false; g.classList.add("fate"); if (Sound.now !== "part") setTune("part"); $("bg").style.backgroundImage = `url(${pic("bg_hold")})`; await sleep(1600);
  const beat = () => {
    if (!g.classList.contains("fate")) { parts.forEach(e => { e.style.translate = e.style.scale = ""; }); g.style.removeProperty("--beat"); return; }
    const t = Sound.time % HEART, k = Math.exp(-t * 11) + (t > .24 ? .6 * Math.exp(-(t - .24) * 12) : 0); g.style.setProperty("--beat", k.toFixed(3));
    if (!still) parts.forEach((e, i) => { const a = k * [3.5, 5, 2][i]; e.style.translate = `${(Math.sin(t * 95 + i) * a).toFixed(2)}px ${(Math.cos(t * 78 + i * 2) * a * .8).toFixed(2)}px`; if (!i) e.style.scale = (1 + k * .012).toFixed(4); });
    requestAnimationFrame(beat);
  }; beat();
  try {
    const p = choose(list), o = $("opts"); [...o.children].forEach((b, i) => { b.classList.add(i ? "zi" : "lan"); b.innerHTML = `<img src="${pic(i ? "zi_tear" : "duo_tear")}" alt=""><span>${esc(b.textContent)}</span>`; b.disabled = true; setTimeout(() => { b.disabled = false; }, FAST ? 2200 : 0); });
    $("stage").style.setProperty("--askh", $("ask").offsetHeight + "px"); return await p;
  } finally { g.classList.remove("fate"); $("bg").style.backgroundImage = `url(${pic("bg_" + bgNow.split(" ")[0])})`; if (FAST) { g.classList.add("gone"); setTimeout(() => g.classList.remove("gone"), 2600); } }
}
// 岔路口：选了以后，八月到十二月是两个不同的故事
async function crossroads(list) {
  const g = $("game"), was = seen.road?.[S.line] || []; write("rl_fork", { ...S, f: [...S.f] }); g.classList.add("fork"); Sound.play("gong");
  try {
    const p = choose(list), o = $("opts"); o.dataset.tip = "从这里开始，两条路的故事不一样";
    [...o.children].forEach((b, i) => { if (was.includes(i)) b.insertAdjacentHTML("beforeend", "<em>走过了</em>"); }); $("stage").style.setProperty("--askh", $("ask").offsetHeight + "px");
    const k = await p; (seen.road ??= {})[S.line] = [...new Set([...was, k])]; write("rl_seen", seen); return k;
  } finally { g.classList.remove("fork"); delete $("opts").dataset.tip; }
}
const road = id => S.f.includes("走乙") && SC[id + "x"] ? id + "x" : id;
function apply(x) {
  if (!x) return; const w = S.w, h = S.h, bits = []; S.w = gain(S.w, x.w || 0); S.h = gain(S.h, x.h || 0); const dw = Math.floor(S.w) - Math.floor(w), dh = Math.floor(S.h) - Math.floor(h);
  if (x.w || dw) bits.push(`<span class="w">武力 ${dw < 0 ? dw : "+" + dw}</span>`); if (x.h || dh) bits.push(`<span class="h">好感 ${dh < 0 ? dh : "+" + dh}</span>`);
  for (const g of x.get || []) { if (S.f.includes(g)) continue; S.f.push(g); if (g.startsWith("荐:")) bits.push(`<span class="r">${esc(g.slice(2))}愿意举荐</span>`); else if (clue(g)) bits.push(`<span class="r">记进见闻录</span>`); }
  hud(); if (bits.length) toast(bits.join("")); if (dh < 0) Sound.play("sane"); else if (x.get) Sound.play("cure");
}

// ---- 一段戏 ----
async function act(id) {
  const s = SC[id], isMain = /^[a-z]\d\dx?$/.test(id); clear(); if (!isMain) put($("girl"), null); scene(s.bg); setTune(s.tune || ""); hud(); $("box").hidden = true;
  const t = s.t.replace(/^.*?：/, ""), head = /^.r\d$|^.r\d\d$/.test(id) && !isMain ? "路上碰到" : /^[a-z][fknls]\d/.test(id) ? KIND[id[1]] : /^[a-z]c\d$/.test(id) ? "随从那张桌子" : /^[a-z]q\d$/.test(id) ? "岔路口" : /^[a-z]z\d$/.test(id) ? "太阳下山" : /^[a-z][ab]\d$/.test(id) ? "这天有人来找" : MONTH[S.m - 1];
  if (!skip) await title(head, t); add(seen.sc, id); await talk(s); let foe = s.foe?.[0] || 0, k = -1;
  if (s.c) {
    const ok = c => !S.f.includes(c.fx?.no) && (c.fx?.need || []).every(x => S.f.includes(x)) && S.h >= (c.fx?.nh || 0) && S.w >= (c.fx?.nw || 0);
    k = await (/^.z\d$/.test(id) ? fate : /^.q\d$/.test(id) ? crossroads : choose)(s.c.map(c => ({ t: c.t, lock: !ok(c), no: !!c.fx?.no && S.f.includes(c.fx.no) }))); const c = s.c[k]; S.n++; if (isMain) S.pick = k + 1; if (!c.tune && c.fx?.h >= 5 && !tune) { setTune("love"); Sound.play("love"); } await talk(c);
    if (c.fx?.end) return c.fx.end; apply(c.fx); foe += c.fx?.foe || 0;
  }
  if (s.a) await talk(s.a);
  if (s.foe) { const won = await fight(s.foe, foe, S.m === 12, /dark|dusk/.test(s.bg) || s.bg.startsWith("night")); S.won = won; await talk(won ? s.win : s.lose); apply((won ? s.win : s.lose).fx); }
  if (s.z) await talk(s.z); if (!s.c || s.fx?.w || s.fx?.h) apply(s.fx);
}
async function title(a, b) {
  const id = run, c = $("card"); c.className = "title"; c.innerHTML = `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`; c.hidden = false; const t = new Promise(r => { c.onclick = r; }); await Promise.race([t, sleep(1250)]); c.hidden = true; c.onclick = null; live(id);
}

// ---- 空闲：自己选做什么 ----
let tab = "f";
async function free(nth) {
  const id = run, p = S.line, keys = Object.keys(SC).filter(k => k[0] === p && /^.[fknls]\d/.test(k) && !S.used.includes(k)), here = k => { const x = SC[k].fx; return S.m >= x.m[0] && S.m <= x.m[1] && (x.need || []).every(n => S.f.includes(n)); }, lock = k => { const x = SC[k].fx; return S.w < (x.nw || 0) ? `要武力 ${x.nw}` : S.h < (x.nh || 0) ? `要好感 ${x.nh}` : ""; };
  const list = keys.filter(here); clear(); put($("girl"), girlOf()); scene(LINE[p].bg + (S.m > 10 ? " snow" : S.m > 8 ? " leaf" : "")); hud(); setTune(""); $("box").hidden = true; skip = false; $("fast").classList.remove("on");
  const c = $("card"); $("ask").hidden = true; c.className = "free"; c.hidden = false;
  const got = await new Promise(r => {
    leave = () => r(null);
    const draw = () => {
      const mine = k => list.filter(x => x[1] === k); if (!mine(tab).some(k => !lock(k))) tab = Object.keys(KIND).find(k => mine(k).some(x => !lock(x))) || tab;
      c.innerHTML = `<div class="pane"><header><h1>${MONTH[S.m - 1]}，有空</h1><p>${nth ? "还可以再做一件事。" : "这个月可以做两件事。先做哪件？"}</p></header><nav>${Object.entries(KIND).map(([k, n]) => `<button type="button" data-t="${k}" class="${k === tab ? "on" : ""}" ${mine(k).length ? "" : "disabled"}>${n}<small>${mine(k).length}</small></button>`).join("")}</nav><div class="acts">${mine(tab).sort((a, b) => !!lock(a) - !!lock(b)).map(k => { const x = SC[k].fx, l = lock(k), tags = tab === "k" ? `<em>${x.lv}</em><em class="fit${x.fit}">跟她${x.fit}</em>` : ""; return `<button type="button" class="act" data-k="${k}" ${l ? "disabled" : ""}><b>${esc(SC[k].t.replace(/^(陪她|练功|偷懒|支线)：/, ""))}</b><span>${l ? `<em>${l}</em>` : tags}${!seen.runs || seen.sc.includes(k) ? "" : `<em class="new">没看过</em>`}</span></button>`; }).join("")}${tab === "k" && S.m > 1 && S.m < 11 && sparWho().length && !S.sp?.includes(S.m) ? `<button type="button" class="act spar" data-spar="1"><b>找人切磋</b><span><em>打一场</em><em>心得最多</em></span></button>` : ""}</div></div>`;
      c.querySelector("[data-spar]")?.addEventListener("click", () => { Sound.play("pick"); r("spar"); });
      c.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = b.dataset.t; Sound.play("tap"); draw(); }); c.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { Sound.play("pick"); r(b.dataset.k); });
    }; draw();
  });
  c.hidden = true; live(id); if (!got) throw new Quit(); if (got === "spar") { if (await spar() === false) return free(nth); return; } S.used.push(got); S.n++; await act(got);
  if (got[1] === "k") { const v = LV[SC[got].fx.lv]?.[2] || 2, up = xinUp(v); toast(`<span class="w">心得 +${v}</span>${SC[got].fx.ty ? `<span class="r">学会一招</span>` : ""}${up ? `<span class="r">心法可以再进一重</span>` : ""}`); }
}

// ---- 一年 ----
const arcOf = m => Object.keys(SC).find(k => k[0] === S.line && /^.[abc]\d$/.test(k) && SC[k].fx.m[0] === m);
const pad = n => String(n).padStart(2, "0");
async function play() {
  const id = ++run; $("hud").hidden = false; $("card").hidden = true; document.body.dataset.line = S.line; skip = false;
  try {
    if (!S.line) await opening(); if (!S.art) await learn(); if (S.m > 7 && !S.f.some(x => /^走[甲乙]$/.test(x))) S.f.push("走甲");   // 以前的存档，照旧路走
    while (S.m <= 12) {
      const p = S.line, m = S.m, steps = [() => act(road(p + pad(m))), () => m < 12 && act(road(p + "m" + pad(m))), () => arcOf(m) && act(arcOf(m)), async () => { if (!S.meet.includes(m)) return; const l = Object.keys(SC).filter(k => new RegExp(`^${p}r\\d`).test(k) && !S.used.includes(k) && m >= SC[k].fx.m[0] && m <= SC[k].fx.m[1]); const novel = l.filter(k => !seen.sc.includes(k)), from = novel.length ? novel : l; const k = from[Math.floor(Math.random() * from.length)]; S.used.push(k); await act(k); }, () => free(0), () => free(1), () => SC[p + "q1"] && act(p + "q1")];
      if (S.step === 0 && !skip) await month(); if (S.step === 0) await advance();
      while (S.step < (m === 12 ? 1 : m === 7 ? 7 : 6)) { save(); const e = await steps[S.step](); live(id); if (e) return await ending(e); S.step++; }
      if (m === 12 && SC[p + "z1"]?.fx.need.every(n => S.f.includes(n))) return await ending(await act(p + "z1"));
      if (m === 12) return await ending(p + "e" + (S.won ? S.w >= 55 ? S.h >= 55 ? 1 : 2 : 3 : S.h >= 50 ? 4 : 5)); S.m++; S.step = 0;
    }
  } catch (e) { if (!(e instanceof Quit)) throw e; if (id === run) home(); }
}
async function month() {
  const id = run, left = 12 - S.m, c = $("card"); Sound.play("gong"); $("box").hidden = true; c.className = "month"; c.innerHTML = `<div><b>${MONTH[S.m - 1]}</b><small>${left ? `离年底大典还有 ${left} 个月` : "圣女大典"}</small></div>`; c.hidden = false; await Promise.race([new Promise(r => { c.onclick = r; }), sleep(1500)]); c.hidden = true; c.onclick = null; live(id);
}
async function opening() {
  clear(); scene("path"); setTune(""); $("hud").hidden = true; const n = Object.fromEntries(YARDS.map(p => [p, 0]));
  for (const o of ["o1", "o2", "o3", "o4"]) { const s = SC[o]; scene(s.bg); await talk(s); if (s.c) { const k = await choose(s.c); for (const p of YARDS) if (s.c[k].fx.r.includes(LINE[p].c)) n[p]++; await talk(s.c[k]); } }
  await talk(SC.o5); const top = Math.max(...Object.values(n)); await pickLine(least(YARDS.filter(p => n[p] === top)));
}
async function pickLine(p) {
  S.line = p; document.body.dataset.line = p; $("hud").hidden = false; const c = $("card"), id = run; $("box").hidden = true; c.className = "assign"; Sound.play("cure");
  c.innerHTML = `<div class="pane"><img src="${pic(LINE[p].img)}" alt=""><div><small>毛不拔翻了翻册子，把你分到</small><h1>${LINE[p].yard}</h1><p>${ABOUT[p]}</p><p class="tip">年底比武，她的攻击力 ＝ <b>你的武力 × 她对你的好感</b>。只顾一边都不行。平时帮过的人，到时候会替她说话。</p><button class="btn" type="button">去${LINE[p].yard}</button></div></div>`; c.hidden = false;
  await new Promise(r => { c.querySelector("button").onclick = r; leave = r; }); c.hidden = true; live(id); save();
}

// ---- 结局 ----
async function ending(e) {
  const id = run; clear(); scene(SC[e].bg); setTune(SC[e].tune || (/^de[78]$/.test(e) ? "part" : "")); $("box").hidden = true; await title("结局", endT(e)); await talk(SC[e]); $("box").hidden = true; add(seen.ends, e); seen.runs++; const st = S; S = fresh(); write("rl_seen", seen); try { localStorage.removeItem("rl_run"); } catch { }
  Sound.play("gong"); const other = least(YARDS.filter(p => p !== st.line)), rec = st.f.filter(x => x.startsWith("荐:")).length, snap = read("rl_fork", {}), turn = snap.line === st.line && Array.isArray(snap.f) && (seen.road?.[st.line] || []).length === 1;
  const v = await card("", `<div class="pane end"><img class="pic" data-e="${e}" src="${endPic(e)}" alt=""><div><small>结局 ${seen.ends.filter(x => x[0] === e[0]).length} / ${endN(e[0])}</small><h1>${esc(endT(e))}</h1><p>${how(e)}。</p><p class="nums"><span>武力 ${Math.floor(st.w)}</span><span>好感 ${Math.floor(st.h)}</span><span>举荐 ${rec} 人</span><span>做了 ${st.n} 次选择</span></p><div class="row">${turn ? `<button class="btn" data-go="fork">回到岔路口，走另一条路</button>` : ""}<button class="btn ${turn ? "alt" : ""}" data-go="${other}">换去${LINE[other].yard}过一年</button><button class="btn alt" data-go="${st.line}">在${LINE[st.line].yard}再来一次</button><button class="btn alt" data-go="yards">选别的院子</button><button class="btn alt" data-go="home">回首页</button></div></div></div>`);
  if (id !== run) return; if (v === "home") return home(); if (v === "yards") return yards(); if (v === "fork") { run++; S = { ...fresh(), ...snap }; save(); return play(); } start(v);
}
async function yards() {
  const id = run, v = await card("yards", `<div class="pane"><header><h1>去哪个院子？</h1><p>每位圣女都是另一个故事。</p></header><div class="girls">${YARDS.map(p => `<button type="button" data-go="${p}" data-line="${p}"><img src="${pic(LINE[p].img)}" alt=""><b>${LINE[p].n}</b><span>${LINE[p].yard}　${endsOf(p)} / ${endN(p)}</span></button>`).join("")}</div><div class="row"><button class="btn alt" data-go="home">回首页</button></div></div>`);
  if (id !== run) return; v === "home" ? home() : start(v);
}
async function start(p) { run++; S = fresh(); S.line = p; document.body.dataset.line = p; save(); play(); }

// ---- 整页的卡 ----
function card(cls, html) {
  const c = $("card"); c.className = cls; c.innerHTML = html; c.hidden = false; c.onclick = null; c.scrollTop = 0;
  return new Promise(r => c.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { Sound.start(); Sound.play("pick"); c.hidden = true; r(b.dataset.go); }));
}
function bookHtml(t) {
  const inRun = !!S.line, tabs = { ...(inRun ? { me: "这一年", xiu: "修炼" } : {}), who: "人物", kung: "武功", end: "结局", save: "存档" }; let h = "";
  if (t === "me") {
    const rec = S.f.filter(x => x.startsWith("荐:")).map(x => x.slice(2)), cl = S.f.filter(clue), kf = S.used.filter(k => k[1] === "k");
    h = `<div class="me"><img src="${pic("hero")}" alt=""><img src="${pic(LINE[S.line].img)}" alt=""><div><p>攻击力 <b>${Math.floor(S.w)} × ${Math.floor(S.h)} ＝ ${Math.floor(S.w) * Math.floor(S.h)}</b></p><p>年底对手 ${Math.max(0, SC[S.line + "12"].foe[0] - rec.length * REC)}${rec.length ? `（已经让了 ${rec.length * REC}）` : ""}</p></div></div>${S.f.includes("走甲") || S.f.includes("走乙") ? `<h3>七月底，你选了</h3><p>${esc(SC[S.line + "q1"]?.c[+S.f.includes("走乙")].t || "")}</p>` : ""}<h3>会替她说话的人</h3><p>${rec.map(esc).join("、") || "还没有。多帮帮人。"}</p><h3>记下的事</h3>${cl.map(x => `<p>· ${clue(x)}</p>`).join("") || "<p>还没有。</p>"}<h3>练过的武功</h3><p>${S.art ? `${ARTS[S.art].n}（你自己的，${ARTS[S.art].tip}）。` : ""}${kf.map(k => esc(SC[k].t.replace("练功：", ""))).join("、") || "还没有。"}</p>`;
  } else if (t === "xiu") h = trainHtml();
  else if (t === "save") {
    const r = lastRun(), say = x => `${LINE[x.line].yard}，${MONTH[x.m - 1]}`, two = n => String(n).padStart(2, "0"), when = a => { const d = new Date(a); return `${d.getMonth() + 1}月${d.getDate()}日 ${two(d.getHours())}:${two(d.getMinutes())}`; };
    h = `<p class="tip">${r ? `现在的进度：<b>${say(r)}</b>。平时会自动存，想留着的放进下面三个位子。` : "现在没有进行中的一年。"}</p><div class="slots">${SLOTS.map(i => { const d = saved(i), x = d?.run; return `<div class="slot" data-line="${x?.line || ""}">${x ? `<img src="${pic(LINE[x.line].img)}" alt="">` : "<i>空</i>"}<div><b>${"一二三"[i - 1]}　${x ? say(x) : "空的"}</b><span>${x ? `武力 ${Math.floor(x.w)}　好感 ${Math.floor(x.h)}<br>${when(d.at)}` : "还没有存"}</span></div><div class="do">${x ? `<button class="btn" type="button" data-load="${i}">接着玩</button>` : ""}${r ? `<button class="btn alt" type="button" data-save="${i}">存在这里</button>` : ""}</div></div>`; }).join("")}</div>`;
  } else if (t === "who") h = `<p class="tip">同一个人，在不同的院子里看，是不一样的。</p><div class="folk">${[...YARDS.map(p => [LINE[p].img, p === "d" ? "琉璃蓝" : LINE[p].n, NOTE[LINE[p].img]]), ...ROSTER].map(([i, n, d]) => { const at = YARDS.filter(p => seen.who.includes(p + i)); return at.length ? `<figure><img src="${pic(i)}" alt=""><figcaption><b>${esc(n)}</b><span>${esc(d)}</span><em class="at">${YARDS.map(p => `<i data-line="${p}" class="${at.includes(p) ? "" : "no"}">${LINE[p].c}</i>`).join("")}</em></figcaption></figure>` : `<figure class="q"><img src="${pic(i)}" alt=""><figcaption><b>？？？</b><span>还没碰到</span></figcaption></figure>`; }).join("")}</div>`;
  else if (t === "kung") h = YARDS.map(p => `<h3>${LINE[p].yard}</h3><div class="kung">${Object.keys(SC).filter(k => k[0] === p && k[1] === "k").map(k => { const x = SC[k].fx, ok = seen.sc.includes(k); return `<div class="${ok ? "" : "no"}"><b>${ok ? esc(SC[k].t.replace("练功：", "")) : "？？？"}</b><span>${x.lv}　${ok ? "跟她" + x.fit : x.nw ? "要武力 " + x.nw : ""}</span></div>`; }).join("")}</div>`).join("");
  else h = YARDS.map(p => `<h3>${LINE[p].n}　${endsOf(p)} / ${endN(p)}</h3><div class="ends">${Array.from({ length: endN(p) }, (_, i) => i + 1).map(i => { const e = p + "e" + i, ok = seen.ends.includes(e); return `<figure class="${ok ? "" : "q"}">${ok ? `<img loading="lazy" src="${endPic(e)}" alt="">` : "<div>？</div>"}<figcaption><b>${ok ? esc(endT(e)) : "还没看过"}</b><span>${how(e)}</span></figcaption></figure>`; }).join("")}</div>`).join("") + `<p class="credit">配乐用的都是真实乐器录音。二胡：FS Erhu v2，作者 Mr Fuzzywump，CC BY 3.0，musical-artifacts.com/artifacts/3078（经过剪辑和变调）。笛子：Hypnotriod。古筝：Pufermufin、sparklecatta-lang。锣鼓与弦乐：Versilian Studios。</p>`;
  return `<div class="pane"><header><h1>见闻录</h1></header><nav>${Object.entries(tabs).map(([k, n]) => `<button type="button" data-t="${k}" class="${k === t ? "on" : ""}">${n}</button>`).join("")}</nav><div class="page">${h}</div><div class="row">${inRun && !$("hud").hidden ? `<button class="btn alt" data-go="home">存好，回首页</button>` : ""}<button class="btn" data-go="ok">合上</button></div></div>`;
}
let bookOpen = false;
async function book(tab) {
  if (bookOpen) return; bookOpen = true; const d = document.createElement("section"); d.id = "bookcard"; $("game").append(d); let t = tab || (S.line ? "me" : "who");
  const v = await new Promise(r => { const draw = () => { d.innerHTML = bookHtml(t); d.scrollTop = 0; d.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { t = b.dataset.t; Sound.play("tap"); draw(); }); d.querySelectorAll("[data-go]").forEach(b => b.onclick = () => r(b.dataset.go)); d.querySelectorAll("[data-eq]").forEach(b => b.onclick = () => { const y = d.querySelector(".page").scrollTop; swap(b.dataset.eq); Sound.play("tap"); draw(); d.querySelector(".page").scrollTop = y; });
    const sure = (b, need, t) => { if (!need || b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = t; Sound.play("tap"); return false; };   // 会盖掉东西的，要按两次
    d.querySelectorAll("[data-save]").forEach(b => b.onclick = () => { const i = b.dataset.save; if (!sure(b, saved(i), "盖掉？再按一次")) return; const ok = putSlot(i); Sound.play("pick"); draw(); d.querySelector(`[data-save="${i}"]`).textContent = ok ? "存好了" : "存不了"; });
    d.querySelectorAll("[data-load]").forEach(b => b.onclick = () => { const a = lastRun(); if (!sure(b, a && !kept(a), "现在的不要了？再按一次")) return; getSlot(b.dataset.load); r("load"); }); }; draw(); });
  d.remove(); bookOpen = false; Sound.play("tap"); return v;
}
// 首页海报的站位，从后往前叠：谁、平时的图、点了以后的图、横向（0 是正中）、脚的高度、身高（都以 --u 为单位）
const CAST = [["b", "shui_fight", "shui_smile", 0, .76, 1.84], ["d", "duo", "zi_laugh", -.82, 1.24, .92], ["g", "liu", "liu_laugh", .84, 1.2, .95], ["p", "feng_fight", "feng_laugh", -.6, .56, 1.16], ["c", "mu_fight", "mu_party", .56, .66, 1.08], ["r", "ying_fight", "ying_shock", .7, .08, 1.18], ["y", "qiu_fight", "qiu_shock", -.62, .04, 1.08], ["", "hero_shock", "", .02, -.04, 1.5]].filter(x => !x[0] || LINE[x[0]]);
function wipe() { run++; tapped = null; for (const i of ["hud", "box", "ask"]) $(i).hidden = true; for (const i of ["hero", "girl", "other"]) put($(i), null); S = fresh(); document.body.dataset.line = ""; scene("hall petal"); setTune(""); }
async function home() {
  wipe(); const id = run;
  const old = lastRun(), has = !!old, again = seen.ends.length > 0;
  const pick = card("home", `<div class="cast">${CAST.map(([p, a, b, x, y, h]) => { const at = `style="--x:${x};--y:${y};--h:${h};--r:${SIZE[a][2]}"`; return p ? `<button type="button" data-who="${p}" data-line="${p}" aria-label="${LINE[p].n}" ${at}><img src="${pic(a)}" alt=""></button>` : `<img class="me" src="${pic(a)}" alt="" ${at}>`; }).join("")}</div><h1><span>日</span><span>落</span><span>神</span><span>教</span></h1><div class="foot"><p aria-live="polite">你只是看了一眼招工告示，就成了魔教圣女的随从。<br>一年以后，她赢，你当教主。她输，你要忘了她。</p><div class="row">${has ? `<button class="btn main" data-go="load">继续（${LINE[old.line].yard}，${MONTH[old.m - 1]}）</button>` : ""}<button class="btn ${has ? "alt" : "main"}" data-go="new">${has || again ? "重新报到" : "去报到"}</button>${again ? `<button class="btn alt" data-go="yards">选院子</button>` : ""}<button class="btn alt" data-go="book">见闻录</button>${has || SLOTS.some(saved) ? `<button class="btn alt" data-go="save">存档</button>` : ""}</div></div>`);
  const c = $("card"), face = (b, k) => { const n = CAST.find(x => x[0] === b.dataset.who)[k]; b.firstChild.src = pic(n); b.style.setProperty("--r", SIZE[n][2]); };
  c.querySelectorAll("[data-who]").forEach(b => { new Image().src = pic(CAST.find(x => x[0] === b.dataset.who)[2]); b.onclick = () => { Sound.start(); Sound.play("tap"); c.querySelectorAll(".cast .on").forEach(o => { o.classList.remove("on"); face(o, 1); }); b.classList.add("on"); face(b, 2); c.querySelector(".foot p").textContent = ABOUT[b.dataset.who]; }; });
  const v = await pick;
  if (id !== run) return; if (v === "book" || v === "save") return await book(v === "save" ? v : "") === "load" ? resume() : home(); if (v === "yards") return yards(); if (v === "load") return resume(); S = fresh(); play();
}

// ---- 操作 ----
$("game").addEventListener("click", e => { Sound.start(); if (e.target.closest("button,a,#card,#ask,#bookcard")) return; fire(); });
addEventListener("keydown", e => {
  if (e.repeat || bookOpen) return; const n = { 1: 0, 2: 1, 3: 2 }[e.key]; if (n !== undefined && !$("ask").hidden) { Sound.start(); $("opts").children[n]?.click(); return; }
  if ([" ", "Enter", "ArrowRight"].includes(e.key) && !e.target.closest("button")) { e.preventDefault(); Sound.start(); const c = $("card"); if (!c.hidden) (c.querySelector(".vs .btn:not([hidden])") || c.onclick && c)?.click(); else fire(); }
});
addEventListener("resize", () => { if (!$("ask").hidden) $("stage").style.setProperty("--askh", $("ask").offsetHeight + "px"); });
const mute = () => $("mute").classList.toggle("off", !Sound.on); $("mute").onclick = () => { Sound.toggle(); mute(); }; mute();
$("fast").onclick = () => { if (!$("ask").hidden || !$("card").hidden) return; skip = !skip; $("fast").classList.toggle("on", skip); if (skip) { fire(); setTimeout(fire, 0); } };
$("book").onclick = async () => { const v = await book(); if (v !== "home" && v !== "load") return; const f = tapped; run++; f?.(); leave(); if (v === "home") return home(); wipe(); resume(); };
home();
