/* RV40 · application principale */
(async function () {
  'use strict';

  const { loadData, Engine, FX } = window.RV40;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const { data, draft } = await loadData();
  const C = data.config;
  const T = data.tracks;
  if (!T.length) { document.body.innerHTML = '<p style="padding:40px">Aucune chanson dans js/data.js</p>'; return; }

  /* ---------------------------------------------------------------
     Préférences mémorisées
     --------------------------------------------------------------- */
  const PREF_KEY = 'rv40.prefs';
  const prefs = Object.assign({ idx: 0, volume: 80, muted: false, crackle: false, opened: false, shuffle: false, repeat: 'all' }, (() => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } })());
  const savePrefs = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* navigation privée */ } };

  /* ---------------------------------------------------------------
     État
     --------------------------------------------------------------- */
  const S = {
    idx: clamp(prefs.idx | 0, 0, T.length - 1),
    playing: false,       // la musique joue réellement
    wantPlay: false,      // l'utilisateur veut que ça joue
    phase: 'gift',
    token: 0,             // annule les enchaînements obsolètes
    armAngle: 0,
    seeking: false,
    order: T.map((_, i) => i),
  };
  const ARM = { rest: 0, start: 28.5, end: 46.5 };

  /* ---------------------------------------------------------------
     Textes de configuration
     --------------------------------------------------------------- */
  const bindings = {
    person: C.person, title: C.title, subtitle: C.subtitle, giftLabel: C.giftLabel || `Joyeux anniversaire ${C.person}`,
    giftMessage: C.giftMessage, dedication: C.dedication, birthYear: C.birthYear,
    birthdayLine: [C.birthday, `${T.length} chansons`].filter(Boolean).join(' · '),
  };
  $$('[data-bind]').forEach((el) => { const v = bindings[el.dataset.bind]; if (v != null) el.textContent = v; });
  document.title = `${C.title} · ${C.subtitle || C.person}`;
  if (draft) toast('Aperçu du brouillon de l’éditeur (non publié)', 5000);

  /* ---------------------------------------------------------------
     Pochette de la compilation : mosaïque des pochettes
     --------------------------------------------------------------- */
  function buildSleeveArt(el) {
    const covers = T.map((t) => t.coverSrc).filter(Boolean);
    const cells = [];
    for (let i = 0; i < 64; i++) {
      const src = covers[(i * 7) % covers.length];
      cells.push(`<span style="background-image:url('${esc(src)}')"></span>`);
    }
    const lastYear = Math.max(new Date().getFullYear(), ...T.map((t) => +t.memoryYear || 0));
    el.innerHTML = `
      <div class="mosaic">${cells.join('')}</div>
      <div class="sa-text">
        <div class="sa-top"><span>${esc(C.person)}</span><span>${esc(C.birthYear)} — ${lastYear}</span></div>
        <div>
          <div class="sa-num">${T.length}</div>
          <div class="sa-title">${esc(C.title)}</div>
          <div class="sa-sub">${esc(C.subtitle || '')}</div>
        </div>
      </div>`;
  }
  $$('.sleeve-art').forEach(buildSleeveArt);

  /* ---------------------------------------------------------------
     Moteur audio
     --------------------------------------------------------------- */
  const engine = new Engine({
    silentSeconds: C.silentTrackSeconds || 30,
    localAudioPattern: C.localAudioPattern,
    onState: (s) => {
      if (s === 'playing') setPlaying(true);
      else if (s === 'paused') setPlaying(false);
      else if (s === 'blocked') { setPlaying(false); toast('Appuie sur ▶ pour lancer la musique'); }
    },
    onEnded: () => onTrackEnded(),
    onError: (e) => onEngineError(e),
    onModeChange: (m) => { document.body.classList.toggle('has-video', m === 'yt'); placeVideo(); },
  });
  engine.setVolume(prefs.volume);
  engine.setMuted(prefs.muted);

  /* ---------------------------------------------------------------
     Éléments
     --------------------------------------------------------------- */
  const el = {
    body: document.body,
    record: $('#record'), spin: $('#record .v-spin'), label: $('#record .v-label img'), side: $('#record .v-side'),
    arm: $('#tonearm'),
    story: $('#story'),
    bd: $$('.bd-layer'),
    tl: $('.tl-track'), tlFill: $('.tl-fill'),
    play: $('#btn-play'), prev: $('#btn-prev'), next: $('#btn-next'), shuffle: $('#btn-shuffle'), repeat: $('#btn-repeat'),
    bar: $('#progress'), fill: $('.tp-fill'), buf: $('.tp-buffer'), cur: $('.tp-cur'), dur: $('.tp-dur'),
    vol: $('#volume'), mute: $('#btn-mute'),
    tpTitle: $('.tp-title'), tpArtist: $('.tp-artist'), tpCover: $('.tp-cover img'),
    video: $('#video'), gatefold: $('#gatefold'), menu: $('#menu'),
  };

  /* ---------------------------------------------------------------
     Disque : rotation avec inertie + manipulation à la main
     --------------------------------------------------------------- */
  const spin = { angle: 0, speed: 0, rpm: 33.33, hold: false };
  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
    const target = (S.playing && !spin.hold) ? spin.rpm * 6 : 0; // degrés / s
    const k = target > spin.speed ? 2.6 : 1.1;                   // démarre vite, s'arrête lentement
    spin.speed += (target - spin.speed) * Math.min(1, k * dt);
    if (Math.abs(spin.speed) < 0.05) spin.speed = 0;
    if (!spin.hold) spin.angle = (spin.angle + spin.speed * dt) % 360;
    el.spin.style.transform = `rotate(${spin.angle}deg)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  (function recordDrag() {
    let start = null, moved = 0, wasPlaying = false, acc = 0;
    const angleAt = (e) => { const r = el.record.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    el.spin.addEventListener('pointerdown', (e) => {
      if (S.phase !== 'play') return;
      el.spin.setPointerCapture(e.pointerId);
      start = angleAt(e); moved = 0; acc = 0; wasPlaying = S.wantPlay;
    });
    el.spin.addEventListener('pointermove', (e) => {
      if (start == null) return;
      const a = angleAt(e); let d = a - start; if (d > 180) d -= 360; if (d < -180) d += 360; start = a;
      moved += Math.abs(d); acc += d;
      if (moved > 6 && !spin.hold) { spin.hold = true; if (wasPlaying) engine.pause(); }
      if (spin.hold) spin.angle = (spin.angle + d + 360) % 360;
    });
    const up = () => {
      if (start == null) return;
      start = null;
      if (spin.hold) {
        spin.hold = false;
        const secs = acc / 360 * (60 / spin.rpm);   // un tour = 1,8 s à 33 tours
        engine.seek(engine.time + secs);
        if (wasPlaying) engine.play();
      } else togglePlay();
    };
    el.spin.addEventListener('pointerup', up);
    el.spin.addEventListener('pointercancel', up);
  })();

  $$('.deck-btn').forEach((b) => b.addEventListener('click', () => {
    FX.click();
    if (b.dataset.speed === '45') {
      b.classList.add('on'); $('.deck-btn[data-speed="33"]').classList.remove('on');
      spin.rpm = 45; toast('Oups… ce disque se lit en 33 tours 😉', 2600);
      setTimeout(() => { spin.rpm = 33.33; b.classList.remove('on'); $('.deck-btn[data-speed="33"]').classList.add('on'); }, 2200);
    }
  }));
  $('.deck-btn[data-speed="33"]').classList.add('on');

  /* ---------------------------------------------------------------
     Bras de lecture
     --------------------------------------------------------------- */
  function setArm(angle, { lifted = null, tracking = false } = {}) {
    S.armAngle = angle;
    el.arm.classList.toggle('tracking', tracking);
    if (lifted !== null) el.arm.classList.toggle('lifted', lifted);
    el.arm.style.transform = `rotate(${angle}deg)`;
  }
  const armForProgress = (p) => ARM.start + (ARM.end - ARM.start) * clamp(p, 0, 1);

  /* ---------------------------------------------------------------
     Affichage d'un titre
     --------------------------------------------------------------- */
  const sideOf = (i) => Math.floor(i / C.tracksPerSide);
  const sideLetter = (s) => (C.sides[s] && C.sides[s].name ? C.sides[s].name.replace(/^Face\s*/i, '') : String.fromCharCode(65 + s));
  const sideName = (s) => (C.sides[s] && C.sides[s].name) || `Face ${String.fromCharCode(65 + s)}`;
  const sideTitle = (s) => (C.sides[s] && C.sides[s].title) || '';

  let bdFront = 0;
  function setBackdrop(src) {
    const next = el.bd[1 - bdFront], cur = el.bd[bdFront];
    const apply = () => { next.style.backgroundImage = src ? `url("${src}")` : ''; next.classList.add('on'); cur.classList.remove('on'); bdFront = 1 - bdFront; };
    if (!src) return apply();
    const img = new Image(); img.onload = apply; img.onerror = apply; img.src = src;
  }

  function setAccentFrom(src) {
    if (!src) return setAccent([217, 178, 115]);
    const img = new Image();
    if (/^https?:/.test(src)) img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 24;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, 24, 24);
        const px = g.getImageData(0, 0, 24, 24).data;
        let best = null, bestScore = -1;
        // on cherche une couleur assez saturée, pondérée par sa fréquence
        const buckets = {};
        for (let i = 0; i < px.length; i += 4) {
          const [r, gg, b] = [px[i], px[i + 1], px[i + 2]];
          const key = `${r >> 5},${gg >> 5},${b >> 5}`;
          (buckets[key] = buckets[key] || { n: 0, r: 0, g: 0, b: 0 });
          buckets[key].n++; buckets[key].r += r; buckets[key].g += gg; buckets[key].b += b;
        }
        Object.values(buckets).forEach((k) => {
          const r = k.r / k.n, gg = k.g / k.n, b = k.b / k.n;
          const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = mx ? (mx - mn) / mx : 0;
          const score = k.n * (0.15 + sat * sat) * (mx > 40 ? 1 : 0.2);
          if (score > bestScore) { bestScore = score; best = [r, gg, b]; }
        });
        setAccent(best || [217, 178, 115]);
      } catch (e) { setAccent([217, 178, 115]); } // image locale (file://) : pas d'accès aux pixels
    };
    img.onerror = () => setAccent([217, 178, 115]);
    img.src = src;
  }
  function setAccent([r, g, b]) {
    // on éclaircit / sature pour que la couleur reste lisible sur fond sombre
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    const H = Math.round(h * 360), Sa = Math.round(clamp(s, .35, .8) * 100), L = Math.round(clamp(l, .62, .74) * 100);
    document.documentElement.style.setProperty('--accent', `hsl(${H} ${Sa}% ${L}%)`);
    document.documentElement.style.setProperty('--accent-soft', `hsl(${H} ${Sa}% ${L}% / .2)`);
  }

  function ageLine(t) {
    const y = parseInt(t.memoryYear, 10);
    const bits = [];
    if (y && C.birthYear) {
      const age = y - C.birthYear;
      if (age >= 0) bits.push(`${esc(C.person)} a <b>${age}&nbsp;ans</b>`);
    }
    if (t.place) bits.push(esc(t.place));
    return bits.join(' · ');
  }

  function renderStory(t) {
    const s = sideOf(t.index);
    $('.st-side').textContent = [sideName(s), sideTitle(s)].filter(Boolean).join(' · ');
    $('.st-count').textContent = `${String(t.n).padStart(2, '0')} / ${T.length}`;
    $('.st-year').textContent = t.memoryYear || '';
    $('.st-age').innerHTML = ageLine(t);
    $('.st-title').textContent = t.title || 'Sans titre';
    const info = [t.album, t.year].filter(Boolean).join(', ');
    $('.st-artist').innerHTML = `${esc(t.artist)}${info ? ` <span>— ${esc(info)}</span>` : ''}`;
    $('.st-headline').textContent = t.headline || '';
    $('.st-text').textContent = t.text || '';
    renderDownload(t);
    $('.st-photos').innerHTML = t.photos.map((p, i) => `<button class="polaroid" style="--r:${[-3, 2.5, -1.5, 3][i % 4]}deg" data-src="${esc(p)}"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join('');
    $('.story-inner').scrollTop = 0;
  }

  /** Bouton « Télécharger la chanson » (ex. la chanson composée par IA) */
  const dlChecked = {};
  function renderDownload(t) {
    const a = $('.st-download');
    const src = t.download ? engine.audioSrcFor(t) : '';
    a.hidden = true;
    if (!src) return;
    const ext = src.startsWith('data:') ? ((src.match(/^data:audio\/(\w+)/) || [])[1] || 'mp3').replace('mpeg', 'mp3') : (src.split('?')[0].split('.').pop() || 'mp3');
    a.href = src;
    a.download = `${C.person} ${C.title} - ${String(t.n).padStart(2, '0')} - ${t.title}.${ext}`.replace(/[\\/:*?"<>|]/g, '');
    const show = (ok) => { dlChecked[src] = ok; if (T[S.idx] === t) a.hidden = !ok; };
    if (src in dlChecked) return show(dlChecked[src]);
    if (src.startsWith('data:') || !location.protocol.startsWith('http')) return show(true);
    fetch(src, { method: 'HEAD' }).then((r) => show(r.ok)).catch(() => show(false));
  }

  function renderNowPlaying(t) {
    el.tpTitle.textContent = t.title;
    el.tpArtist.textContent = t.artist;
    el.tpCover.src = t.coverSrc || '';
    el.tpCover.style.visibility = t.coverSrc ? '' : 'hidden';
    $$('.tl-dot').forEach((d) => { const i = +d.dataset.i; d.classList.toggle('on', i === t.index); d.classList.toggle('past', (+T[i].memoryYear || 0) < (+t.memoryYear || 0)); });
    const dot = $(`.tl-dot[data-i="${t.index}"]`);
    el.tlFill.style.width = dot ? dot.style.left : '0';
    $$('.gf-list li').forEach((li) => li.classList.toggle('cur', +li.dataset.i === t.index));
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist, album: `${C.title} · ${t.headline || ''}`, artwork: t.coverSrc ? [{ src: new URL(t.coverSrc, location.href).href, sizes: '800x800' }] : [] });
      } catch (e) { /* ignoré */ }
    }
  }

  function setLabel(t) {
    el.label.style.opacity = 0;
    setTimeout(() => {
      el.label.src = t.coverSrc || 'assets/favicon.svg';
      el.label.style.opacity = 1;
    }, 280);
    el.side.textContent = sideLetter(sideOf(t.index));
  }

  /* ---------------------------------------------------------------
     Enchaînement : changer de titre comme sur une vraie platine
     --------------------------------------------------------------- */
  async function goTo(i, { autoplay = true, instant = false } = {}) {
    i = (i + T.length) % T.length;
    const prevIdx = S.idx;
    const t = T[i];
    const token = ++S.token;
    const sideChange = sideOf(prevIdx) !== sideOf(i);
    S.idx = i; prefs.idx = i; savePrefs();
    S.wantPlay = autoplay;

    // 1. on charge la musique tout de suite (sans la lancer) pour gagner du temps
    engine.load(t, false);
    setPlaying(false);

    // 2. le texte et le fond changent en fondu
    el.story.classList.add('swap');
    setBackdrop(t.coverSrc);
    setAccentFrom(t.coverSrc);
    renderNowPlaying(t);
    resetProgress();
    preloadAround(i);

    if (!instant) {
      // 3. le bras se lève
      if (S.armAngle > ARM.rest + 1) { FX.lift(); setArm(S.armAngle, { lifted: true }); }
      await sleep(420);
      if (token !== S.token) return;
      renderStory(t);
      el.story.classList.remove('swap');
      // 4. changement de face : le disque se retourne
      if (sideChange && !reduced) {
        // on soulève le disque, on le retourne (la tranche passe devant nous), on le repose
        const flip = $('.v-flip', el.record);
        el.record.classList.add('lift');
        await sleep(380);
        await flip.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(90deg)' }], { duration: 380, easing: 'cubic-bezier(.55,0,1,.45)' }).finished;
        el.label.src = t.coverSrc || 'assets/favicon.svg';
        el.side.textContent = sideLetter(sideOf(t.index));
        await flip.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0deg)' }], { duration: 420, easing: 'cubic-bezier(0,.55,.45,1)' }).finished;
        el.record.classList.remove('lift');
        await sleep(450);
      } else setLabel(t);
      if (token !== S.token) return;
    } else {
      renderStory(t); el.story.classList.remove('swap'); setLabel(t);
    }

    if (!autoplay) { setArm(ARM.rest, { lifted: false }); return; }
    await dropNeedle(token);
  }

  async function dropNeedle(token) {
    setArm(ARM.start, { lifted: true });
    await sleep(reduced ? 200 : 1100);
    if (token !== S.token) return;
    setArm(ARM.start, { lifted: false });
    await sleep(320);
    if (token !== S.token) return;
    FX.needleDrop();
    await sleep(500);
    if (token !== S.token || !S.wantPlay) return;
    engine.play();
    // si le navigateur bloque le son (mobile), on demande un toucher sur ▶
    setTimeout(() => {
      if (token === S.token && S.wantPlay && !S.playing && engine.mode !== 'silent') {
        S.blocked = true;
        toast('Touche ▶ pour lancer la musique', 4000);
        el.play.classList.add('nudge');
      }
    }, 4500);
  }

  function setPlaying(p) {
    S.playing = p;
    if (p) { S.blocked = false; el.play.classList.remove('nudge'); }
    el.body.classList.toggle('playing', p);
    el.play.setAttribute('aria-label', p ? 'Pause' : 'Lecture');
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = p ? 'playing' : 'paused';
    if (prefs.crackle) FX.crackle(p);   // craquements de fond seulement pendant la lecture
  }

  function togglePlay() {
    if (S.phase !== 'play') return;
    if (S.wantPlay && (S.playing || !S.blocked)) {
      S.wantPlay = false; engine.pause();
      FX.lift(); setArm(S.armAngle, { lifted: true });
    } else {
      // lancement immédiat, pendant le geste : indispensable sur mobile
      S.wantPlay = true; S.blocked = false;
      ++S.token;
      engine.play();
      FX.needleDrop();
      if (S.armAngle < ARM.start - 1) {
        setArm(ARM.start, { lifted: true });
        setTimeout(() => setArm(ARM.start, { lifted: false }), reduced ? 100 : 1000);
      } else setArm(S.armAngle, { lifted: false });
    }
  }

  function nextIndex(dir) {
    if (prefs.shuffle) {
      const pos = S.order.indexOf(S.idx);
      return S.order[(pos + dir + S.order.length) % S.order.length];
    }
    return S.idx + dir;
  }
  function next() { goTo(nextIndex(1)); }
  function prev() {
    if (engine.time > 4) { engine.seek(engine.track.start || 0); return; }
    goTo(nextIndex(-1));
  }

  function onTrackEnded() {
    if (S.token && prefs.repeat === 'one') { engine.seek(engine.track.start || 0); engine.play(); return; }
    const last = prefs.shuffle ? S.order.indexOf(S.idx) === S.order.length - 1 : S.idx === T.length - 1;
    if (last && prefs.repeat === 'off') {
      S.wantPlay = false; setPlaying(false); setArm(ARM.rest, { lifted: true });
      setTimeout(() => setArm(ARM.rest, { lifted: false }), 1600);
      toast('Fin de la compilation. Joyeux anniversaire ! 🎂', 6000);
      return;
    }
    next();
  }

  let errTimer = null;
  function onEngineError(e) {
    clearTimeout(errTimer);
    if (e.kind === 'missing') {
      toast('Ce morceau n’a pas encore été ajouté au site : voici le souvenir en attendant.', 5000);
      return;
    }
    if (e.kind === 'offline') {
      toast('YouTube est injoignable (pas de connexion ?). Les souvenirs restent lisibles ; la musique reprendra avec internet.', 7000);
      return;
    }
    const t = e.track;
    const url = t && t.videoId ? `https://www.youtube.com/watch?v=${t.videoId}` : '';
    if (location.protocol === 'file:' && e.kind === 'yt') {
      toast('YouTube refuse de jouer depuis un fichier ouvert directement. Lance plutôt « Lancer RV40 » (voir LISEZMOI).', 9000);
      return;
    }
    toast(`Ce titre ne peut pas être lu ici${url ? ` — <a href="${url}" target="_blank" rel="noopener">l’écouter sur YouTube</a>` : ''}. Passage au suivant…`, 7000, true);
    const token = S.token;
    errTimer = setTimeout(() => { if (token === S.token && S.wantPlay) next(); }, 7000);
  }

  function preloadAround(i) {
    [i + 1, i - 1].forEach((j) => { const t = T[(j + T.length) % T.length]; if (t.coverSrc) { const im = new Image(); im.src = t.coverSrc; } });
  }

  /* ---------------------------------------------------------------
     Progression
     --------------------------------------------------------------- */
  function resetProgress() { el.fill.style.width = '0'; el.buf.style.width = '0'; el.cur.textContent = '0:00'; el.dur.textContent = '0:00'; }
  setInterval(() => {
    if (S.phase !== 'play') return;
    const d = engine.duration, c = engine.time, st = (engine.track && engine.track.start) || 0;
    if (!S.seeking) {
      const p = d > st ? (c - st) / (d - st) : 0;
      el.fill.style.width = `${clamp(p, 0, 1) * 100}%`;
      el.cur.textContent = fmt(c - st);
      el.bar.setAttribute('aria-valuenow', Math.round(p * 100));
      if (S.playing && !el.arm.classList.contains('lifted')) setArm(armForProgress(p), { tracking: true });
    }
    el.dur.textContent = fmt(d - st);
    el.buf.style.width = `${clamp(engine.buffered, 0, 1) * 100}%`;
  }, 500);

  (function progressDrag() {
    const ratio = (e) => { const r = el.bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
    const seekTo = (p) => { const st = (engine.track && engine.track.start) || 0; engine.seek(st + p * (engine.duration - st)); };
    el.bar.addEventListener('pointerdown', (e) => {
      S.seeking = true; el.bar.classList.add('drag'); el.bar.setPointerCapture(e.pointerId);
      el.fill.style.width = `${ratio(e) * 100}%`;
    });
    el.bar.addEventListener('pointermove', (e) => { if (S.seeking) el.fill.style.width = `${ratio(e) * 100}%`; });
    const end = (e) => { if (!S.seeking) return; S.seeking = false; el.bar.classList.remove('drag'); seekTo(ratio(e)); };
    el.bar.addEventListener('pointerup', end);
    el.bar.addEventListener('pointercancel', () => { S.seeking = false; el.bar.classList.remove('drag'); });
    el.bar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { engine.seek(engine.time + 5); e.preventDefault(); e.stopPropagation(); }
      if (e.key === 'ArrowLeft') { engine.seek(engine.time - 5); e.preventDefault(); e.stopPropagation(); }
    });
  })();

  /* ---------------------------------------------------------------
     Volume, aléatoire, répétition
     --------------------------------------------------------------- */
  function renderVolume() {
    el.vol.value = prefs.muted ? 0 : prefs.volume;
    el.vol.style.setProperty('--v', `${el.vol.value}%`);
    el.body.classList.toggle('muted', prefs.muted || prefs.volume === 0);
  }
  el.vol.addEventListener('input', () => {
    prefs.volume = +el.vol.value; prefs.muted = false;
    engine.setVolume(prefs.volume); engine.setMuted(false); FX.setLevel(prefs.volume / 100); renderVolume(); savePrefs();
  });
  el.mute.addEventListener('click', () => { prefs.muted = !prefs.muted; engine.setMuted(prefs.muted); FX.setLevel(prefs.muted ? 0 : prefs.volume / 100); renderVolume(); savePrefs(); });
  renderVolume();
  FX.setLevel(prefs.muted ? 0 : prefs.volume / 100);

  function shuffleOrder() {
    const o = T.map((_, i) => i).filter((i) => i !== S.idx);
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    S.order = [S.idx, ...o];
  }
  function renderModes() {
    el.shuffle.classList.toggle('on', prefs.shuffle);
    el.repeat.classList.toggle('on', prefs.repeat !== 'off');
    el.repeat.classList.toggle('one', prefs.repeat === 'one');
    el.repeat.title = { off: 'Répéter : non', all: 'Répéter : toute la compilation', one: 'Répéter : ce titre' }[prefs.repeat];
  }
  el.shuffle.addEventListener('click', () => { prefs.shuffle = !prefs.shuffle; if (prefs.shuffle) shuffleOrder(); renderModes(); savePrefs(); toast(prefs.shuffle ? 'Lecture aléatoire' : 'Lecture dans l’ordre de l’histoire', 1800); });
  el.repeat.addEventListener('click', () => { prefs.repeat = { off: 'all', all: 'one', one: 'off' }[prefs.repeat]; renderModes(); savePrefs(); toast(el.repeat.title, 1800); });
  if (prefs.shuffle) shuffleOrder();
  renderModes();

  el.play.addEventListener('click', togglePlay);
  el.next.addEventListener('click', next);
  el.prev.addEventListener('click', prev);

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => !S.wantPlay && togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => S.wantPlay && togglePlay());
      navigator.mediaSession.setActionHandler('nexttrack', next);
      navigator.mediaSession.setActionHandler('previoustrack', prev);
    } catch (e) { /* ignoré */ }
  }

  /* ---------------------------------------------------------------
     Frise chronologique
     --------------------------------------------------------------- */
  (function buildTimeline() {
    const y0 = +C.birthYear || 1986;
    const y1 = Math.max(new Date().getFullYear(), ...T.map((t) => +t.memoryYear || 0));
    $('.tl-end').textContent = y1;
    const count = {}, seen = {};
    T.forEach((t) => { const y = +t.memoryYear; if (y) count[y] = (count[y] || 0) + 1; });
    T.forEach((t, i) => {
      const y = +t.memoryYear; if (!y) return;
      const k = (seen[y] = (seen[y] || 0) + 1) - 1 - (count[y] - 1) / 2;   // points d'une même année côte à côte
      const d = document.createElement('button');
      d.className = 'tl-dot'; d.dataset.i = i;
      d.style.left = `calc(${1.5 + ((y - y0) / (y1 - y0)) * 96}% + ${k * 9}px)`;
      d.dataset.tip = `${y} · ${t.title}`;
      d.setAttribute('aria-label', `${y} : ${t.title}`);
      d.addEventListener('click', () => S.phase === 'play' && goTo(i));
      el.tl.appendChild(d);
    });
  })();

  /* ---------------------------------------------------------------
     La pochette ouvrante
     --------------------------------------------------------------- */
  function sideBlock(s) {
    const from = s * C.tracksPerSide, to = Math.min(T.length, from + C.tracksPerSide);
    if (from >= T.length) return '';
    const items = T.slice(from, to).map((t) => `
      <li data-i="${t.index}"><button>
        <span class="gf-n">${String(t.n).padStart(2, '0')}</span>
        <span class="gf-thumb">${t.coverSrc ? `<img src="${esc(t.coverSrc)}" alt="" loading="lazy">` : ''}</span>
        <span class="gf-t"><b>${esc(t.title)}</b><i>${esc(t.artist)}${t.headline ? ` · ${esc(t.headline)}` : ''}</i></span>
        <span class="gf-y">${esc(t.memoryYear || '')}</span>
      </button></li>`).join('');
    return `<section class="gf-side"><div class="gf-sidehead"><h4>${esc(sideName(s))}</h4><span>${esc(sideTitle(s))}</span></div><ol class="gf-list">${items}</ol></section>`;
  }
  /* Les pages : couverture, dédicace, une page par face, dernière page */
  const bk = { pages: [], pos: 0, dual: true, busy: false };
  function buildPages() {
    const nSides = Math.ceil(T.length / C.tracksPerSide);
    const pages = [{ label: 'Couverture', make: () => { const d = document.createElement('div'); d.className = 'bk-page sleeve-art'; buildSleeveArt(d); return d; } }];
    pages.push({ label: 'Dédicace', make: () => paper(`<div class="bk-dedi"><span class="bk-eyebrow">Pour ${esc(C.person)}</span><p>${esc(C.dedication || '')}</p><div class="bk-sign">${esc(C.giftMessage || '')}</div></div>`) });
    for (let s = 0; s < nSides; s++) pages.push({ label: sideName(s), make: () => paper(sideBlock(s)) });
    pages.push({ label: 'Fin', make: () => paper(`<div class="bk-end"><img src="assets/qr-code.svg" alt="" onerror="this.remove()"><p>${esc(C.title)}</p><span>${T.length} chansons · ${esc(C.person)}</span></div>`) });
    return pages;
  }
  function paper(html) {
    const d = document.createElement('div'); d.className = 'bk-page bk-paper';
    d.innerHTML = `<div class="bk-in">${html}</div>`;
    $$('.gf-list li', d).forEach((li) => {
      li.classList.toggle('cur', +li.dataset.i === S.idx);
      li.querySelector('button').addEventListener('click', () => { closeGatefold(); setTimeout(() => goTo(+li.dataset.i), 350); });
    });
    return d;
  }
  const bkPage = (i) => (i >= 0 && i < bk.pages.length ? bk.pages[i].make() : null);
  const bkSlot = (side, node) => { const sl = $(`.bk-${side}`, el.gatefold); sl.replaceChildren(...(node ? [node] : [])); sl.classList.toggle('empty', !node); };
  const bkCount = () => (bk.dual ? Math.ceil((bk.pages.length + 1) / 2) : bk.pages.length);
  function bkRender() {
    if (bk.dual) { bkSlot('l', bkPage(2 * bk.pos - 1)); bkSlot('r', bkPage(2 * bk.pos)); }
    else { bkSlot('l', null); bkSlot('r', bkPage(bk.pos)); }
    el.gatefold.classList.toggle('single', !bk.dual);
    el.gatefold.classList.toggle('at-start', bk.dual && bk.pos === 0);
    const n = bkCount();
    $('#bk-prev').disabled = bk.pos <= 0; $('#bk-next').disabled = bk.pos >= n - 1;
    const dots = $('#bk-dots');
    dots.innerHTML = Array.from({ length: n }, (_, k) => {
      const first = bk.dual ? Math.max(0, 2 * k - 1) : k;
      return `<button class="${k === bk.pos ? 'on' : ''}" data-k="${k}" aria-label="${esc(bk.pages[first].label)}" title="${esc(bk.pages[first].label)}"></button>`;
    }).join('');
    $$('button', dots).forEach((b) => b.addEventListener('click', () => bkGo(+b.dataset.k)));
  }
  /** Tourne vers la page demandée (une page à la fois, sans backface-visibility : compatible iOS) */
  async function bkGo(target) {
    if (bk.busy) return;
    target = clamp(target, 0, bkCount() - 1);
    if (target === bk.pos) return;
    bk.busy = true;
    while (bk.pos !== target) { await bkTurn(target > bk.pos ? 1 : -1, Math.abs(target - bk.pos) > 1); }
    bk.busy = false;
  }
  async function bkTurn(dir, fast) {
    const book = $('.bk-book', el.gatefold);
    const T1 = reduced ? 1 : fast ? 260 : 560;
    const mk = (cls, node) => { const l = document.createElement('div'); l.className = `bk-leaf ${cls}`; l.appendChild(node); book.appendChild(l); return l; };
    const pos = bk.pos, np = pos + dir;
    FX.click();
    if (!bk.dual) {
      const cur = bkPage(pos), nxt = bkPage(np);
      if (dir > 0) {
        bkSlot('r', nxt);
        const lf = mk('r', cur);
        await lf.animate([{ transform: 'rotateY(0)', opacity: 1 }, { transform: 'rotateY(-95deg)', opacity: 0 }], { duration: T1, easing: 'ease-in-out' }).finished.catch(() => {});
        lf.remove();
      } else {
        const lf = mk('r', nxt);
        await lf.animate([{ transform: 'rotateY(-95deg)', opacity: 0 }, { transform: 'rotateY(0)', opacity: 1 }], { duration: T1, easing: 'ease-in-out' }).finished.catch(() => {});
        bkSlot('r', nxt); lf.remove();
      }
      bk.pos = np; bkRender(); return;
    }
    if (dir > 0) {
      const leaf = mk('r', bkPage(2 * pos));
      bkSlot('r', bkPage(2 * np));
      el.gatefold.classList.remove('at-start');
      await leaf.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-90deg)' }], { duration: T1, easing: 'ease-in' }).finished.catch(() => {});
      leaf.className = 'bk-leaf l'; leaf.replaceChildren(bkPage(2 * pos + 1));
      await leaf.animate([{ transform: 'rotateY(90deg)' }, { transform: 'rotateY(0)' }], { duration: T1, easing: 'ease-out' }).finished.catch(() => {});
      bkSlot('l', bkPage(2 * pos + 1)); leaf.remove();
    } else {
      const leaf = mk('l', bkPage(2 * pos - 1));
      bkSlot('l', bkPage(2 * np - 1));
      await leaf.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: T1, easing: 'ease-in' }).finished.catch(() => {});
      leaf.className = 'bk-leaf r'; leaf.replaceChildren(bkPage(2 * np));
      await leaf.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0)' }], { duration: T1, easing: 'ease-out' }).finished.catch(() => {});
      bkSlot('r', bkPage(2 * np)); leaf.remove();
    }
    bk.pos = np; bkRender();
  }
  function openGatefold() {
    if (S.phase !== 'play' || !el.gatefold.hidden) return;
    bk.pages = buildPages();
    bk.dual = !matchMedia('(max-width: 900px)').matches;
    // s'ouvre sur la page de la face en cours
    const face = 2 + (T[S.idx] ? T[S.idx].sideIndex : 0);
    bk.pos = bk.dual ? Math.ceil(face / 2) : face;
    bk.busy = false;
    bkRender();
    el.gatefold.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => el.gatefold.classList.add('open')));
    FX.click();
  }
  function closeGatefold() {
    if (el.gatefold.hidden) return;
    el.gatefold.classList.remove('open');
    setTimeout(() => { el.gatefold.hidden = true; }, 700);
  }
  $('#btn-sleeve').addEventListener('click', openGatefold);
  $('#dock').addEventListener('click', openGatefold);
  $('.gf-close').addEventListener('click', closeGatefold);
  $('.gf-scrim').addEventListener('click', closeGatefold);
  $('#bk-prev').addEventListener('click', () => bkGo(bk.pos - 1));
  $('#bk-next').addEventListener('click', () => bkGo(bk.pos + 1));
  (function swipe() {
    const st = $('.bk-book', el.gatefold); let x0 = null, y0 = 0;
    st.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
    st.addEventListener('pointerup', (e) => {
      if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) bkGo(bk.pos + (dx < 0 ? 1 : -1));
    });
    st.addEventListener('pointercancel', () => { x0 = null; });
    // défilement horizontal (trackpad, molette latérale) : une page par geste
    let acc = 0, lock = false;
    el.gatefold.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (lock) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 40) { const d = acc > 0 ? 1 : -1; acc = 0; lock = true; bkGo(bk.pos + d); setTimeout(() => { lock = false; }, 900); }
    }, { passive: false });
  })();

  /* ---------------------------------------------------------------
     Clip vidéo : vignette dans la barre de lecture, ou grand écran
     --------------------------------------------------------------- */
  function placeVideo() {
    const v = el.video;
    if (v.classList.contains('video--big')) { v.style.left = v.style.top = v.style.width = v.style.height = ''; return; }
    const r = $('.tp-cover').getBoundingClientRect();
    Object.assign(v.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, right: 'auto', bottom: 'auto' });
    v.classList.toggle('peek', el.body.classList.contains('has-video'));
  }
  function toggleVideo(force) {
    const big = force != null ? force : !el.video.classList.contains('video--big');
    if (big && engine.mode !== 'yt') { toast('Pas de clip pour ce titre', 2000); return; }
    el.video.classList.toggle('video--big', big);
    el.video.classList.toggle('video--mini', !big);
    el.body.classList.toggle('video-open', big);
    $('#btn-video').classList.toggle('on', big);
    if (big) { el.video.style.left = el.video.style.top = el.video.style.width = el.video.style.height = el.video.style.right = el.video.style.bottom = ''; }
    else placeVideo();
  }
  $('#btn-video').addEventListener('click', () => toggleVideo());
  $('.video-close').addEventListener('click', () => toggleVideo(false));
  addEventListener('resize', () => { placeVideo(); });

  /* ---------------------------------------------------------------
     Menu
     --------------------------------------------------------------- */
  const menuBtn = $('#btn-menu');
  menuBtn.addEventListener('click', (e) => { e.stopPropagation(); el.menu.hidden = !el.menu.hidden; });
  document.addEventListener('click', (e) => { if (!el.menu.hidden && !el.menu.contains(e.target)) el.menu.hidden = true; });
  const crackleBtn = $('[data-action="crackle"]', el.menu);
  crackleBtn.classList.toggle('on', prefs.crackle);
  crackleBtn.addEventListener('click', () => { prefs.crackle = !prefs.crackle; savePrefs(); crackleBtn.classList.toggle('on', prefs.crackle); FX.crackle(prefs.crackle && S.playing); });
  $('[data-action="fullscreen"]', el.menu).addEventListener('click', toggleFullscreen);
  $('[data-action="booklet"]', el.menu).addEventListener('click', () => open('livret.html' + (draft ? '?draft' : ''), '_blank'));
  $('[data-action="edit"]', el.menu).addEventListener('click', () => { location.href = 'editeur.html'; });
  $('[data-action="replay"]', el.menu).addEventListener('click', () => { prefs.opened = false; savePrefs(); engine.pause(); location.reload(); });
  const pl = $('[data-action="playlist"]', el.menu);
  if (C.youtubePlaylist) { pl.href = /^https?:/.test(C.youtubePlaylist) ? C.youtubePlaylist : `https://music.youtube.com/playlist?list=${C.youtubePlaylist}`; pl.hidden = false; }
  const dl = $('[data-action="download"]', el.menu);
  const dlc = $('#dl-corner');
  if (location.protocol.startsWith('http')) {
    // par défaut : l'archive du dépôt GitHub (toujours disponible) ; si le site publie son propre zip, on l'utilise
    const gm = location.hostname.match(/^([^.]+)\.github\.io$/), seg = location.pathname.split('/')[1];
    const archive = gm && seg ? `https://github.com/${gm[1]}/${seg}/archive/refs/heads/main.zip` : '';
    const useZip = (href) => { dl.hidden = false; dlc.hidden = false; dlc.href = href; dl.dataset.href = href; };
    if (archive) useZip(archive);
    fetch('rv40-hors-ligne.zip', { method: 'HEAD' }).then((r) => { if (r.ok) useZip('rv40-hors-ligne.zip'); }).catch(() => {});
  }
  dlc.addEventListener('click', () => toast('Téléchargement lancé. Dézippe le dossier puis ouvre « Lancer RV40 ».', 7000));
  dl.addEventListener('click', () => { const a = document.createElement('a'); a.href = dl.dataset.href || 'rv40-hors-ligne.zip'; a.download = 'RV40.zip'; a.click(); toast('Téléchargement lancé. Dézippe le dossier puis ouvre « Lancer RV40 ».', 7000); });

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }


  /* ---------------------------------------------------------------
     Photos
     --------------------------------------------------------------- */
  const lb = $('#lightbox');
  $('.st-photos').addEventListener('click', (e) => { const b = e.target.closest('.polaroid'); if (!b) return; $('img', lb).src = b.dataset.src; lb.hidden = false; });
  lb.addEventListener('click', () => { lb.hidden = true; });

  /* ---------------------------------------------------------------
     Clavier
     --------------------------------------------------------------- */
  addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    if (S.phase === 'gift' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openGift(); return; }
    if (S.phase === 'intro' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startRecord(); return; }
    if (S.phase !== 'play') return;
    if (!el.gatefold.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { bkGo(bk.pos + (e.key === 'ArrowRight' ? 1 : -1)); return; }
    switch (e.key) {
      case ' ': case 'k': e.preventDefault(); togglePlay(); break;
      case 'ArrowRight': case 'n': next(); break;
      case 'ArrowLeft': prev(); break;
      case 'ArrowUp': e.preventDefault(); el.vol.value = Math.min(100, +el.vol.value + 5); el.vol.dispatchEvent(new Event('input')); break;
      case 'ArrowDown': e.preventDefault(); el.vol.value = Math.max(0, +el.vol.value - 5); el.vol.dispatchEvent(new Event('input')); break;
      case 'm': case 'M': el.mute.click(); break;
      case 'p': case 'P': el.gatefold.hidden ? openGatefold() : closeGatefold(); break;
      case 'v': case 'V': toggleVideo(); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'Escape': closeGatefold(); toggleVideo(false); lb.hidden = true; el.menu.hidden = true; break;
      default:
    }
  });

  /* ---------------------------------------------------------------
     Toast
     --------------------------------------------------------------- */
  let toastTimer = null;
  function toast(msg, ms = 3500, html = false) {
    const t = $('#toast');
    if (html) t.innerHTML = msg; else t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* ===============================================================
     MISE EN SCÈNE
     =============================================================== */
  const hero = $('#hero'), heroCta = $('#hero-cta');

  // position de la pochette pendant l'intro (dans la zone du souvenir)
  function heroTarget() {
    const r = el.story.getBoundingClientRect();
    const size = hero.offsetWidth;
    const ctaH = heroCta.offsetHeight || 180;
    const total = size + 28 + ctaH;
    const mobile = matchMedia('(max-width: 900px)').matches;
    const bottom = innerHeight - 16;          // la barre de lecture est encore cachée pendant l'intro
    const x = r.left + (r.width - size) / 2 + (mobile ? size * 0.1 : size * 0.12);
    const y = Math.max(r.top + 10, r.top + (bottom - r.top - total) / 2);
    return { x, y, ctaY: y + size + 28, cx: r.left + r.width / 2 };
  }
  function placeHeroAtTarget(animate) {
    const p = heroTarget();
    const tr = `translate(${p.x}px, ${p.y}px)`;
    if (animate) hero.animate([{ transform: hero.style.transform || tr }, { transform: tr }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
    hero.style.transform = tr;
    Object.assign(heroCta.style, { left: `${p.cx}px`, top: `${p.ctaY}px`, transform: 'translateX(-50%)' });
  }
  addEventListener('resize', () => { if (S.phase === 'intro') placeHeroAtTarget(false); });

  /* ---- 1. le cadeau ---- */
  let opening = false;
  async function openGift() {
    if (opening) return; opening = true;
    FX.unlock();
    engine.initYouTube();                // on prépare YouTube pendant l'animation
    const box = $('#giftbox');
    box.classList.add('opening');
    await sleep(550);
    box.classList.remove('opening'); box.classList.add('open');
    await sleep(900);
    confetti(box.getBoundingClientRect());
    $('#gift').classList.add('leaving');
    // la pochette sort de la boîte
    const br = box.getBoundingClientRect();
    const size = hero.offsetWidth;
    const startX = br.left + br.width / 2 - size / 2, startY = br.top + br.height * 0.2;
    el.body.classList.add('hero-on');
    renderIntroState();
    const p = heroTarget();
    hero.style.transform = `translate(${p.x}px, ${p.y}px)`;
    hero.animate([
      { transform: `translate(${startX}px, ${startY}px) scale(.35) rotate(-4deg)`, opacity: 0 },
      { transform: `translate(${startX}px, ${startY - size * 0.45}px) scale(.6) rotate(3deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${p.x}px, ${p.y}px) scale(1) rotate(0)`, opacity: 1 },
    ], { duration: 1900, easing: 'cubic-bezier(.65,0,.35,1)' });
    await sleep(500);
    box.classList.add('gone');
    setPhase('intro');
    await sleep(1400);
    hero.classList.add('peek');
    heroCta.classList.add('show');
    prefs.opened = true; savePrefs();
  }
  $('#giftbox').addEventListener('click', openGift);
  // la boîte suit doucement le pointeur (effet de volume)
  addEventListener('pointermove', (e) => {
    if (S.phase !== 'gift' || e.pointerType === 'touch' || opening) return;
    const g = $('.gb-3d'); if (!g) return;
    g.style.setProperty('--ry', `${-30 + (e.clientX / innerWidth - .5) * 26}deg`);
    g.style.setProperty('--rx', `${-22 + (e.clientY / innerHeight - .5) * -12}deg`);
  });

  function renderIntroState() {
    const t = T[S.idx];
    renderStory(t); renderNowPlaying(t); setLabel(t);
    setBackdrop(t.coverSrc); setAccentFrom(t.coverSrc);
    el.record.classList.add('hidden');
    setArm(ARM.rest, { lifted: false });
    placeVideo();
  }

  /* ---- 2. sortir le vinyle et le poser sur la platine ---- */
  let starting = false;

  /** Préparation commune (doit être appelée pendant le geste : déverrouille le son sur mobile) */
  function beginStart() {
    starting = true;
    FX.unlock();
    S.wantPlay = true;
    engine.prime(T[S.idx]);
    heroCta.classList.remove('show');
    hero.classList.remove('peek');
  }

  /** Crée le disque « volant » à l'endroit du disque de la pochette */
  function makeFly(rect, angle) {
    const heroRec = $('.hero-record', hero);
    const fly = heroRec.cloneNode(true);
    fly.classList.add('flying-record');
    Object.assign(fly.style, { inset: 'auto', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, transform: 'none', transition: 'none', margin: 0 });
    $('.v-spin', fly).style.transition = 'none';
    $('.v-spin', fly).style.transform = `rotate(${angle}deg)`;
    document.body.appendChild(fly);
    heroRec.style.visibility = 'hidden';
    return fly;
  }

  /** Le disque rejoint le plateau, la pochette se range, le bras se pose : lecture */
  async function landOnPlatter(fly, { arc = true } = {}) {
    const from = fly.getBoundingClientRect();
    const to = el.record.getBoundingClientRect();
    const dx = to.left - from.left, dy = to.top - from.top;
    const sx = to.width / from.width, sy = to.height / from.width;
    const dist = Math.hypot(dx, dy);
    const dur = reduced ? 300 : arc ? 1500 : clamp(300 + dist * 1.4, 450, 900);
    const frames = arc ? [
      { transform: 'translate(0,0) scale(1,1)', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.6))' },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.5 - 60}px) scale(${(1 + sx) / 2 * 1.08}, ${(1 + sy) / 2 * 1.08})`, filter: 'drop-shadow(0 60px 50px rgba(0,0,0,.5))', offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx * 1.02}, ${sy * 1.02})`, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,.6))', offset: 0.88 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.6))' },
    ] : [
      { transform: 'translate(0,0) scale(1,1)', filter: 'drop-shadow(0 40px 40px rgba(0,0,0,.5))' },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx * 1.03}, ${sy * 1.03})`, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,.6))', offset: 0.8 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.6))' },
    ];
    const anim = fly.animate(frames, { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });

    // la pochette va se ranger dans le bouton « pochette »
    const pb = $('#dock').getBoundingClientRect();
    const hs = hero.offsetWidth;
    const sc = pb.height / hs;
    hero.animate([
      { transform: hero.style.transform, opacity: 1 },
      { transform: `translate(${pb.left + pb.width / 2 - hs * sc / 2}px, ${pb.top + pb.height / 2 - hs * sc / 2}px) scale(${sc}) rotate(-3deg)`, opacity: 0 },
    ], { duration: reduced ? 300 : 1300, delay: arc ? 500 : 150, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });

    await anim.finished.catch(() => {});
    FX.click();
    el.body.classList.remove('dragging-record');
    el.record.classList.remove('hidden');
    spin.angle = 220;
    fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).finished.then(() => fly.remove());
    await sleep(350);
    el.body.classList.remove('hero-on');
    setPhase('play');
    placeVideo();
    const token = ++S.token;
    await dropNeedle(token);
  }

  /** Version automatique (bouton) : le disque sort tout seul et vole jusqu'à la platine */
  async function startRecord() {
    if (starting || S.phase !== 'intro') return;
    beginStart();
    hero.classList.add('out');
    FX.click();
    await sleep(reduced ? 100 : 1250);
    const fly = makeFly($('.hero-record', hero).getBoundingClientRect(), -140);
    await landOnPlatter(fly, { arc: true });
  }
  $('#btn-start').addEventListener('click', startRecord);

  /**
   * Version manuelle : on tire le disque hors de la pochette (vers la gauche),
   * puis on le fait glisser jusqu'au plateau. Lâché ailleurs, il retourne dans sa pochette.
   * Un simple toucher sur la pochette lance la version automatique.
   */
  (function manualRecord() {
    let drag = null;
    const platter = $('.deck-platter');
    const targetRect = () => el.record.getBoundingClientRect();
    const overTarget = (cx, cy) => { const r = targetRect(); return Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)) < r.width * 0.5; };

    hero.addEventListener('pointerdown', (e) => {
      if (starting || S.phase !== 'intro' || drag) return;
      e.preventDefault();
      const rec = $('.hero-record', hero).getBoundingClientRect();
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, rec, fly: null, inSleeve: true, moved: 0, ox: 0, oy: 0 };
      hero.setPointerCapture(e.pointerId);
    });

    hero.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      if (drag.moved < 6) return;
      if (!drag.fly) {
        FX.unlock();
        hero.classList.remove('peek');
        heroCta.classList.remove('show');
        drag.fly = makeFly(drag.rec, -20);
        drag.fly.style.zIndex = 29;          // encore derrière la pochette
        el.body.classList.add('dragging-record');
      }
      const f = drag.fly, w = drag.rec.width;
      if (drag.inSleeve) {
        // le disque ne peut sortir que par l'ouverture de la pochette (à gauche)
        const pull = clamp(dx, -w * 0.95, 0);
        f.style.left = `${drag.rec.left + pull}px`;
        $('.v-spin', f).style.transform = `rotate(${-20 + pull * 0.6}deg)`;
        if (pull < -w * 0.62) {
          drag.inSleeve = false;
          f.style.zIndex = 40;
          f.classList.add('lifted');
          FX.click();
          // on garde le point de prise du disque sous le doigt
          drag.ox = e.clientX - (drag.rec.left + pull); drag.oy = e.clientY - drag.rec.top;
        }
      } else {
        f.style.left = `${e.clientX - drag.ox}px`;
        f.style.top = `${e.clientY - drag.oy}px`;
        const r = f.getBoundingClientRect();
        platter.classList.toggle('hot', overTarget(r.left + r.width / 2, r.top + r.height / 2));
      }
    });

    const end = async (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      platter.classList.remove('hot');
      if (!d.fly) { if (e.type === 'pointerup') startRecord(); return; }   // simple toucher
      const r = d.fly.getBoundingClientRect();
      if (!d.inSleeve && e.type === 'pointerup' && overTarget(r.left + r.width / 2, r.top + r.height / 2)) {
        beginStart();                           // pendant le geste : son déverrouillé
        d.fly.classList.remove('lifted');
        await landOnPlatter(d.fly, { arc: false });
        return;
      }
      // retour dans la pochette
      el.body.classList.remove('dragging-record');
      d.fly.style.zIndex = d.inSleeve ? 29 : 40;
      const back = d.fly.animate([
        { transform: 'translate(0,0)' },
        { transform: `translate(${d.rec.left - r.left}px, ${d.rec.top - r.top}px)` },
      ], { duration: 550, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
      setTimeout(() => { d.fly.style.zIndex = 29; }, 300);
      await back.finished.catch(() => {});
      d.fly.remove();
      $('.hero-record', hero).style.visibility = '';
      hero.classList.add('peek');
      heroCta.classList.add('show');
    };
    hero.addEventListener('pointerup', end);
    hero.addEventListener('pointercancel', end);
  })();

  function setPhase(p) {
    S.phase = p;
    el.body.classList.remove('phase-gift', 'phase-intro', 'phase-play');
    el.body.classList.add(`phase-${p}`);
  }

  /* ---- confettis dorés ---- */
  function confetti(rect) {
    if (reduced) return;
    const cv = $('#confetti'), g = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.scale(dpr, dpr);
    const colors = ['#f3dba6', '#d9b273', '#fff4dc', '#b88a45', '#e9d6b4', '#c96f4a'];
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height * 0.25;
    const parts = Array.from({ length: 160 }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 6 + Math.random() * 10;
      return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 5 + Math.random() * 6, h: 8 + Math.random() * 10, c: colors[(Math.random() * colors.length) | 0], life: 0 };
    });
    let t0 = performance.now(); const tStart = t0, LIFE = 3800;
    (function draw(now) {
      const age = now - tStart;
      const dt = Math.min(2, (now - t0) / 16.7); t0 = now;
      g.clearRect(0, 0, innerWidth, innerHeight);
      let alive = 0;
      parts.forEach((p) => {
        p.life = age; p.vy += 0.22 * dt; p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y < innerHeight + 40 && age < LIFE) alive++;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(age / 110 + p.w));
        g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - Math.pow(age / LIFE, 3)); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (alive) requestAnimationFrame(draw); else g.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  /* ---- démarrage ---- */
  engine.initYouTube();                  // prêt avant le premier toucher (indispensable sur iPhone)
  const params = new URLSearchParams(location.search);
  const skipGift = params.has('skip') || (prefs.opened && !params.has('gift'));
  if (params.has('track')) S.idx = clamp((parseInt(params.get('track'), 10) || 1) - 1, 0, T.length - 1);

  if (skipGift) {
    setPhase('intro');
    el.body.classList.add('hero-on');
    renderIntroState();
    requestAnimationFrame(() => {
      placeHeroAtTarget(false);
      hero.animate([{ opacity: 0, transform: hero.style.transform + ' translateY(30px)' }, { opacity: 1, transform: hero.style.transform }], { duration: 1200, easing: 'cubic-bezier(.16,1,.3,1)' });
      setTimeout(() => { hero.classList.add('peek'); heroCta.classList.add('show'); }, 700);
    });
  } else {
    setPhase('gift');
    requestAnimationFrame(() => placeHeroAtTarget(false));
  }
})();
