/* RV40 · éditeur de contenu (textes, images, liens) */
(async function () {
  'use strict';

  const { Store, youtubeId, playlistId } = window.RV40;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const HEADER = `/*
 * ===================================================================
 *  RV40 · Contenu de la compilation
 * ===================================================================
 *  Ce fichier contient TOUT le contenu du site : textes, liens YouTube,
 *  images. Le plus simple pour le modifier : ouvrir « editeur.html »
 *  (menu « ··· » du site → « Éditer les textes et images ») puis exporter.
 *
 *  Vous pouvez aussi l'éditer à la main (sur GitHub : bouton crayon) :
 *   - garder les guillemets "..." autour des textes,
 *   - pour un guillemet dans un texte, écrire \\" ,
 *   - une virgule entre chaque champ et entre chaque chanson.
 *
 *  Champs d'une chanson :
 *   title, artist, album, year  → infos du morceau
 *   memoryYear, place           → année et lieu du souvenir
 *   headline                    → titre court du souvenir
 *   text                        → le souvenir
 *   youtube                     → lien ou identifiant YouTube
 *   audio                       → (optionnel) fichier audio local, ex. "music/01.mp3"
 *   start / end                 → (optionnel) début / fin en secondes
 *   cover                       → pochette (fond d'écran et étiquette du vinyle)
 *   photos                      → (optionnel) liste de photos, ex. ["assets/photos/boum.jpg"]
 *   download                    → (optionnel) true : bouton « Télécharger la chanson »
 * ===================================================================
 */
`;

  /* ---------------- état ---------------- */
  const published = clone(window.RV40_DATA);
  let doc = null;           // { config, tracks, savedAt }
  let sel = 'settings';

  const saved = await Store.get('draft');
  if (saved && saved.tracks) { doc = saved; status(`Brouillon repris (modifié ${ago(saved.savedAt)})`); }
  else { doc = clone(published); status('Version publiée — aucune modification'); }
  doc.tracks.forEach((t) => { t.photos = t.photos || []; });

  let saveTimer = null;
  function touch() {
    clearTimeout(saveTimer);
    status('Modifications non enregistrées…');
    saveTimer = setTimeout(async () => {
      doc.savedAt = Date.now();
      try { await Store.set('draft', doc); status('Brouillon enregistré dans ce navigateur ✓'); }
      catch (e) { status('⚠ Impossible d’enregistrer le brouillon (navigation privée ?)'); }
    }, 400);
  }
  function status(t) { $('#status').textContent = t; }
  function ago(ts) { if (!ts) return ''; const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `le ${new Date(ts).toLocaleDateString('fr-FR')}`; }
  let tt = null;
  function toast(t, ms = 3000) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), ms); }

  const coverOf = (t) => t.cover || (youtubeId(t.youtube) ? `https://i.ytimg.com/vi/${youtubeId(t.youtube)}/hqdefault.jpg` : '');

  /* ---------------- liste ---------------- */
  function renderList() {
    $('#list').innerHTML = doc.tracks.map((t, i) => `
      <li draggable="true" data-i="${i}">
        <button class="tr-item ${sel === i ? 'on' : ''}" data-i="${i}">
          <span class="n">${i + 1}</span>
          <span class="c" style="background-image:url('${esc(coverOf(t))}')"></span>
          <span><b>${esc(t.title || 'Sans titre')}</b><i>${t.todo ? '<span class="warn">● à compléter</span> · ' : ''}${esc(t.artist || '')}${t.memoryYear ? ' · ' + esc(t.memoryYear) : ''}</i></span>
        </button>
      </li>`).join('');
    $$('.nav-item').forEach((b) => b.classList.toggle('on', b.dataset.i === sel));
    $$('#list .tr-item').forEach((b) => b.addEventListener('click', () => select(+b.dataset.i)));
    // glisser-déposer pour réordonner
    let from = null;
    $$('#list li').forEach((li) => {
      li.addEventListener('dragstart', (e) => { from = +li.dataset.i; e.dataTransfer.effectAllowed = 'move'; });
      li.addEventListener('dragover', (e) => { e.preventDefault(); li.classList.add('drag-over'); });
      li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
      li.addEventListener('drop', (e) => { e.preventDefault(); li.classList.remove('drag-over'); move(from, +li.dataset.i); });
    });
  }
  function move(from, to) {
    if (from == null || from === to || to < 0 || to >= doc.tracks.length) return;
    const [t] = doc.tracks.splice(from, 1);
    doc.tracks.splice(to, 0, t);
    if (typeof sel === 'number') sel = sel === from ? to : sel;
    touch(); renderList(); render();
  }
  $$('.nav-item').forEach((b) => b.addEventListener('click', () => select(b.dataset.i)));
  $('#b-add').addEventListener('click', () => {
    doc.tracks.push({ title: 'Nouvelle chanson', artist: '', album: '', year: '', memoryYear: '', place: '', headline: '', text: '', youtube: '', cover: '', photos: [] });
    touch(); select(doc.tracks.length - 1);
  });

  function select(i) { sel = i; renderList(); render(); $('#panel').scrollTop = 0; }

  /* ---------------- formulaires ---------------- */
  const field = (label, key, val, { cls = '', type = 'text', hint = '', ph = '' } = {}) => `
    <label class="f ${cls}"><span>${label}</span>
      ${type === 'area' ? `<textarea data-k="${key}" placeholder="${esc(ph)}">${esc(val)}</textarea>` : `<input type="${type}" data-k="${key}" value="${esc(val)}" placeholder="${esc(ph)}">`}
      ${hint ? `<small>${hint}</small>` : ''}</label>`;

  function render() {
    if (sel === 'settings') return renderSettings();
    if (sel === 'playlist') return renderPlaylist();
    renderTrack(sel);
  }

  function renderSettings() {
    const c = doc.config;
    const nSides = Math.ceil(doc.tracks.length / (c.tracksPerSide || 10));
    c.sides = c.sides || [];
    while (c.sides.length < nSides) c.sides.push({ name: `Face ${String.fromCharCode(65 + c.sides.length)}`, title: '' });
    $('#panel').innerHTML = `
      <div class="p-head"><div><h1>Réglages généraux</h1><p>Les textes de l’ouverture du cadeau, de la pochette et du livret.</p></div></div>
      <div class="grid" id="form">
        ${field('Prénom', 'person', c.person, { cls: 's4' })}
        ${field('Année de naissance', 'birthYear', c.birthYear, { cls: 's4', type: 'number', hint: 'Sert à calculer « Romain a 12 ans ».' })}
        ${field('Date d’anniversaire', 'birthday', c.birthday, { cls: 's4' })}
        ${field('Titre de la compilation', 'title', c.title, { cls: 's4' })}
        ${field('Sous-titre', 'subtitle', c.subtitle, { cls: 's8' })}
        ${field('Grand titre de l’écran du cadeau', 'giftLabel', c.giftLabel, { cls: 's12' })}
        ${field('« De la part de… »', 'giftMessage', c.giftMessage, { cls: 's12' })}
        ${field('Dédicace (pochette et livret)', 'dedication', c.dedication, { cls: 's12', type: 'area' })}
        ${field('Playlist YouTube Music (lien)', 'youtubePlaylist', c.youtubePlaylist, { cls: 's12', hint: 'Facultatif : ajoute un bouton « Ouvrir la playlist » dans le menu du site.', ph: 'https://music.youtube.com/playlist?list=…' })}
        <div class="sec">Faces du vinyle</div>
        ${field('Chansons par face', 'tracksPerSide', c.tracksPerSide, { cls: 's4', type: 'number' })}
        <div class="sides">${c.sides.slice(0, nSides).map((s, i) => `
          <div class="side-row"><input type="text" data-side="${i}" data-sk="name" value="${esc(s.name)}"><input type="text" data-side="${i}" data-sk="title" value="${esc(s.title)}" placeholder="Sous-titre de la face"></div>`).join('')}</div>
        <div class="sec">Avancé</div>
        ${field('Fichiers audio locaux (motif)', 'localAudioPattern', c.localAudioPattern, { cls: 's8', ph: 'music/{nn}.mp3', hint: 'Pour une écoute 100 % hors ligne : mettez des MP3 nommés 01.mp3, 02.mp3… dans un dossier « music » et écrivez ici <code>music/{nn}.mp3</code>. Sinon laissez vide (YouTube).' })}
        ${field('Durée d’un souvenir sans musique (s)', 'silentTrackSeconds', c.silentTrackSeconds, { cls: 's4', type: 'number' })}
      </div>`;
    $$('#form [data-k]').forEach((inp) => inp.addEventListener('input', () => {
      const k = inp.dataset.k;
      c[k] = inp.type === 'number' ? (inp.value === '' ? '' : +inp.value) : inp.value;
      touch();
      if (k === 'tracksPerSide') { clearTimeout(inp._t); inp._t = setTimeout(renderSettings, 600); }
    }));
    $$('#form [data-side]').forEach((inp) => inp.addEventListener('input', () => { c.sides[+inp.dataset.side][inp.dataset.sk] = inp.value; touch(); }));
  }

  function renderTrack(i) {
    const t = doc.tracks[i];
    if (!t) { sel = 'settings'; return render(); }
    const vid = youtubeId(t.youtube);
    $('#panel').innerHTML = `
      <div class="p-head">
        <div><h1>${i + 1}. ${esc(t.title || 'Sans titre')}</h1><p>${esc(t.artist || '')}</p></div>
        <div class="p-tools">
          <button class="btn" data-act="up" ${i === 0 ? 'disabled' : ''}>↑ Monter</button>
          <button class="btn" data-act="down" ${i === doc.tracks.length - 1 ? 'disabled' : ''}>↓ Descendre</button>
          <button class="btn" data-act="view">Voir sur le site ↗</button>
          <button class="btn danger" data-act="del">Supprimer</button>
        </div>
      </div>
      <div class="grid" id="form">
        ${t.todo ? `<div class="note"><span>⚠ ${esc(t.todo)}</span><button class="btn tiny" data-act="todo">C’est fait</button></div>` : ''}
        <div class="sec" style="margin-top:0;border:0;padding-top:0">La chanson</div>
        ${field('Titre', 'title', t.title)}
        ${field('Artiste', 'artist', t.artist)}
        ${field('Album', 'album', t.album, { cls: 's8' })}
        ${field('Année de sortie', 'year', t.year, { cls: 's4', type: 'number' })}
        ${field('Lien YouTube / YouTube Music', 'youtube', t.youtube, { cls: 's12', ph: 'https://music.youtube.com/watch?v=…', hint: 'Collez simplement le lien de la vidéo ou du titre.' })}
        <div class="media">
          <div class="yt-prev" id="ytp" style="${vid ? `background-image:url('https://i.ytimg.com/vi/${vid}/hqdefault.jpg')` : ''}">
            ${vid ? '<button title="Tester la lecture">▶</button>' : '<div class="bad">Aucune vidéo reconnue</div>'}
          </div>
          <div class="col" style="flex:1;min-width:220px">
            ${field('Début (secondes)', 'start', t.start || '', { type: 'number', ph: '0', hint: 'Facultatif, pour couper une intro.' })}
            ${field('Fin (secondes)', 'end', t.end || '', { type: 'number', ph: 'fin du morceau' })}
          </div>
        </div>
        <div class="sec">Le souvenir</div>
        ${field('Année du souvenir', 'memoryYear', t.memoryYear, { cls: 's3', type: 'number' })}
        ${field('Lieu', 'place', t.place, { cls: 's8' })}
        ${field('Titre du souvenir', 'headline', t.headline, { cls: 's12' })}
        ${field('Le souvenir', 'text', t.text, { cls: 's12', type: 'area' })}
        <div class="sec">Images</div>
        <div class="media">
          <div class="cover-prev" id="cov" style="${coverOf(t) ? `background-image:url('${esc(coverOf(t))}')` : ''}">${coverOf(t) ? '' : 'Pas de pochette'}</div>
          <div class="col">
            <b>Pochette</b>
            <small class="muted" style="max-width:360px">Sert de fond d’écran et d’étiquette au centre du vinyle. Format carré idéalement.</small>
            <button class="btn" data-act="cover">Choisir une image…</button>
            ${vid ? '<button class="btn" data-act="cover-yt">Utiliser l’image de la vidéo YouTube</button>' : ''}
            ${t.cover ? '<button class="btn danger" data-act="cover-del">Retirer la pochette</button>' : ''}
          </div>
        </div>
        <div class="f s12"><span>Photos souvenirs (affichées sous le texte, cliquables)</span></div>
        <div class="photos">
          ${t.photos.map((p, k) => `<div class="ph" style="background-image:url('${esc(p)}')"><button data-ph="${k}" title="Retirer">×</button></div>`).join('')}
          <button class="ph-add" data-act="photo">+ Ajouter des photos</button>
        </div>
        <div class="sec">Fichier audio (facultatif)</div>
        <div class="media">
          <div class="col" style="flex:1;min-width:260px">
            <small class="muted">Un fichier audio est prioritaire sur YouTube : idéal pour la chanson générée par IA, ou pour écouter sans internet.</small>
            ${t.audio && t.audio.startsWith('data:')
              ? `<div class="note" style="grid-column:auto"><span>🎵 Fichier importé (${(t.audio.length * 0.75 / 1048576).toFixed(1)} Mo) — il sera ajouté au dossier « music » à l’export.</span></div>`
              : field('Chemin du fichier', 'audio', t.audio || '', { cls: 's12', ph: 'music/01.mp3', hint: 'Ex. <code>music/40-chanson-ia.mp3</code> si le fichier est déjà dans le dossier du site.' })}
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn" data-act="audio">Choisir un fichier audio…</button>
              ${t.audio ? '<button class="btn" data-act="audio-test">▶ Écouter</button><button class="btn danger" data-act="audio-del">Retirer le fichier</button>' : ''}
            </div>
            <label style="display:flex;gap:10px;align-items:center;margin-top:6px"><input type="checkbox" data-act="dl" ${t.download ? 'checked' : ''}> Proposer un bouton « Télécharger la chanson » sur le site</label>
            <audio id="audio-test" controls hidden style="width:100%;margin-top:6px"></audio>
          </div>
        </div>
      </div>`;

    $$('#form [data-k]').forEach((inp) => inp.addEventListener('input', () => {
      const k = inp.dataset.k;
      let v = inp.value;
      if (inp.type === 'number') v = v === '' ? '' : +v;
      if ((k === 'start' || k === 'end' || k === 'audio') && v === '') delete t[k]; else t[k] = v;
      touch();
      if (k === 'title' || k === 'artist' || k === 'memoryYear') { $('.p-head h1').textContent = `${i + 1}. ${t.title || 'Sans titre'}`; $('.p-head p').textContent = t.artist || ''; renderListSoon(); }
      if (k === 'youtube') { clearTimeout(inp._t); inp._t = setTimeout(() => { renderTrack(i); renderList(); const n = $('#form [data-k="youtube"]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 700); }
    }));
    const btn = $('#ytp button');
    if (btn) btn.addEventListener('click', () => {
      const st = t.start ? `&start=${t.start}` : '';
      $('#ytp').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1${st}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    });
    $('#panel .p-tools').addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]'); if (!a) return;
      if (a.dataset.act === 'up') move(i, i - 1);
      if (a.dataset.act === 'down') move(i, i + 1);
      if (a.dataset.act === 'view') openPreview(i + 1);
      if (a.dataset.act === 'del' && confirm(`Supprimer « ${t.title} » ?`)) { doc.tracks.splice(i, 1); touch(); select(Math.min(i, doc.tracks.length - 1)); }
    });
    $('#form').addEventListener('click', async (e) => {
      const a = e.target.closest('[data-act]');
      const ph = e.target.closest('[data-ph]');
      if (ph) { t.photos.splice(+ph.dataset.ph, 1); touch(); renderTrack(i); return; }
      if (!a) return;
      const act = a.dataset.act;
      if (act === 'todo') { delete t.todo; touch(); renderTrack(i); renderList(); }
      if (act === 'cover') { const [f] = await pickFiles(false); if (f) { t.cover = await resize(f, 1000); touch(); renderTrack(i); renderList(); } }
      if (act === 'cover-yt') { t.cover = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`; touch(); renderTrack(i); renderList(); }
      if (act === 'cover-del') { t.cover = ''; touch(); renderTrack(i); renderList(); }
      if (act === 'audio') {
        const [f] = await pickFiles(false, 'audio/*');
        if (f) {
          if (f.size > 40 * 1048576) return toast('Fichier trop lourd (40 Mo maximum)');
          t.audio = await fileToDataURL(f); t.download = true; touch(); renderTrack(i);
          toast('Fichier audio importé ✓');
        }
      }
      if (act === 'audio-test') { const au = $('#audio-test'); au.src = t.audio; au.hidden = false; au.play().catch(() => {}); }
      if (act === 'audio-del') { delete t.audio; touch(); renderTrack(i); }
      if (act === 'dl') { if (a.checked) t.download = true; else delete t.download; touch(); }
      if (act === 'photo') { const fs = await pickFiles(true); for (const f of fs) t.photos.push(await resize(f, 1600)); if (fs.length) { touch(); renderTrack(i); } }
    });
  }
  let lt = null;
  function renderListSoon() { clearTimeout(lt); lt = setTimeout(renderList, 300); }

  /* ---------------- import d'une playlist YouTube ---------------- */
  function renderPlaylist() {
    $('#panel').innerHTML = `
      <div class="p-head"><div><h1>Importer une playlist YouTube</h1>
        <p>Collez le lien de la playlist (YouTube ou YouTube Music, publique ou « non répertoriée »).<br>Les vidéos seront associées aux chansons <b>dans l’ordre</b> : 1re vidéo → chanson 1, etc.</p></div></div>
      <div class="grid">
        <label class="f s12"><span>Lien de la playlist</span><input type="text" id="pl-url" value="${esc(doc.config.youtubePlaylist || '')}" placeholder="https://music.youtube.com/playlist?list=PL…"></label>
        <div class="f s12" style="display:flex;gap:8px;flex-direction:row"><button class="btn gold" id="pl-load">Lire la playlist</button></div>
      </div>
      <div id="pl-out"></div>`;
    $('#pl-load').addEventListener('click', async () => {
      const id = playlistId($('#pl-url').value);
      if (!id) return toast('Lien de playlist non reconnu');
      $('#pl-out').innerHTML = '<p class="muted">Lecture de la playlist…</p>';
      try {
        const ids = await readPlaylist(id);
        showPlaylist(ids, id);
      } catch (e) { $('#pl-out').innerHTML = `<p class="muted">Impossible de lire la playlist (${esc(e.message)}). Est-elle bien publique ou non répertoriée ? Êtes-vous connecté à internet ?</p>`; }
    });
  }
  function readPlaylist(list) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('délai dépassé')), 20000);
      const go = () => {
        $('#yt-hidden').innerHTML = '<div id="yt-pl"></div>';
        let tries = 0;
        const p = new YT.Player('yt-pl', {
          width: 320, height: 180,
          playerVars: { listType: 'playlist', list, autoplay: 0 },
          events: {
            onReady: () => {
              const poll = () => {
                const ids = p.getPlaylist && p.getPlaylist();
                if (ids && ids.length) { clearTimeout(timeout); resolve(ids); p.destroy(); }
                else if (++tries < 40) setTimeout(poll, 250);
                else { clearTimeout(timeout); reject(new Error('playlist vide ou privée')); }
              };
              poll();
            },
            onError: (e) => { clearTimeout(timeout); reject(new Error(`erreur YouTube ${e.data}`)); },
          },
        });
      };
      if (window.YT && YT.Player) return go();
      window.onYouTubeIframeAPIReady = go;
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => reject(new Error('YouTube injoignable')); document.head.appendChild(s);
    });
  }
  function showPlaylist(ids, list) {
    const rows = ids.map((v, k) => {
      const t = doc.tracks[k];
      const same = t && youtubeId(t.youtube) === v;
      return `<tr><td>${k + 1}</td><td><img src="https://i.ytimg.com/vi/${v}/mqdefault.jpg" alt=""></td><td>${t ? `<b>${esc(t.title)}</b><br><span class="muted">${esc(t.artist)}</span>` : '<span class="muted">(pas de chanson n° ' + (k + 1) + ')</span>'}</td><td class="${same ? 'same' : ''}">${same ? 'identique' : t ? 'sera remplacé' : ''}</td></tr>`;
    }).join('');
    $('#pl-out').innerHTML = `
      <p>${ids.length} vidéos trouvées pour ${doc.tracks.length} chansons. Vérifiez que les miniatures correspondent aux titres :</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold" id="pl-apply">Appliquer les liens</button></div>
      <table class="pl-table">${rows}</table>`;
    $('#pl-apply').addEventListener('click', () => {
      ids.forEach((v, k) => { if (doc.tracks[k]) doc.tracks[k].youtube = `https://music.youtube.com/watch?v=${v}`; });
      doc.config.youtubePlaylist = `https://music.youtube.com/playlist?list=${list}`;
      touch(); renderList(); toast('Liens appliqués ✓');
      showPlaylist(ids, list);
    });
  }

  /* ---------------- images ---------------- */
  function fileToDataURL(f) {
    return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(f); });
  }
  function pickFiles(multiple, accept = 'image/*') {
    return new Promise((resolve) => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = multiple;
      inp.onchange = () => resolve(Array.from(inp.files || []));
      inp.click();
    });
  }
  /** Redimensionne une image (JPEG) pour garder un site léger */
  function resize(file, max) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('image illisible'));
      img.src = URL.createObjectURL(file);
    });
  }

  /* ---------------- export ---------------- */
  function slug(s) { return String(s || 'image').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'image'; }
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i += 97) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  /** Remplace les images intégrées (data:) par des fichiers dans assets/ */
  function buildExport() {
    const out = clone(doc); delete out.savedAt;
    const files = [];
    out.tracks.forEach((t, i) => {
      const n = String(i + 1).padStart(2, '0');
      if (t.cover && t.cover.startsWith('data:')) {
        const path = `assets/covers/${n}-${slug(t.title)}-${hash(t.cover)}.jpg`;
        files.push({ path, data: t.cover }); t.cover = path;
      }
      t.photos = (t.photos || []).map((p, k) => {
        if (!p.startsWith('data:')) return p;
        const path = `assets/photos/${n}-${slug(t.title)}-${k + 1}-${hash(p)}.jpg`;
        files.push({ path, data: p }); return path;
      });
      if (t.audio && t.audio.startsWith('data:')) {
        const mime = (t.audio.match(/^data:([^;,]+)/) || [])[1] || 'audio/mpeg';
        const ext = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/flac': 'flac', 'audio/webm': 'webm' }[mime] || 'mp3';
        const path = `music/${n}-${slug(t.title)}.${ext}`;
        files.push({ path, data: t.audio }); t.audio = path;
      }
      Object.keys(t).forEach((k) => { if (t[k] === '' && ['start', 'end', 'audio'].includes(k)) delete t[k]; });
    });
    const js = `${HEADER}window.RV40_DATA = ${JSON.stringify({ config: out.config, tracks: out.tracks }, null, 2)};\n`;
    return { js, files, out };
  }
  const b64 = (d) => d.slice(d.indexOf(',') + 1);

  $('#b-export').addEventListener('click', async () => {
    const { js, files } = buildExport();
    const zip = new JSZip();
    zip.file('js/data.js', js);
    files.forEach((f) => zip.file(f.path, b64(f.data), { base64: true }));
    zip.file('LISEZ-MOI.txt', 'Glissez les dossiers « js », « assets » et « music » (s’ils sont présents) dans GitHub (Add file → Upload files), puis « Commit changes ».\nSur une copie locale : copiez-les dans le dossier du site en remplaçant les fichiers existants.\n');
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `rv40-modifications-${new Date().toISOString().slice(0, 10)}.zip`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast(`Export prêt : data.js${files.length ? ` + ${files.length} image(s)` : ''}. Voir « Comment publier ? »`, 5000);
  });

  /* ---------------- publication directe sur GitHub ---------------- */
  const GH = { get: (k) => localStorage.getItem('rv40gh.' + k) || '', set: (k, v) => localStorage.setItem('rv40gh.' + k, v), del: (k) => localStorage.removeItem('rv40gh.' + k) };
  function guessRepo() {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    const seg = location.pathname.split('/')[1];
    return m && seg ? `${m[1]}/${seg}` : 'vlouis9/RV40';
  }
  const utf8b64 = (str) => { const b = new TextEncoder().encode(str); let bin = ''; b.forEach((c) => { bin += String.fromCharCode(c); }); return btoa(bin); };
  async function ghApi(token, repo, path, method = 'GET', body) {
    const r = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const hint = r.status === 401 ? 'Jeton refusé (expiré ou incorrect).' : r.status === 403 || r.status === 404 ? 'Accès refusé : vérifiez le nom du dépôt et que le jeton a la permission « Contents : Read and write ».' : r.status === 422 ? 'Le site a été modifié entre-temps : réessayez.' : '';
      throw new Error(`${hint || 'Erreur GitHub'} (${r.status}${j.message ? ' · ' + j.message : ''})`);
    }
    return r.json();
  }
  async function publishToGitHub(token, repo, branch, onStep) {
    const { js, files, out } = buildExport();
    onStep('Lecture du site…');
    const ref = await ghApi(token, repo, `git/ref/heads/${branch}`);
    const head = await ghApi(token, repo, `git/commits/${ref.object.sha}`);
    const entries = [];
    const all = [...files.map((f) => ({ path: f.path, data: f.data })), { path: 'js/data.js', text: js }];
    let i = 0;
    for (const f of all) {
      onStep(`Envoi des fichiers (${++i}/${all.length})…`);
      const content = f.text != null ? utf8b64(f.text) : b64(f.data);
      const blob = await ghApi(token, repo, 'git/blobs', 'POST', { content, encoding: 'base64' });
      entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    }
    onStep('Enregistrement…');
    const tree = await ghApi(token, repo, 'git/trees', 'POST', { base_tree: head.tree.sha, tree: entries });
    const commit = await ghApi(token, repo, 'git/commits', 'POST', { message: 'Mise à jour depuis l’éditeur', tree: tree.sha, parents: [ref.object.sha] });
    await ghApi(token, repo, `git/refs/heads/${branch}`, 'PATCH', { sha: commit.sha });
    return out;
  }
  $('#b-publish').addEventListener('click', () => {
    $('#gh-repo').value = GH.get('repo') || guessRepo();
    $('#gh-branch').value = GH.get('branch') || 'main';
    $('#gh-token').value = GH.get('token');
    $('#gh-msg').textContent = '';
    $('#gh').showModal();
  });
  $('#gh-form').addEventListener('submit', (e) => {
    if (e.submitter && e.submitter.value === 'cancel') return;
    e.preventDefault();
    const repo = $('#gh-repo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
    const branch = $('#gh-branch').value.trim() || 'main', token = $('#gh-token').value.trim();
    const msg = $('#gh-msg'), go = $('#gh-go');
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) { msg.textContent = 'Renseignez le dépôt (propriétaire/nom) et le jeton.'; return; }
    go.disabled = true;
    publishToGitHub(token, repo, branch, (t) => { msg.textContent = t; }).then((out) => {
      GH.set('repo', repo); GH.set('branch', branch);
      if ($('#gh-remember').checked) GH.set('token', token); else GH.del('token');
      doc.config = out.config; doc.tracks = out.tracks; touch(); renderList(); render();
      $('#gh').close();
      toast('Publié ✓ Le site se met à jour dans 1 à 2 minutes (rechargez ensuite en forçant : Ctrl+Maj+R).', 8000);
    }).catch((err) => { msg.textContent = '⚠ ' + (err.message || err); }).finally(() => { go.disabled = false; });
  });

  // Écriture directe dans le dossier du site (Chrome / Edge)
  if ('showDirectoryPicker' in window) $('#b-save-folder').hidden = false;
  $('#b-save-folder').addEventListener('click', async () => {
    try {
      const dir = await window.showDirectoryPicker({ mode: 'readwrite' });
      try { await dir.getFileHandle('index.html'); } catch (e) { if (!confirm('Ce dossier ne semble pas être le dossier du site (pas de index.html). Continuer quand même ?')) return; }
      const { js, files, out } = buildExport();
      const write = async (path, content) => {
        const parts = path.split('/'); let d = dir;
        for (const p of parts.slice(0, -1)) d = await d.getDirectoryHandle(p, { create: true });
        const fh = await d.getFileHandle(parts[parts.length - 1], { create: true });
        const w = await fh.createWritable(); await w.write(content); await w.close();
      };
      for (const f of files) await write(f.path, await (await fetch(f.data)).blob());
      await write('js/data.js', js);
      // le brouillon pointe maintenant vers les fichiers écrits
      doc.config = out.config; doc.tracks = out.tracks; touch(); renderList(); render();
      toast('Site mis à jour dans le dossier ✓ (rechargez la page du site)', 5000);
    } catch (e) { if (e.name !== 'AbortError') toast('Écriture impossible : ' + e.message, 5000); }
  });

  $('#b-preview').addEventListener('click', () => openPreview());
  async function openPreview(n) {
    doc.savedAt = Date.now();
    await Store.set('draft', doc).catch(() => {});
    open(`index.html?draft&skip${n ? `&track=${n}` : ''}`, 'rv40-preview');
  }
  $('#b-reset').addEventListener('click', async () => {
    if (!confirm('Oublier toutes les modifications non exportées et repartir de la version publiée ?')) return;
    await Store.del('draft');
    doc = clone(published); doc.tracks.forEach((t) => { t.photos = t.photos || []; });
    status('Version publiée — aucune modification'); renderList(); render();
  });
  $('#b-help').addEventListener('click', () => $('#help').showModal());

  renderList();
  render();
})();
