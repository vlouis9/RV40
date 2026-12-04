/* RV40 · bruitages vinyle synthétisés (pose du diamant, craquements) — aucun fichier audio nécessaire */
(function () {
  'use strict';

  let ctx = null, master = null, crackleBuf = null, loopSrc = null, loopGain = null;
  let level = 0.8;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = level;
    master.connect(ctx.destination);
    crackleBuf = makeCrackle(6);
    return true;
  }

  /** Bruit de surface : souffle très léger + petits clics aléatoires + quelques « pops » */
  function makeCrackle(seconds) {
    const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.995 * b0 + w * 0.02; b1 = 0.9 * b1 + w * 0.1;   // souffle filtré
        d[i] = (b0 + b1 * 0.15) * 0.06;
      }
      const clicks = seconds * 26;
      for (let k = 0; k < clicks; k++) {
        const pos = Math.floor(Math.random() * (len - 400));
        const big = Math.random() < 0.08;
        const amp = (big ? 0.5 : 0.12) * (0.4 + Math.random());
        const dur = big ? 220 : 40 + Math.random() * 60;
        for (let j = 0; j < dur; j++) d[pos + j] += amp * (Math.random() * 2 - 1) * Math.exp(-j / (dur / 4));
      }
    }
    return buf;
  }

  function noiseBurst(t, dur, gain, freq) {
    const src = ctx.createBufferSource();
    src.buffer = crackleBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 2400; f.Q.value = .7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t, Math.random() * 3, dur + 0.1);
  }

  const FX = {
    unlock: ensure,
    setLevel(v) { level = v; if (master) master.gain.value = v; },

    /** Le diamant se pose : petit choc sourd + craquements qui s'estompent */
    needleDrop() {
      if (!ensure()) return;
      const t = ctx.currentTime + 0.02;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.18);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.3);
      noiseBurst(t, 0.08, 0.5, 1800);
      const src = ctx.createBufferSource(); src.buffer = crackleBuf;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, t); cg.gain.linearRampToValueAtTime(0.55, t + 0.15); cg.gain.linearRampToValueAtTime(0.4, t + 1.4); cg.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      src.connect(cg).connect(master); src.start(t, 0, 3.4);
    },

    /** Le diamant se lève */
    lift() {
      if (!ensure()) return;
      noiseBurst(ctx.currentTime + 0.01, 0.06, 0.25, 3200);
    },

    /** Petit clic mécanique (boutons de la platine) */
    click() {
      if (!ensure()) return;
      noiseBurst(ctx.currentTime + 0.005, 0.03, 0.35, 5000);
    },

    /** Craquements de fond en continu */
    crackle(on) {
      if (!ensure()) return;
      if (on && !loopSrc) {
        loopSrc = ctx.createBufferSource(); loopSrc.buffer = crackleBuf; loopSrc.loop = true;
        loopGain = ctx.createGain(); loopGain.gain.value = 0.0001;
        loopSrc.connect(loopGain).connect(master); loopSrc.start();
        loopGain.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 1.2);
      } else if (!on && loopSrc) {
        const s = loopSrc, g = loopGain; loopSrc = loopGain = null;
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
        setTimeout(() => s.stop(), 700);
      }
    },
  };

  window.RV40 = Object.assign(window.RV40 || {}, { FX });
})();
