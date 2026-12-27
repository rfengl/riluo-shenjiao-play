// 修炼与战斗。
// 一回合各出一招：刚克巧，巧克柔，柔克刚。内力用来使练过的招式；看准三次攒满「同心」，可以两个人一起使合击，
// 合击有反震，要当场决定谁来接。打出去的力气看 武力 × 好感 跟对手差多少；打得好能赢强一点的人，差太远还是打不过。
const BEAT = { g: "a", t: "g", a: "t" }, TY = { a: "刚", g: "柔", t: "巧" }, HOWTO = "刚克巧，巧克柔，柔克刚。先看他的架势，再出手。";
const EF = { 破: "打中以后，他下一招一定露破绽", 气: "打中回两点内力", 血: "打中回一口气血", 毒: "打中以后，他接下来三招一直掉血", 封: "打中以后，他下一招打不重", 连: "看准了能连打两下", 险: "打得很重，自己也会受伤", 稳: "被克也不吃亏", 看: "打中以后，看得清他后面两招" };
const SHORT = { 破: "露破绽", 气: "回内力", 血: "回气血", 毒: "中毒", 封: "封招", 连: "连打", 险: "搏命", 稳: "站得稳", 看: "看破" };
const LV = { 基础: [1, 1.25, 2], 中阶: [2, 1.55, 3], 高阶: [3, 1.85, 4], 顶级: [4, 2.3, 5], 杂: [0, 1, 2] };   // 要几点内力、多重、练一次得多少心得
// 每位圣女：兵器、三种打法、合击；每种打法各有打中、落空时说的话
const MOVES = {
  y: { arm: "豆腐板", a: ["抡起豆腐板拍过去", "打到了？……他站着没动，是不是死了？", "我打的是柱子，柱子比较硬。"], g: ["躲到豆腐板后面", "这块板用了三代，没有破过。", "他绕到后面来了，后面没有板。"], t: ["请他先看一下地上", "地上真的有台阶，我没有骗他。", "他没有看。他怎么都不看路的。"], x: ["石磨压顶", "对不起，这一下收不住。"] },
  g: { arm: "银针", a: ["三根针一起出手", "手麻了吧。再过一会儿是脚。", "针躲得掉，账躲不掉，我记下了。"], g: ["往地上撒一圈粉", "你踩到了。慢慢蹲下，不要跑。", "风往我这边吹。……你不要笑。"], t: ["替他把一把脉", "你肝火太旺，坐下。", "脉象很好，好得让人生气。"], x: ["十年总账", "欠的都在这一页，今天结清。"] },
  r: { arm: "木棍", a: ["一棍打过去", "谁要打你，是你自己站在那里。", "我故意打偏的。"], g: ["把棍子横过来挡", "就这点力气？", "手没有麻。你不要看我的手。"], t: ["转身就走", "谁说我要走了？", "你怎么不追？你应该追的。"], x: ["顺路十八棍", "我就是路过，顺便打你。"] },
  b: { arm: "长袖", a: ["甩出长袖", "……中了。", "他刚才还站在这里。"], g: ["站着不动，等他打完", "你打完了。轮到我。", "我以为你打完了。"], t: ["话说到一半停下来", "他在等我说完。", "他不想听。大家都不想听。"], x: ["慢半拍流云袖", "这一下，是还你第一招的。"] },
  c: { arm: "铜锣", a: ["把铜锣甩过去", "中了。麻烦大家鼓个掌。", "谁帮我捡一下，砸到花盆要赔的。"], g: ["举起铜锣挡着", "这一声好听，再来一下。", "震到我自己了，你等一下。"], t: ["跟他聊起天来", "你也是属马的？我不是，骗你的。", "啊，你真的认识我二舅。那不好意思打你了。"], x: ["开席大锣", "各位，开席了，全体起立。"] },
  p: { arm: "长剑", a: ["一剑刺出去", "第一招，中。", "偏了半寸。晚上加练。"], g: ["横剑挡住", "你的力气用错地方了。", "太重了。……我没有事。"], t: ["假装出右手", "这招练了三个月，练的时候很不好意思。", "我不会骗人。看得出来吗？"], x: ["时辰剑", "午时三刻，刚刚好。"] },
  d: { arm: "油纸伞", a: ["用伞轻轻一推", "不好意思，推得重了一点。", "对不起，我应该先说一声再推。"], g: ["把伞撑开", "请小心，伞骨有点尖。", "伞破了。没关系，我会补。"], t: ["请他坐一会儿", "您坐稳了吗？地上那根绳子是我放的。", "他说他不累，那我等一下再问。"], x: ["有借有还伞", "您的力气，还给您。"] },
  n: { arm: "骰子暗器", a: ["一把骰子撒过去", "六点。你今天出门没看日子。", "一点？这骰子谁灌的铅？"], g: ["把随从推到前面挡", "他挨打关我什么事？……喂，谁准你真打的。", "你怎么这么不经打。"], t: ["跟他赌这一招", "你押的左边。我说过押左边吗？", "他不赌。跟不赌的人没话说。"], x: ["通杀", "庄家通吃。他是我的人，只有我能动。"] },
};
// 对手：tip 是他的脾气（开打前看得到），a g t 是三种架势露出来的样子
const TELL = {
  凤天薇: { tip: "她按表出招，三招一轮，顺序不会变。", a: ["凤天薇把剑举过头顶，往前踏了一大步。", "凤天薇：下一招直刺。我先告诉你，免得说我不公平。"], g: ["凤天薇把剑横在身前，脚下一寸都不动。", "凤天薇：你先请。我排了半炷香等你。"], t: ["凤天薇一直看着你们左边，看得很刻意。", "凤天薇的耳朵红了。她每次要骗人就这样。"] },
  陆小樱: { tip: "她越挨打越急，一急就往前冲。", a: ["陆小樱抡起棍子冲过来，一边冲一边骂。", "陆小樱：我数到三。一。……不数了！"], g: ["陆小樱把棍子往地上一插，叉着腰站在后面。", "陆小樱：来啊，你先来。我才不先打。"], t: ["陆小樱：我脚有点痛。……看什么看，是真的。", "陆小樱把棍子藏到背后，抬头看天。"] },
  秋小芸: { tip: "她一怕就先出手，头一下最重，要接得住。", a: ["秋小芸闭上眼睛，拳头已经举起来了。", "一片叶子落在秋小芸肩膀上，她整个人绷紧了。"], g: ["秋小芸缩在豆腐板后面，只露出头顶。", "秋小芸：你先打好不好？我准备好了再叫你。"], t: ["秋小芸：你后面有人叫你。……我没有骗你，真的。", "秋小芸手里抓着一把豆渣，看见你在看，赶快藏起来。"] },
  沐湘澄: { tip: "她跟谁都能聊，被她得手一次，你们就少一点内力。", a: ["沐湘澄：接好啦！铜锣已经在她手上转起来了。", "沐湘澄卷起袖子，叫台下的人帮她数一二三。"], g: ["沐湘澄把铜锣举在面前，只露出两只眼睛。", "沐湘澄：等一下，我喝口水。她站到锣后面去了。"], t: ["沐湘澄：你鞋带掉了。她说完自己先笑了。", "沐湘澄捂着嘴，整张脸都在憋。"] },
  熊正义: { tip: "他每一掌都收着两分力，像是不太想赢。", a: ["熊正义大喝一声，披风往后一甩，冲了过来。", "熊正义：看掌！他先喊了一声才动。"], g: ["熊正义两只手挡在胸口，站住了。", "熊正义：不急，我先看看你们怎么打。"], t: ["熊正义一边退，一边拿眼睛看你们脚下的石板。", "熊正义：你们教主来了？他说得很大声，自己不敢看你。"] },
  熊正气: { tip: "他腿上有旧伤。前四招最凶，撑过去就好打了。", a: ["熊正气把刀抡圆了，肩膀一高一低地冲过来。", "熊正气：少唠叨！他一刀当头劈下来。"], g: ["熊正气把刀竖在面前，像一扇门。", "熊正气：年轻人先请。我腿不好，不赶这一步。"], t: ["熊正气弯腰揉膝盖，眼睛却从胳膊底下看着你。", "熊正气：我老了，打不动了。他说得特别大声。"] },
  铁头和尚: { tip: "他的头真的是铁的，跟他硬碰硬要打折扣。", a: ["铁头和尚低下头，脚在地上刨了两下。", "铁头和尚：阿弥陀佛。光头对准你们冲过来了。"], g: ["铁头和尚扎好马步，拍拍自己的头：来，打这里。", "铁头和尚坐下来念经，念得一动也不动。"], t: ["铁头和尚：贫僧忽然想起一个笑话。他自己先笑了。", "铁头和尚把一只手背在身后，说他没有背着手。"] },
  灭灯师太: { tip: "每三招她吹灭一次灯，那一招看不清。", a: ["灭灯师太把拂尘一抖，照着脸就抽过来了。", "灭灯师太：灯不灭，贫尼不走。她往前踏了三步。"], g: ["灭灯师太把袖子裹紧，站在原地护着蜡烛头。", "灭灯师太闭上眼睛：贫尼不急，你们慢慢费力气。"], t: ["灭灯师太的袖子动了一下，边上的灯暗了一盏。", "灭灯师太：施主，你身后有人。她的眼睛没有跟着看过去。"] },
  灰衣人: { tip: "他不说话，常常看不出他要做什么。", a: ["灰衣人往前压了一步，剑尖对着你的喉咙。", "灰衣人的脚后跟抬了起来。"], g: ["灰衣人把剑横在身前，等着。", "灰衣人退了半步，背靠着墙。"], t: ["灰衣人的左手不见了。", "灰衣人看了一眼你身后，那里没有人。"] },
};
TELL.柳叶青 = { tip: "被她得手一次，接下来三招会一直掉气血。", a: ["柳叶青两根手指夹着针，已经在找地方了。", "柳叶青：站好，不要动，歪了会更疼。"], g: ["柳叶青往自己脚边撒了一圈粉，站在圈子里喝茶。", "柳叶青：你过来啊。踩到什么算什么。"], t: ["柳叶青笑得很客气。她平时不这样笑。", "柳叶青：你脸色不太好，手给我看看。"] };
TELL.水若兰 = { tip: "她出手慢，可是每一下都算好了，重一点。", a: ["水若兰的长袖慢慢抬了起来。", "水若兰：……我要打了。她说的是现在。"], g: ["水若兰站着，像在等一锅水开。", "水若兰：你先。……我想好了再说。"], t: ["水若兰：其实……她停在这里，不往下说了。", "水若兰看着你的左脚，看了很久。你忍不住也低头去看。"] };
const DIM = ["他站在暗处，看不清要做什么。", "他没有动，也没有露出架势。"];
// 你自己不用兵器，开年时选一门学；一场能上去一次
const ARTS = {
  palm: { n: "掌法", ty: "g", d: "他冲过来，你就推回去。", tip: "柔，专接猛冲的人", hit: ["上前推他一掌", "你一掌推出去，他自己的力气全撞回去了。", "他站着没动，你推了半天，像在推墙。"] },
  fist: { n: "拳法", ty: "a", d: "想那么多干嘛，先打再说。", tip: "刚，专打使诈的人", hit: ["上前打他一拳", "他还在想怎么骗人，你的拳头已经到了。", "你的拳头打在他胳膊上，手肿了。"] },
  finger: { n: "指法", ty: "t", d: "再硬的壳都有一条缝。", tip: "巧，专破死守的人", hit: ["上前点他一指", "你从缝里点进去，他半边身子都麻了。", "你点到了骨头，蹲下去捂着手指。"] },
  kick: { n: "腿法", ty: "", d: "踢得到，踢完还能退回来。", tip: "什么架势都不怕，就是没那么重", hit: ["上前踢他一脚", "你踢了他一脚，等他低头看，你已经退回来了。", ""] },
};
async function learn() {
  const id = run; clear(); scene(LINE[S.line].bg); $("box").hidden = true;
  const v = await card("yards", `<div class="pane"><header><h1>你想学哪一门？</h1><p>左护法抱来四本书：「随从站在圣女身后，也要会一点。兵器没有多的，用手用脚吧。」</p></header><div class="girls arts">${Object.entries(ARTS).map(([k, a]) => `<button type="button" class="btn-art" data-go="${k}"><img src="${pic(SIZE["hero_" + k] ? "hero_" + k : "hero_fight")}" alt=""><b>${a.n}</b><span>${a.d}</span><em>${a.tip}</em></button>`).join("")}</div><p class="tip">打斗的时候，你可以自己上去一次。平时练的武功，也会变成你们能用的招式。</p></div>`);
  live(id); if (!ARTS[v]) throw new Quit(); S.art = v; save();
}

// ---- 修炼：心得攒够了就进一重，每一重自己选往哪边走 ----
const NEED = [2, 5, 9, 13, 18, 23, 29, 35, 42], CN = "一二三四五六七八九".split("");
const MAI = [
  { n: "剑在她手", d: "让她打得更好", l: ["内力多两点，开场多一点", "所有招式重一成", "合击重三成"] },
  { n: "我在她身后", d: "你替她多接一点", l: ["气血多两成", "合击的反震少一半", "气血快见底的时候，你挡下那一招（一场一次）"] },
  { n: "看着同一个人", d: "两个人想到一块去", l: ["看得出对手的架势是刚是柔是巧", "开场「同心」就有一格", "头一次看错，不吃亏"] },
];
const realm = () => NEED.filter(n => S.xin >= n).length, spare = () => realm() - S.mai.reduce((a, b) => a + b, 0), has = (i, n) => S.mai[i] >= n;
const learnt = () => S.used.filter(k => k[1] === "k" && SC[k]?.fx.ty), nameOf = k => SC[k].t.replace(/^练功：/, "").replace(/[《》]/g, "");
const deck = () => { const l = learnt(), e = S.eq.filter(k => l.includes(k)); if (e.length) return e.slice(0, 3); const v = k => LV[SC[k].fx.lv][1], r = [...l].sort((a, b) => v(b) - v(a)), out = []; for (const t of "agt") { const k = r.find(k => SC[k].fx.ty === t); if (k) out.push(k); } return out.slice(0, 3); };
const xinUp = n => { const a = realm(); S.xin += n; return realm() > a; };
const node = (i, buy) => { const m = MAI[i], n = S.mai[i]; return `${buy ? `<button type="button" class="btn-art mai" data-go="${i}" ${n > 2 ? "disabled" : ""}>` : `<div class="mai">`}<b>${m.n}</b><small>${m.d}</small>${m.l.map((t, j) => `<span class="${j < n ? "on" : j === n && buy ? "next" : ""}">${t}</span>`).join("")}${buy ? "</button>" : "</div>"}`; };
async function advance() {
  while (spare() > 0) {
    const id = run, k = S.mai.reduce((a, b) => a + b, 0); Sound.play("cure");
    const v = await card("yards", `<div class="pane"><header><h1>日落心法，第${CN[k]}重</h1><p>你们一起练的功夫又进了一重。往哪边走，自己选。</p></header><div class="maiq">${[0, 1, 2].map(i => node(i, true)).join("")}</div><p class="tip">九重不一定都走得完。每年都有人只顾着自己变强。</p></div>`);
    live(id); if (!MAI[v]) throw new Quit(); S.mai[v]++; save();
  }
}
const skillRow = k => { const x = SC[k].fx, on = deck().includes(k); return `<button type="button" class="skill ${on ? "on" : ""}" data-eq="${k}"><i class="ty ${x.ty}">${TY[x.ty]}</i><b>${esc(nameOf(k))}</b><small>内力 ${LV[x.lv][0]}</small><span>${EF[x.ef] || ""}${x.fit === "相冲" ? "。跟她相冲，用一次伤自己一点" : /相合|专属/.test(x.fit) ? "。跟她合得来，看准了多一格同心" : ""}</span></button>`; };
function trainHtml() {
  const r = realm(), l = learnt();
  return `<p class="tip">日落心法 <b>${r ? "第" + CN[r - 1] + "重" : "还没入门"}</b>　心得 ${S.xin}${r < 9 ? `，再攒 ${NEED[r] - S.xin} 点进下一重` : "，九重都通了"}</p><div class="maiq">${[0, 1, 2].map(i => node(i)).join("")}</div><h3>带上场的招式（最多三门，点一下换）</h3><div class="skills">${l.map(skillRow).join("") || "<p>还没有。空闲的时候去练功。</p>"}</div><p>练功、打斗、切磋都会得心得。${HOWTO}</p>`;
}
const swap = k => { let e = deck(); e = e.includes(k) ? e.filter(x => x !== k) : [...e, k].slice(-3); if (e.length) S.eq = e; const r = lastRun(); if (r) write("rl_run", { ...r, eq: S.eq }); };

// 切磋：一个月一次，找别院的圣女过几招，强弱跟你们差不多
const SPAR = { y: "秋小芸说只打一下。她说这句话的时候，已经站到了出口旁边。", g: "柳叶青把银针一根一根排在桌上，问你们哪里不怕疼。", r: "陆小樱说她刚好路过。她手里拿着两根棍子。", b: "水若兰想了很久，点了点头。原来你是昨天问的。", c: "沐湘澄已经摆好了椅子，还叫来了二十个人看。", p: "凤天薇翻了翻时辰表：「可以。你们有一炷香。」" };
const sparWho = () => YARDS.filter(p => p !== S.line && SPAR[p] && !S.used.includes("spar" + p));
async function spar() {
  const id = run, l = sparWho().slice(0).sort(() => Math.random() - .5).slice(0, 3); $("card").hidden = true;
  const p = await card("yards", `<div class="pane"><header><h1>找谁切磋？</h1><p>点到为止。打赢打输都长心得，也长一点武力。</p></header><div class="girls">${l.map(p => `<button type="button" data-go="${p}" data-line="${p}"><img src="${pic(poseOf(LINE[p].img, "a"))}" alt=""><b>${LINE[p].n}</b><span>${TELL[LINE[p].n].tip}</span></button>`).join("")}</div><div class="row"><button class="btn alt" data-go="no">算了</button></div></div>`);
  live(id); if (p === "no") return false; if (!SPAR[p]) throw new Quit();
  S.used.push("spar" + p); (S.sp ??= []).push(S.m); S.n++; scene("ring" + (S.m > 10 ? " snow" : S.m > 8 ? " leaf" : "")); hud(); await say(["", SPAR[p], LINE[p].img]);
  const f = Math.max(150, Math.round(S.w * S.h * (.95 + Math.random() * .25))), won = await fight([f, LINE[p].n, LINE[p].img], f, false, false, true); $("box").hidden = true;
  apply({ w: won ? 5 : 3 }); return true;
}

// ---- 打 ----
const poseOf = (g, k) => SIZE[`${g}_${k}`] ? `${g}_${k}` : k === "h" ? (SIZE[g + "_shock"] ? g + "_shock" : SIZE[g + "_scared"] ? g + "_scared" : g) : SIZE[g + "_fight"] ? g + "_fight" : g;
const OUT = 12.5, IN = 16;   // 势均力敌、不克也不被克时，一招打掉对方、自己各百分之几
async function fight([base0, name, img], foe, last, night, friendly) {
  const id = run, W = Math.floor(S.w), H = Math.floor(S.h), rec = last ? S.f.filter(x => x.startsWith("荐:")).map(x => x.slice(2)) : [], f = Math.max(1, foe - rec.length * REC), r = Math.max(.15, Math.min(3, S.w * S.h / f));
  skip = false; $("box").hidden = true; const was = tune; setTune("tense"); Sound.play("gong");
  const who = S.line === "d" && night ? "n" : S.line, M = MOVES[who], her = who === "n" ? "琉璃紫" : LINE[S.line].n, g = who === "n" ? "zi" : girlOf(), gi = k => who === "n" && !SIZE["zi_" + k] ? poseOf("duo", k) : poseOf(g, k), foeb = base(img), T = TELL[name] || TELL.熊正义;
  const art = ARTS[S.art] || ARTS.kick, artImg = SIZE["hero_" + S.art] ? "hero_" + S.art : "hero_fight", c = $("card"), D = deck();
  const top = 100 + (has(1, 1) ? 20 : 0), cap = 6 + (has(0, 1) ? 2 : 0); let me = top, he = 100, qi = 2 + (has(0, 1) ? 1 : 0), heart = has(2, 2) ? 1 : 0, me1 = true, guard = has(1, 3), calm = has(2, 3), owe = 0;
  let open = false, seal = 0, venom = 0, ache = 0, clear2 = 0, prev = "", hit = false;
  const ta = /凤天薇|陆小樱|秋小芸|沐湘澄|柳叶青|水若兰|灭灯师太/.test(name) ? s => s.replace(/他/g, "她") : s => s;
  c.className = "vs"; c.style.setProperty("--bg", `url("${new URL(pic("bg_" + (bgNow.split(" ")[0] || "ring")), location.href)}")`); c.hidden = false; delete c.dataset.st;
  c.innerHTML = `<div class="ring"><div class="side a"><img src="${pic(gi("a"))}" alt=""><b>${her}<small>${M.arm}</small></b><div class="hp"><u></u></div><p><strong></strong><span class="qi"></span><span class="tx"></span></p></div><div class="mid"><i></i><span>打！</span></div><div class="side b"><img src="${pic(poseOf(foeb, "a"))}" alt=""><b>${esc(name)}</b><div class="hp"><u></u></div><p><strong></strong><span>${base0 - f > 1 ? `本来 ${base0}，让了 ${base0 - f}` : friendly ? "点到为止" : "没有要让你们的意思"}</span></p></div></div><div class="say"></div><div class="mvs"></div>`;
  const say = c.querySelector(".say"), [A, B] = c.querySelectorAll(".side"), mvs = c.querySelector(".mvs"), mid = c.querySelector(".mid span"), face = (s, n) => { s.querySelector("img").src = pic(n); };
  const draw = () => {
    A.querySelector("strong").textContent = "气血 " + Math.max(0, Math.ceil(me)); A.querySelector("u").style.width = Math.max(0, me / top * 100) + "%"; B.querySelector("strong").textContent = Math.max(0, Math.ceil(f * he / 100)); B.querySelector("u").style.width = Math.max(0, he) + "%";
    A.querySelector(".qi").textContent = `内力 ${qi}/${cap}`; A.querySelector(".tx").innerHTML = "同心 " + [0, 1, 2].map(i => `<i class="${i < heart ? "on" : ""}"></i>`).join(""); B.classList.toggle("venom", venom > 0);
  };
  const pop = (s, n) => { if (Math.round(n) < 1) return; const e = document.createElement("em"); e.className = "dmg"; e.textContent = "-" + Math.round(n); s.append(e); setTimeout(() => e.remove(), 900); };
  const press = html => new Promise(ok => { mvs.innerHTML = html; mvs.querySelectorAll("button").forEach(b => { b.onclick = () => { Sound.play("pick"); ok(b.dataset.m); }; }); leave = () => ok(""); });
  for (const n of ["a", "g", "t", "h"]) for (const s of [gi(n), poseOf(foeb, n)]) new Image().src = pic(s);
  draw(); say.innerHTML = `<b>${esc(name)}</b>${ta(T.tip)}${rec.length ? `<span>举荐：${rec.map(esc).join("、")}</span>` : ""}<span>你们 武力 ${W} × 好感 ${H} ＝ ${W * H}，${ta("他")} ${f}</span><span>${HOWTO}</span>`;
  const auto = await press(`<button class="btn" type="button" data-m="go">开打</button><button class="btn alt" type="button" data-m="auto">不想打，直接看结果</button>`) === "auto"; live(id);
  let won = S.w * S.h >= f;
  if (!auto) {
    const cyc = ["a", "g", "t"].sort(() => Math.random() - .5), told = {}; let fog = { 灰衣人: .5, 灭灯师太: 0 }[name] ?? (friendly || S.m < 8 ? 0 : S.m < 11 ? .15 : .25);
    const next = i => name === "凤天薇" ? cyc[i % 3] : name === "秋小芸" && !i ? "a" : name === "陆小樱" && hit && Math.random() < .7 ? "a" : (l => l[Math.floor(Math.random() * l.length)])(["a", "g", "t"].filter(x => x !== prev || Math.random() < .35));
    let i = 0; const plan = []; const at = n => { while (plan.length <= n) { plan.push(name === "陆小樱" && hit && plan.length === n ? next(n) : next(plan.length)); prev = plan.at(-1); } return plan[n]; };
    for (; i < 14 && me > 0 && he > 0; i++) {
      const st = at(i), k = told[st] = told[st] === undefined ? Math.floor(Math.random() * 2) : 1 - told[st], dim = (name === "灭灯师太" ? i % 3 === 2 : Math.random() < fog) && !clear2 && !open, heavy = i % 4 === 3 && !friendly, shown = !dim && (has(2, 1) || clear2 > 0) || dim && has(2, 1);
      c.classList.remove("clash", "good", "bad", "mine"); mid.textContent = "第" + (i < 9 ? CN[i] : i === 9 ? "十" : "十" + CN[i - 10]) + "招"; face(A, gi("a")); face(B, poseOf(foeb, dim ? "a" : st)); c.dataset.st = st;
      say.innerHTML = `${shown ? `<i class="ty ${st}">${TY[st]}</i>` : ""}<span>${open ? ta("他露出了一个破绽，出什么都打得中。") : ta(dim ? (shown ? "他站在暗处，可是你们都看出来了。" : DIM[i % 2]) : T[st][k])}</span>${heavy ? `<span class="hv">${ta("他深吸了一口气，这一招会很重。")}</span>` : ""}`;
      const bt = n => `<button class="btn mv" type="button" data-m="${n}"><small class="ty ${n}">${TY[n]}</small>${ta(M[n][0])}</button>`, sk = k => { const x = SC[k].fx, q = LV[x.lv][0]; return `<button class="btn mv sk" type="button" data-m="${k}" ${q > qi ? "disabled" : ""} title="${EF[x.ef]}"><small class="ty ${x.ty}">${TY[x.ty]}</small>${esc(nameOf(k))}<em>内力 ${q}　${SHORT[x.ef]}</em></button>`; };
      const m = await press(["a", "g", "t"].map(bt).join("") + D.map(sk).join("") + (me1 ? `<button class="btn mv me1" type="button" data-m="me"><small>${TY[art.ty] || "你"}</small>你${ta(art.hit[0])}</button>` : "") + (heart > 2 ? `<button class="btn mv x" type="button" data-m="x"><small>合击</small>${M.x[0]}</button>` : "")); live(id);
      const mine = m === "me", ult = m === "x", s = SC[m]?.fx, ty = ult ? "" : mine ? art.ty : s ? s.ty : m;
      let res = ult || open ? 1 : !ty ? .5 : BEAT[ty] === st ? 1 : BEAT[st] === ty ? -1 : 0, note = ""; open = false;
      if (res < 0 && s?.ef === "稳") { res = 0; note = "这一招站得稳，没有吃亏。"; } if (res < 0 && calm) { calm = false; res = 0; note = "她看了你一眼，两个人一起退了半步，没有吃亏。"; }
      const good = res > 0; hit = good;
      let out = OUT * r * (ult ? 2.9 * (has(0, 3) ? 1.3 : 1) : res === 1 ? 1.5 : res === .5 ? 1.2 : res ? .4 : .8) * (mine ? 1.35 : s ? LV[s.lv][1] : 1) * (has(0, 2) ? 1.1 : 1), take = IN / r * (ult ? 0 : res === 1 ? .3 : res === .5 ? .5 : res ? 1.4 : .8);
      if (s?.ef === "连" && good) out *= 1.35; if (s?.ef === "险") { out *= 1.35; take += 7; } if (name === "铁头和尚" && ty === "a") out *= .7;
      take *= name === "熊正义" ? .85 : name === "熊正气" ? (i < 4 ? 1.15 : .7) : name === "秋小芸" && st === "a" ? 1.3 : name === "灰衣人" ? 1.1 : name === "水若兰" ? 1.12 : 1; if (ache) { take += 4; ache--; } if (name === "柳叶青" && res < 0) ache = 3; if (heavy && res < 1 && !ult) take *= 1.7; if (seal) { take *= .4; seal--; } if (s?.fit === "相冲") take += 3; if (clear2) clear2--;
      if (mine) me1 = false; if (ult) heart = 0; else if (good) heart = Math.min(3, heart + 1 + (/相合|专属/.test(s?.fit || "") ? 1 : 0)); if (s) qi -= LV[s.lv][0]; qi = Math.min(cap, qi + 1); if (name === "沐湘澄" && res < 0) qi = Math.max(0, qi - 1);
      if (s && res >= 0) { if (s.ef === "破") open = true; if (s.ef === "气") qi = Math.min(cap, qi + 2); if (s.ef === "血") me = Math.min(top, me + 13); if (s.ef === "封") seal = 1; if (s.ef === "看") clear2 = 2; if (s.ef === "毒") venom = 3; }
      if (guard && me - take <= 0 && me > 0) { guard = false; take = 0; note = "眼看接不住了，你站到她前面，替她挡下了这一招。"; }
      mvs.innerHTML = ""; face(A, mine ? artImg : gi(ult ? "a" : ty)); c.classList.toggle("mine", mine); void c.offsetWidth; c.classList.add("clash"); if (ult) c.classList.add("ult"); Sound.play(good ? "ko" : "clash"); await sleep(360); live(id);
      const v = venom && !(s?.ef === "毒") ? 5 * Math.min(1.5, r) : 0; if (v) venom--; he -= out + v; me -= take; draw(); pop(B, f * (out + v) / 100); pop(A, take);
      face(res < 0 ? A : B, res < 0 ? (mine ? (SIZE.hero_h2 ? "hero_h2" : "hero_hurt") : gi("h")) : good ? poseOf(foeb, "h") : poseOf(foeb, st)); c.classList.add(good ? "good" : res < 0 ? "bad" : "even"); if (res) shake(); mid.textContent = ult ? "合！" : good ? "中！" : res < 0 ? "糟！" : "平手";
      const line = ult ? M.x[1] : mine ? art.hit[res < 0 ? 2 : 1] : s ? SC[m][res < 0 ? "off" : "hit"] : M[m][res < 0 ? 2 : 1]; say.innerHTML = note ? `<span>${note}</span>` : res === 0 ? "<span>两边撞在一起，谁也没占到便宜。</span>" : mine || (s && !/^[我你]/.test(line)) ? `<span>${ta(line || "")}</span>` : `<b>${her}</b>${ta(line || "")}`;
      if (ult && he > 0) {                                                    // 反震谁来接
        const back = 18 * (has(1, 2) ? .5 : 1), a = await press(`<button class="btn mv" type="button" data-m="i"><small>反震</small>我来接<em>气血 -${Math.round(back)}</em></button><button class="btn mv" type="button" data-m="half" ${S.h < 40 ? "disabled" : ""}><small>反震</small>一人一半<em>${S.h < 40 ? "她还信不过你（好感 40）" : "气血 -" + Math.round(back / 2)}</em></button><button class="btn mv" type="button" data-m="her"><small>反震</small>让她自己接<em>气血不变，她会记得</em></button>`); live(id);
        if (a === "her") { owe += 2; say.innerHTML = `<b>${her}</b>没有事。`; } else { me = Math.max(1, me - (a === "i" ? back : back / 2)); say.innerHTML = a === "i" ? "<span>力气从她背上撞过来，你往后滑了三步，没有松手。</span>" : "<span>你们一起退了一步，站住了。</span>"; } draw();
      }
      if (me > 0 && he > 0) { if (FAST) await sleep(ult ? 700 : 450); live(id); await press(`<button class="btn" type="button">下一招</button>`); live(id); } c.classList.remove("ult", "even");
    }
    won = he <= 0 || (me > 0 && he < me / top * 100);
  }
  c.classList.remove("clash", "good", "bad", "mine"); void c.offsetWidth; c.classList.add("clash"); face(A, gi("a")); face(B, poseOf(foeb, "a")); if (won) he = Math.min(he, 0); else me = Math.min(me, 0); draw(); Sound.play("ko"); await sleep(360); live(id);
  face(won ? B : A, won ? poseOf(foeb, "h") : gi("h")); shake(); c.classList.add(won ? "won" : "lost"); Sound.play(won ? "cure" : "sane"); mid.textContent = won ? "赢！" : "输";
  const up = xinUp(won ? 3 : 2); say.innerHTML = `<span>${won ? "你们赢了。" : S.w * S.h < f * .6 ? "差得还远。" : "差一点点。"}心得 +${won ? 3 : 2}${up ? "，心法可以再进一重了" : ""}。</span>`;
  await press(`<button class="btn" type="button">${won ? "收手" : "扶她起来"}</button>`); c.hidden = true; live(id); if (owe) apply({ h: -owe }); setTune(was); return won;
}
