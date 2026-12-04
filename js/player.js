/* RV40 · moteur de lecture
 * Trois sources possibles pour un titre, dans cet ordre :
 *   1. un fichier audio local (champ "audio" ou motif "localAudioPattern")  → lecture 100 % hors ligne
 *   2. une vidéo YouTube (champ "youtube")
 *   3. rien : « interlude » silencieux de quelques secondes (le souvenir reste lisible)
 */
(function () {
  'use strict';

  const YT_TIMEOUT = 12000;

  class Engine {
    constructor(opts) {
      this.o = Object.assign({ onState() {}, onEnded() {}, onError() {}, onModeChange() {}, ytContainer: 'yt-player', silentSeconds: 30, localAudioPattern: '' }, opts);
      this.mode = null;          // 'yt' | 'audio' | 'silent'
      this.track = null;
      this.volume = 80;
      this.muted = false;
      this.wantPlay = false;
      this.yt = null;
      this.ytReady = false;
      this.ytFailed = false;
      this.ytPromise = null;
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.silent = { t: 0, dur: 0, timer: null, last: 0 };
      this._bindAudio();
    }

    /* ---------- YouTube ---------- */
    initYouTube() {
      if (this.ytPromise) return this.ytPromise;
      this.ytPromise = new Promise((resolve) => {
        const done = (ok) => { if (!ok) this.ytFailed = true; resolve(ok); };
        const timer = setTimeout(() => done(false), YT_TIMEOUT);
        const create = () => {
          try {
            this.yt = new YT.Player(this.o.ytContainer, {
              width: '100%', height: '100%',
              playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1, iv_load_policy: 3, fs: 0, origin: location.protocol.startsWith('http') ? location.origin : undefined },
              events: {
                onReady: () => { clearTimeout(timer); this.ytReady = true; this._applyVolume(); done(true); },
                onStateChange: (e) => this._ytState(e.data),
                onError: (e) => this._fail('yt', e.data),
              },
            });
          } catch (err) { clearTimeout(timer); done(false); }
        };
        if (window.YT && window.YT.Player) return create();
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { if (prev) prev(); create(); };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.onerror = () => { clearTimeout(timer); done(false); };
        document.head.appendChild(s);
      });
      return this.ytPromise;
    }

    _ytState(s) {
      if (this.mode !== 'yt') return;
      // -1 non démarré, 0 terminé, 1 lecture, 2 pause, 3 chargement, 5 prêt
      if (s === 0) { this.o.onEnded(); return; }
      if (s === 1 && this.priming) {
        // déverrouillage mobile terminé : on remet au début, en pause, avec le bon volume
        this.priming = false;
        if (!this.wantPlay) { this.yt.pauseVideo(); this.yt.seekTo((this.track && this.track.start) || 0, true); }
        this._applyVolume();
        if (!this.wantPlay) return;
      }
      if (s === 1) { this.o.onState('playing'); if (!this.wantPlay) this.yt.pauseVideo(); return; }
      if (s === 2) { this.o.onState('paused'); return; }
      if (s === 3) { this.o.onState('buffering'); return; }
    }

    /* ---------- Audio local ---------- */
    _bindAudio() {
      const a = this.audio;
      a.addEventListener('playing', () => this.mode === 'audio' && this.o.onState('playing'));
      a.addEventListener('pause', () => this.mode === 'audio' && !a.ended && this.o.onState('paused'));
      a.addEventListener('waiting', () => this.mode === 'audio' && this.o.onState('buffering'));
      a.addEventListener('ended', () => this.mode === 'audio' && this.o.onEnded());
      a.addEventListener('timeupdate', () => {
        if (this.mode === 'audio' && this.track && this.track.end && a.currentTime >= this.track.end) { a.pause(); this.o.onEnded(); }
      });
      a.addEventListener('error', () => {
        if (this.mode !== 'audio') return;
        // fichier local absent → on tente YouTube
        if (this.track && this.track.videoId && !this.ytFailed) { this._loadYouTube(this.track, this.wantPlay); }
        else { this.o.onError({ kind: 'missing', track: this.track }); this._loadSilent(this.track, this.wantPlay); }
      });
    }

    audioSrcFor(track) {
      if (track.audio) return track.audio;
      const p = this.o.localAudioPattern;
      if (p) return p.replace('{nn}', String(track.n).padStart(2, '0')).replace('{n}', String(track.n));
      return '';
    }

    /* ---------- API publique ---------- */
    load(track, autoplay, priming = false) {
      this.priming = priming;
      this.track = track;
      this.wantPlay = !!autoplay;
      this._stopAll();
      const src = this.audioSrcFor(track);
      if (src) return this._loadAudio(track, src, autoplay);
      if (track.videoId && !this.ytFailed) return this._loadYouTube(track, autoplay);
      return this._loadSilent(track, autoplay);
    }

    _setMode(m) { if (this.mode !== m) { this.mode = m; this.o.onModeChange(m); } }

    _loadAudio(track, src, autoplay) {
      this._setMode('audio');
      this.audio.src = src;
      try { this.audio.currentTime = track.start || 0; } catch (e) { /* pas encore chargé */ }
      this._applyVolume();
      if (autoplay) this.audio.play().catch(() => this.o.onState('blocked'));
      else if (this.priming) {
        // mobile : un play() pendant le toucher « déverrouille » le son pour la suite
        this.priming = false;
        const v = this.audio.volume; this.audio.volume = 0;
        this.audio.play().then(() => { if (!this.wantPlay) { this.audio.pause(); this.audio.currentTime = track.start || 0; } this.audio.volume = v; }).catch(() => { this.audio.volume = v; });
      }
    }

    _loadYouTube(track) {
      this._setMode('yt');
      if (this.ytReady) return this._ytLoad(track);
      this.priming = false;
      this.initYouTube().then((ok) => {
        if (this.track !== track) return;
        if (!ok) { this.o.onError({ kind: 'offline', track }); return this._loadSilent(track, this.wantPlay); }
        this._ytLoad(track);
      });
    }

    _ytLoad(track) {
      const args = { videoId: track.videoId, startSeconds: track.start || 0 };
      if (track.end) args.endSeconds = track.end;
      if (this.wantPlay || this.priming) {
        if (this.priming) this.yt.setVolume(0);
        this.yt.loadVideoById(args);
      } else this.yt.cueVideoById(args);
    }

    /**
     * À appeler pendant un toucher / clic : charge le titre ET déverrouille la lecture sur mobile
     * (iPhone, Android), qui refusent de lancer le son sans geste de l'utilisateur.
     * La musique reste ensuite en pause jusqu'à play().
     */
    prime(track) {
      this.load(track, false, true);
      if (this.mode === 'silent') this.priming = false;
    }

    _loadSilent(track, autoplay) {
      this._setMode('silent');
      this.silent.t = 0;
      this.silent.dur = this.o.silentSeconds;
      if (autoplay) this.play(); else this.o.onState('paused');
    }

    play() {
      this.wantPlay = true;
      if (this.mode === 'audio') return this.audio.play().catch(() => this.o.onState('blocked'));
      if (this.mode === 'yt') { if (this.ytReady) this.yt.playVideo(); return; }
      if (this.mode === 'silent') {
        clearInterval(this.silent.timer);
        this.silent.last = performance.now();
        this.silent.timer = setInterval(() => {
          const now = performance.now();
          this.silent.t += (now - this.silent.last) / 1000; this.silent.last = now;
          if (this.silent.t >= this.silent.dur) { clearInterval(this.silent.timer); this.o.onEnded(); }
        }, 200);
        this.o.onState('playing');
      }
    }

    pause() {
      this.wantPlay = false;
      if (this.mode === 'audio') this.audio.pause();
      else if (this.mode === 'yt' && this.ytReady) this.yt.pauseVideo();
      else if (this.mode === 'silent') { clearInterval(this.silent.timer); this.o.onState('paused'); }
    }

    seek(sec) {
      sec = Math.max(0, sec);
      if (this.mode === 'audio') this.audio.currentTime = sec;
      else if (this.mode === 'yt' && this.ytReady) this.yt.seekTo(sec, true);
      else if (this.mode === 'silent') this.silent.t = Math.min(sec, this.silent.dur);
    }

    get time() {
      if (this.mode === 'audio') return this.audio.currentTime || 0;
      if (this.mode === 'yt' && this.ytReady) return this.yt.getCurrentTime() || 0;
      if (this.mode === 'silent') return this.silent.t;
      return 0;
    }
    get duration() {
      if (this.mode === 'audio') return isFinite(this.audio.duration) ? (this.track.end || this.audio.duration) : 0;
      if (this.mode === 'yt' && this.ytReady) return (this.track && this.track.end) || this.yt.getDuration() || 0;
      if (this.mode === 'silent') return this.silent.dur;
      return 0;
    }
    get buffered() {
      if (this.mode === 'audio') { const b = this.audio.buffered; return b.length && this.audio.duration ? b.end(b.length - 1) / this.audio.duration : 0; }
      if (this.mode === 'yt' && this.ytReady) return this.yt.getVideoLoadedFraction() || 0;
      return 1;
    }

    setVolume(v) { this.volume = v; this._applyVolume(); }
    setMuted(m) { this.muted = m; this._applyVolume(); }
    _applyVolume() {
      const v = this.muted ? 0 : this.volume;
      this.audio.volume = v / 100;
      if (this.ytReady) { this.yt.setVolume(v); if (v === 0) this.yt.mute(); else this.yt.unMute(); }
    }

    _stopAll() {
      clearInterval(this.silent.timer);
      if (!this.audio.paused) this.audio.pause();
      if (this.ytReady && this.mode === 'yt') { try { this.yt.stopVideo(); } catch (e) { /* rien */ } }
    }

    _fail(kind, code) {
      this.o.onError({ kind, code, track: this.track });
    }
  }

  window.RV40 = Object.assign(window.RV40 || {}, { Engine });
})();
