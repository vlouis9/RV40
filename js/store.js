/* RV40 · chargement des données + brouillon de l'éditeur (IndexedDB) */
(function () {
  'use strict';

  const DB_NAME = 'rv40', STORE = 'kv';

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('no-idb'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function tx(mode, fn) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const r = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(r && r.result);
      t.onerror = () => reject(t.error);
    });
  }
  const Store = {
    get: (k) => tx('readonly', (s) => s.get(k)).catch(() => undefined),
    set: (k, v) => tx('readwrite', (s) => s.put(v, k)),
    del: (k) => tx('readwrite', (s) => s.delete(k)).catch(() => undefined),
  };

  /** Extrait l'identifiant d'une vidéo YouTube depuis un lien (youtube.com, youtu.be, music.youtube.com…) */
  function youtubeId(v) {
    if (!v) return '';
    v = String(v).trim();
    if (/^[\w-]{11}$/.test(v)) return v;
    const m = v.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/|\/live\/|\/v\/)([\w-]{11})/);
    return m ? m[1] : '';
  }
  /** Extrait l'identifiant d'une playlist YouTube */
  function playlistId(v) {
    if (!v) return '';
    const m = String(v).match(/[?&]list=([\w-]+)/);
    return m ? m[1] : (/^[\w-]{12,}$/.test(v.trim()) ? v.trim() : '');
  }

  function normalize(raw) {
    const data = JSON.parse(JSON.stringify(raw || { config: {}, tracks: [] }));
    const c = data.config = Object.assign({
      person: 'Romain', birthYear: 1986, title: 'RV40', subtitle: '', giftLabel: '', giftMessage: '', dedication: '',
      youtubePlaylist: '', sides: [], tracksPerSide: 10, localAudioPattern: '', silentTrackSeconds: 30,
    }, data.config || {});
    c.tracksPerSide = Math.max(1, parseInt(c.tracksPerSide, 10) || 10);
    data.tracks = (data.tracks || []).map((t, i) => {
      const tr = Object.assign({ title: '', artist: '', album: '', year: '', memoryYear: '', place: '', headline: '', text: '', author: '', youtube: '', audio: '', cover: '', photos: [] }, t);
      tr.index = i;
      tr.n = i + 1;
      tr.videoId = youtubeId(tr.youtube);
      tr.photos = Array.isArray(tr.photos) ? tr.photos.filter(Boolean) : [];
      tr.sideIndex = Math.floor(i / c.tracksPerSide);
      tr.coverSrc = tr.cover || (tr.videoId ? `https://i.ytimg.com/vi/${tr.videoId}/hqdefault.jpg` : '');
      return tr;
    });
    return data;
  }

  /** Données à afficher : publiées, ou brouillon de l'éditeur si l'URL contient ?draft */
  async function loadData() {
    const params = new URLSearchParams(location.search);
    if (params.has('draft')) {
      const draft = await Store.get('draft');
      if (draft) return { data: normalize(draft), draft: true };
    }
    return { data: normalize(window.RV40_DATA), draft: false };
  }

  window.RV40 = Object.assign(window.RV40 || {}, { Store, youtubeId, playlistId, normalize, loadData });
})();
