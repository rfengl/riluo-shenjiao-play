// 打架：三回合。先看对手的架势（猛攻 a / 死守 g / 使诈 t），再选自己怎么打。
// 守 克 猛攻，诈 克 死守，攻 克 使诈。看对 +8%，看反 -8%，其余不加不减；绝招一场一次，一定中。
const BEAT = { g: "a", t: "g", a: "t" }, HOWTO = "他要猛冲，你就守；他躲着不动，你就使诈；他想使诈，你就抢先打。";
// 每位圣女：兵器、三种打法、绝招（好感 40 才肯听你喊）；每种打法各有打中、落空时说的话
const MOVES = {
  y: { arm: "豆腐板", a: ["闭着眼睛拍过去", "啊——！……打到了吗？", "我、我打的是柱子吗？"], g: ["躲到豆腐板后面", "板子没破！我家的板子最结实了！", "你怎么绕到后面来了！"], t: ["指着他后面说有鬼", "他真的回头了！", "真、真的有鬼吗？在哪里？"], x: ["石磨压顶", "对不起对不起对不起！"] },
  g: { arm: "银针和毒粉", a: ["三根针一起出手", "手麻了吧？再过一会儿是脚。", "躲得掉针，躲不掉账。我记下了。"], g: ["往地上撒一圈粉", "你踩到了。慢慢蹲下，对，不要跑。", "风往我这边吹……你别笑。"], t: ["请他喝杯茶", "真的喝了？你娘没教过你吗？", "不喝算了，我自己喝。……哦，拿错杯了。"], x: ["十年总账", "这一格叫「见面礼」，送你了。"] },
  r: { arm: "木棍", a: ["一棍打过去", "看见没有！我随便打的！", "我故意打偏的！你管我！"], g: ["把棍子横过来挡", "就这点力气？", "手……手才没有麻！"], t: ["假装要走", "谁要走了！看棍！", "你怎么不追啊！你追一下啊！"], x: ["顺路十八棍", "我就是路过！顺便打你！"] },
  b: { arm: "长袖", a: ["甩出长袖", "……中了。", "……他刚才还站在这里。"], g: ["站着不动，等他打完", "你打完了吗？……轮到我了。", "我以为……你打完了。"], t: ["话说到一半停下来", "他在等我说完。", "你不想知道……后面是什么吗？"], x: ["慢半拍流云袖", "这一下……是还你第一招的。"] },
  c: { arm: "铜锣", a: ["把铜锣甩过去", "中啦！大家鼓掌！", "哎哎哎，谁帮我捡一下！"], g: ["举起铜锣挡着", "当——！好听吧？", "震到我自己了，等一下，等一下。"], t: ["跟他聊起天来", "你家也是做豆腐的？哈，骗你的！", "啊你真的认识我二舅啊？那不好意思打你了。"], x: ["开席大锣", "开饭啦——！全体起立！"] },
  p: { arm: "长剑", a: ["一剑刺出去", "第一招，中。", "偏了半寸。……我回去加练。"], g: ["横剑挡住", "你的力气用错地方了。", "太重了。……我没有事。"], t: ["假装出右手", "这招我练了三个月，练的时候很不好意思。", "我不会骗人。……看得出来吗？"], x: ["时辰剑", "午时三刻。刚刚好。"] },
  d: { arm: "油纸伞", a: ["用伞轻轻一推", "不好意思，推得重了一点。", "对不起，我先说一声再推好了。"], g: ["把伞撑开", "请小心，伞骨有点尖。", "伞破了……没关系，我会补。"], t: ["问他累不累", "你坐一下吧。……不好意思，地上是我放的绳子。", "他说他不累，那我再问一次。"], x: ["有借有还伞", "您的力气，还给您。谢谢。"] },
  n: { arm: "骰子暗器", a: ["一把骰子撒过去", "六点！你完了哈哈哈！", "一点？这骰子谁灌的！"], g: ["把你推到前面挡", "新来的挨打关我什么事？……喂，谁准你真打啊！", "你怎么这么不经打啊！"], t: ["在他鞋里放青蛙", "它叫小绿！你别踩它啊！", "小绿？小绿你跑哪儿去了？"], x: ["通杀", "庄家通吃！新来的是我的，只有我能打！"] },
};
// 对手的架势：看得懂他要干什么，就知道怎么应付
const TELL = {
  凤天薇: { a: ["凤天薇把剑举过头顶，往前踏了一大步。", "凤天薇：第三招，直刺。我先告诉你，免得说我不公平。"], g: ["凤天薇把剑横在身前，脚下一寸都不动。", "凤天薇：你先请。我等得起，我排了半炷香。"], t: ["凤天薇一直看着你们左边，看得很刻意。", "凤天薇的耳朵红了。她每次要骗人就这样。"] },
  陆小樱: { a: ["陆小樱抡起棍子就冲过来了，一边冲一边骂。", "陆小樱：我数到三！一！……不数了！"], g: ["陆小樱把棍子往地上一插，叉着腰站在后面。", "陆小樱：来啊！你先来啊！我才不先打！"], t: ["陆小樱：哎哟，我脚好痛哦。……你看什么看，是真的！", "陆小樱把棍子藏在背后，吹起了口哨。"] },
  秋小芸: { a: ["秋小芸尖叫了一声，闭着眼睛冲过来了。", "一只虫子掉在秋小芸肩膀上。她的拳头举起来了。"], g: ["秋小芸缩成一团，整个人躲在豆腐板后面。", "秋小芸：你先打好不好？我、我准备好了再叫你。"], t: ["秋小芸：你、你后面有人叫你。……我没有骗你，真的。", "秋小芸手里抓着一把豆渣，看见你在看，赶快藏起来。"] },
  沐湘澄: { a: ["沐湘澄：接好啦！铜锣已经在她手上转起来了。", "沐湘澄卷起袖子，叫台下的人帮她数一二三。"], g: ["沐湘澄把铜锣举在面前，只露出两只眼睛。", "沐湘澄：等等等等，我喝口水！她躲到锣后面去了。"], t: ["沐湘澄：你鞋带掉了！她说完自己先笑了。", "沐湘澄捂着嘴，整张脸都在憋。"] },
  熊正义: { a: ["熊正义大喝一声，披风往后一甩，冲了过来。", "熊正义：女魔头！看掌！他已经跑到一半了。"], g: ["熊正义喘着气，两只手挡在胸口，不动了。", "熊正义：等一下，我先看看你们怎么打。"], t: ["熊正义一边打，一边偷偷用脚勾地上的绳子。", "熊正义：哎，你们教主来了！他自己不敢看你。"] },
  熊正气: { a: ["熊正气把刀抡圆了，肩膀一高一低地冲过来。", "熊正气：少啰嗦！他一刀当头劈下来。"], g: ["熊正气把刀竖在面前，像一扇门。", "熊正气：年轻人先请！我腰不好，等一下再动。"], t: ["熊正气弯腰揉膝盖，眼睛却从胳膊底下看着你。", "熊正气：我老了，打不动了。他说得特别大声。"] },
  铁头和尚: { a: ["铁头和尚低下头，脚在地上刨了两下。", "铁头和尚：阿弥陀佛！光头对准你们冲过来了。"], g: ["铁头和尚扎了个马步，拍拍自己的头：来，打这里！", "铁头和尚坐下来念经，念得一动也不动。"], t: ["铁头和尚：看，天上有只烧鸡！他自己先咽了口水。", "铁头和尚把一块砖塞进帽子里，以为没人看见。"] },
  灭灯师太: { a: ["灭灯师太把拂尘一抖，照着脸就抽过来了。", "灭灯师太：灯不灭，我不走！她往前冲了三步。"], g: ["灭灯师太把袖子裹紧，站在原地护着蜡烛头。", "灭灯师太闭上眼睛：贫尼不急，你们慢慢费力气。"], t: ["灭灯师太悄悄吹了一口气，边上的灯暗了一盏。", "灭灯师太：施主，你掉了一文钱。她把脚往旁边挪了挪。"] },
};
// 你自己不用兵器，开年时选一门学；一场能上去一次。beat = 克哪种架势（腿法谁也不克，但是从来不落空）
const ARTS = {
  palm: { n: "掌法", beat: "a", d: "他冲过来，你就推回去。", tip: "对猛冲的人最有用", hit: ["推开他", "你一掌推出去，他自己的力气全撞回去了。", "他站着没动，你推了半天，像在推墙。"] },
  fist: { n: "拳法", beat: "t", d: "想那么多干嘛，先打再说。", tip: "对使诈的人最有用", hit: ["直接一拳", "他还在想怎么骗人，你的拳头已经到了。", "你的拳头打在他胳膊上，手肿了。"] },
  finger: { n: "指法", beat: "g", d: "再硬的壳都有一条缝，戳进去就对了。", tip: "对躲着不动的人最有用", hit: ["戳他的腰", "你从缝里戳进去，他笑得站不直了。", "你戳到了骨头。你蹲下去捂着手指。"] },
  kick: { n: "腿法", beat: "", d: "跑得快，踢得到，踢完还能跑。", tip: "从来不会落空，就是没那么重", hit: ["踢一脚就跑", "你踢了他一脚，等他低头看，你已经跑回来了。", ""] },
};
async function learn() {
  const id = run; clear(); scene(LINE[S.line].bg); $("box").hidden = true;
  const v = await card("yards", `<div class="pane"><header><h1>你想学哪一门？</h1><p>左护法抱来四本书：「随从也要会一点。兵器没有多的，用手用脚吧。」</p></header><div class="girls arts">${Object.entries(ARTS).map(([k, a]) => `<button type="button" class="btn-art" data-go="${k}"><img src="${pic(SIZE["hero_" + k] ? "hero_" + k : "hero_fight")}" alt=""><b>${a.n}</b><span>${a.d}</span><em>${a.tip}</em></button>`).join("")}</div><p class="tip">打架的时候，你可以自己上去打一下，一场一次。</p></div>`);
  live(id); if (!ARTS[v]) throw new Quit(); S.art = v; save();
}
const poseOf = (g, k) => SIZE[`${g}_${k}`] ? `${g}_${k}` : k === "h" ? (SIZE[g + "_shock"] ? g + "_shock" : SIZE[g + "_scared"] ? g + "_scared" : g) : SIZE[g + "_fight"] ? g + "_fight" : g;
async function fight([base0, name, img], foe, last, night) {
  const id = run, W = Math.floor(S.w), H = Math.floor(S.h), real = S.w * S.h, rec = last ? S.f.filter(x => x.startsWith("荐:")).map(x => x.slice(2)) : [], f = Math.max(0, foe - rec.length * REC);
  skip = false; $("box").hidden = true; const was = tune; setTune("tense"); Sound.play("gong");
  const who = S.line === "d" && night ? "n" : S.line, M = MOVES[who], g = who === "n" ? "zi" : girlOf(), gi = k => who === "n" && !SIZE["zi_" + k] ? poseOf("duo", k) : poseOf(g, k), foeb = base(img), T = TELL[name] || TELL.熊正义;
  const art = ARTS[S.art] || ARTS.kick, artImg = SIZE["hero_" + S.art] ? "hero_" + S.art : "hero_fight"; let sum = 0, ult = S.h >= 40, me1 = true; const now = () => real * (1 + sum), top = Math.max(real * 1.38, base0, f), c = $("card"); c.className = "vs"; c.style.setProperty("--bg", `url("${new URL(pic("bg_" + (bgNow.split(" ")[0] || "ring")), location.href)}")`); c.hidden = false;
  c.innerHTML = `<div class="ring"><div class="side a"><img src="${pic(gi("a"))}" alt=""><b>${who === "n" ? "琉璃紫" : LINE[S.line].n}<small>${M.arm}</small></b><div class="hp"><u></u></div><p><strong>0</strong><span>武力 ${W} × 好感 ${H}</span></p></div><div class="mid"><i></i><span>打！</span></div><div class="side b"><img src="${pic(poseOf(foeb, "a"))}" alt=""><b>${esc(name)}</b><div class="hp"><u></u></div><p><strong>0</strong><span>${base0 - f > 0 ? `本来 ${base0}，让了 ${base0 - f}` : "没有要让你的意思"}</span></p></div></div><div class="say">${rec.length ? `举荐：${rec.map(esc).join("、")}` : HOWTO}</div><div class="mvs"></div>`;
  const say = c.querySelector(".say"), ta = /凤天薇|陆小樱|秋小芸|沐湘澄|灭灯师太/.test(name) ? s => s.replace(/他/g, "她") : s => s; say.textContent = ta(say.textContent);
  const [A, B] = c.querySelectorAll(".side"), mvs = c.querySelector(".mvs"), mid = c.querySelector(".mid span"), face = (s, n) => { s.querySelector("img").src = pic(n); };
  const put2 = (el, v) => { el.querySelector("strong").textContent = Math.floor(v); el.querySelector("u").style.width = v / top * 100 + "%"; };
  for (const n of ["a", "g", "t", "h"]) for (const s of [gi(n), poseOf(foeb, n)]) new Image().src = pic(s);
  const press = html => new Promise(r => { mvs.innerHTML = html; mvs.querySelectorAll("button").forEach(b => { b.onclick = () => { Sound.play("pick"); r(b.dataset.m); }; }); leave = () => r(""); });
  for (let i = 1; i <= 16; i++) { put2(A, real * i / 16); put2(B, f * i / 16); await sleep(34); live(id); }
  await press(`<button class="btn" type="button">开打</button>`); live(id);
  const seq = ["a", "g", "t"].sort(() => Math.random() - .5); if (Math.random() < .5) seq[2] = seq[0]; const told = {};
  for (let i = 0; i < 3; i++) {
    const st = seq[i], k = told[st] = told[st] === undefined ? Math.floor(Math.random() * 2) : 1 - told[st]; c.classList.remove("clash", "good", "bad"); mid.textContent = "第" + "一二三"[i] + "招"; face(A, gi("a")); face(B, poseOf(foeb, st)); say.textContent = T[st][k]; c.dataset.st = st;
    const m = await press(["a", "g", "t"].map(n => `<button class="btn mv" type="button" data-m="${n}"><small>${{ a: "攻", g: "守", t: "诈" }[n]}</small>${ta(M[n][0])}</button>`).join("") + (ult ? `<button class="btn mv x" type="button" data-m="x"><small>绝招</small>${M.x[0]}</button>` : "") + (me1 ? `<button class="btn mv me1" type="button" data-m="me"><small>你上·${art.n}</small>${ta(art.hit[0])}</button>` : "")); live(id);
    const mine = m === "me", res = mine ? (!art.beat ? 1 : art.beat === st ? 2 : -1) : m === "x" ? 2 : BEAT[m] === st ? 1 : BEAT[st] === m ? -1 : 0; if (m === "x") ult = false; if (mine) me1 = false; const old = now(); sum += mine ? (!art.beat ? .06 : [-.05, 0, 0, .13][res + 1]) : [-.08, 0, .08, .1][res + 1];
    mvs.innerHTML = ""; face(A, mine ? artImg : gi(m === "x" ? "a" : m)); c.classList.toggle("mine", mine); void c.offsetWidth; c.classList.add("clash"); if (m === "x") c.classList.add("ult"); Sound.play(res > 0 ? "ko" : "clash"); await sleep(360); live(id);
    face(res < 0 ? A : B, res < 0 ? (mine ? (SIZE.hero_h2 ? "hero_h2" : "hero_hurt") : gi("h")) : res > 0 ? poseOf(foeb, "h") : poseOf(foeb, st)); c.classList.add(res > 0 ? "good" : res < 0 ? "bad" : "even"); if (res) shake(); mid.textContent = ["糟！", "平手", "中！", mine ? "好！" : "绝！"][res + 1];
    say.innerHTML = mine ? `<b>你</b>${res > 0 ? ta(art.hit[1]) : res < 0 ? ta(art.hit[2]) : "两边撞在一起，谁也没占到便宜。"}` : `<b>${who === "n" ? "琉璃紫" : LINE[S.line].n}</b>${res > 0 ? ta(M[m][1]) : res < 0 ? ta(M[m][2]) : "两边撞在一起，谁也没占到便宜。"}`;
    for (let j = 1; j <= 8; j++) { put2(A, old + (now() - old) * j / 8); await sleep(30); live(id); }
    await press(`<button class="btn" type="button">${i < 2 ? "再来" : "最后一下"}</button>`); live(id); c.classList.remove("ult", "even");
  }
  const won = now() >= f; c.classList.remove("clash", "good", "bad"); void c.offsetWidth; c.classList.add("clash"); face(A, gi("a")); face(B, poseOf(foeb, "a")); mid.textContent = "打！"; Sound.play("ko"); await sleep(360); live(id);
  face(won ? B : A, won ? poseOf(foeb, "h") : gi("h")); shake(); c.classList.add(won ? "won" : "lost"); Sound.play(won ? "cure" : "sane"); mid.textContent = won ? "赢！" : "输"; say.textContent = won ? `${Math.floor(now())} 对 ${f}，你们赢了。` : `${Math.floor(now())} 对 ${f}，差一点点。`; if (!won && now() < f * .8) say.textContent = `${Math.floor(now())} 对 ${f}，还差得远。`;
  await press(`<button class="btn" type="button">${won ? "赢了！" : "打不过……"}</button>`); c.hidden = true; live(id); setTune(was); return won;
}
