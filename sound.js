// 音乐：每个场景一首，加「紧张」和「心动」，都是真实乐器录音（audio/make.py 做的）。音效在 sfx.js。
const Sound = (() => {
  let on = true, ac, gain, cur = "", timer, ready = false; const el = new Audio(), VOL = .55, buf = {}, am = new Audio(); let air = ""; am.loop = true; am.preload = "none"; am.volume = 0; el.loop = true; el.preload = "none"; el.volume = 0;
  try { on = localStorage.getItem("rl_mute") !== "1"; } catch { /* 无痕模式 */ }
  const go = () => { if (ready && on && cur && !document.hidden) el.play().catch(() => { }); };
  const blow = () => { if (ready && on && air && !document.hidden) am.play().catch(() => { }); };
  const fade = (to, ms, then) => { clearInterval(timer); const from = el.volume, t0 = Date.now(); timer = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / ms); el.volume = from + (to - from) * k; if (k === 1) { clearInterval(timer); then?.(); } }, 40); };
  const swap = () => { const want = `snd/${cur}.mp3`; if (el.getAttribute("src") !== want) el.src = want; go(); fade(VOL, 900); };
  const start = () => {
    if (ac?.state === "suspended") ac.resume(); if (ready) { if (el.paused) go(); if (am.paused) blow(); return; } ready = true; if (air) { am.volume = VOL; blow(); }
    ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = .8; gain.connect(ac.destination);
    for (const [k, v] of Object.entries(SFX)) ac.decodeAudioData(Uint8Array.from(atob(v), c => c.charCodeAt(0)).buffer, b => { buf[k] = b; }, () => { });
    if (cur) swap();
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { el.pause(); am.pause(); } else { go(); blow(); } });
  return {
    start, get on() { return on; }, get now() { return cur; }, get time() { return ready && on && !el.paused ? el.currentTime : performance.now() / 1000; },
    play: k => { if (!on || !buf[k]) return; const s = ac.createBufferSource(); s.buffer = buf[k]; s.connect(gain); s.start(); },
    mood: m => { if (m === cur) return; cur = m; if (ready) { if (el.paused) swap(); else fade(0, 500, swap); } },
    // 环境声：风、雨、落叶……垫在音乐下面。大小在 audio/make.py 的 UNDER 里调，因为 iPhone 不理会 volume
    ambient: k => { if (k === air) return; air = k; am.pause(); if (k) { am.src = `snd/amb_${k}.mp3`; am.volume = VOL; blow(); } }, get air() { return air; },
    toggle: () => { on = !on; try { localStorage.setItem("rl_mute", on ? "0" : "1"); } catch { } if (on) { go(); blow(); } else { el.pause(); am.pause(); } return on; },
  };
})();
