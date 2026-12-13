/* ==========================================================================
   Mouad Films - page de lecture : lecteur multi-sources + episodes.
   ========================================================================== */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = MF.esc;

const MF_SEASONS_DIR = 'assets/js/seasons/';
const Q = new URLSearchParams(location.search);
const STATE = {
  id: Number(Q.get('id')) || null,
  type: Q.get('type') === 'tv' ? 'tv' : 'movie',
  season: Number(Q.get('s')) || 1,
  episode: Number(Q.get('e')) || 1,
  source: (function () {
    const saved = MF.prefs.source;
    const ls = localStorage.getItem('mouadtv-source');
    const first = SOURCES[0] && SOURCES[0].id;
    if (saved && SOURCES.some(function (s) { return s.id === saved; })) return saved;
    if (ls && SOURCES.some(function (s) { return s.id === ls; })) return ls;
    return first;
  })(),
  item: null,
};

function findItem() {
  if (!STATE.id) return null;
  return MF.byId(STATE.id);
}

function buildUrl(source, it, season, episode) {
  const tpl = it.type === 'movie' ? source.movie : source.tv;
  return tpl
    .replace(/\{id\}/g, it.id)
    .replace(/\{season\}/g, season || 1)
    .replace(/\{episode\}/g, episode || 1)
    .replace(/\{title\}/g, encodeURIComponent(it.title || ''));
}

function currentSource() {
  return SOURCES.find(function (s) { return s.id === STATE.source; }) || SOURCES[0];
}

function getEpisodes() {
  const it = STATE.item;
  if (!it || it.type !== 'tv' || !it.seasons) return null;
  return it.seasons.find(function (s) { return s.season === STATE.season; }) || it.seasons[0];
}

/* ---------- Anti-ads ----------
   Les hebergeurs ouvrent leurs pubs dans une NOUVELLE fenetre (window.open ou
   target=_blank). On les laisse dans l'iframe mais on coupe ces ouvertures :
   - window.open est neutralise dans notre page
   - un seul onglet autorise par clic (le bouton "Nouvel onglet" du site)
   - les liens _blank ajoutes par erreur sont interceptes                        */
(function antiAds() {
  // On garde la reference native pour notre propre bouton "Nouvel onglet".
  const nativeOpen = window.open ? window.open.bind(window) : null;

  // Toute tentative venue de notre page (pas du bouton) est ignoree.
  let allowOnce = false;
  /* Le bouton "Nouvel onglet" n'ouvre JAMAIS l'hebergeur directement : il
     ouvre player.html, une page du site qui rejoue la video dans un iframe
     aux memes restrictions que watch.html. L'onglet garde donc l'anti-pub. */
  window.mfOpenTab = function (url) {
    if (!nativeOpen) return;
    allowOnce = true;
    nativeOpen('player.html?url=' + encodeURIComponent(url), '_blank', 'noopener,noreferrer');
    allowOnce = false;
  };

  try {
    window.open = function (url, target, features) {
      if (allowOnce && nativeOpen) return nativeOpen(url, target, features);
      return null;
    };
  } catch (e) {}
})();

/* ---------- Lecteur ---------- */
function play(opts) {
  const it = STATE.item;
  if (!it) return;
  const src = currentSource();
  const url = buildUrl(src, it, STATE.season, STATE.episode);
  const poster = $('#playerPoster'), ov = $('#overlay'), txt = $('#overlayText');
  const note = $('#srcNote');
  poster.hidden = true;
  if (note) { note.hidden = true; note.innerHTML = ''; }
  mountFrame(url);
  if (ov) {
    ov.classList.add('show');
    if (txt) txt.textContent = 'Chargement du ' + src.name + '...';
  }
  $$('.src-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.src === src.id); });
  hideOverlaySoon();
  if (opts !== false) scheduleSourceHint(src);
  const tt = $('#toolbarTitle');
  if (tt) tt.textContent = it.title + (it.type === 'tv' ? ' \u00b7 S' + STATE.season + 'E' + STATE.episode : '');
  document.title = it.title + ' - Mouad Films';
  MF.markSeen(it.id, STATE.season, STATE.episode);
}

/* Remplace l'iframe. On ne met PAS de sandbox : plusieurs hebergeurs (VidRock)
   refusent de lire la video dans un iframe sandboxe ("Sandbox Not Allowed").

   Le blocage des publicites se fait avec la politique de permissions de
   l'iframe (attribut allow) : on n'accorde QUE ce qui sert a lire une video.
   'popup', 'top-navigation' et 'payment' ne sont donc pas delegues, ce qui
   empeche l'hebergeur d'ouvrir des fenetres publicitaires ou de rediriger
   notre page, tout en le laissant fonctionner normalement. En plus :
   1. referrerpolicy=origin  -> pas de fuite d'URL vers les regies
   2. window.open neutralise + liens _blank bloques dans notre propre page
   3. le premier clic est consomme par le bouclier anti-pop-up */
function mountFrame(url) {
  const host = $('#playerFrame');
  if (!host) return;
  const old = $('#player');
  if (old) old.remove();
  const f = document.createElement('iframe');
  f.id = 'player';
  f.title = 'Lecteur';
  /* Anti-pub : "popup=()" retire explicitement au lecteur le droit d'ouvrir
     une fenetre. Sans cette interdiction, un clic sur play, plein ecran ou
     sous-titres ouvrait une page publicitaire. Pas de sandbox : VidRock
     refuse de diffuser des qu'il y en a un ("Sandbox Not Allowed"). */
  f.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write; popup=()');
  f.setAttribute('allowfullscreen', '');
  f.setAttribute('referrerpolicy', 'origin');
  f.addEventListener('load', function () {
    const o = $('#overlay');
    if (o) o.classList.remove('show');
  });
  f.src = url;
  host.appendChild(f);
  armShield();
}

/* ---------- Bouclier anti-pub ----------
   Les hebergeurs declenchent leurs pop-ups au premier clic dans le lecteur.
   On pose une couche transparente : le premier clic est consomme par le site
   (aucune fenetre ne peut s'ouvrir), les suivants passent au lecteur. */
function armShield() {
  const sh = $('#shield');
  if (!sh) return;
  sh.hidden = false;
  const f = $('#player');
  if (f) f.style.pointerEvents = 'none';
}

function releaseShield() {
  const sh = $('#shield');
  if (sh) sh.hidden = true;
  const f = $('#player');
  if (f) f.style.pointerEvents = '';
  // On ne rearme pas tout de suite : le lecteur a deja eu son premier clic.
  window.__shieldUsed = true;
}

function initShield() {
  const sh = $('#shield');
  if (!sh) return;
  sh.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    releaseShield();
  });
  // Si la source change / recharge, on rearme.
  ['btnReload', 'srcNext'].forEach(function (id) {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { window.__shieldUsed = false; });
  });
  $$('.src-btn').forEach(function () {});
}

function hideOverlaySoon() {
  clearTimeout(window.__ovTimer);
  window.__ovTimer = setTimeout(function () {
    const ov = $('#overlay');
    if (ov) ov.classList.remove('show');
  }, 6000);
}

/* Si la source ne repond pas, on propose le serveur suivant.
   Le changement est automatique une fois, puis on laisse l'utilisateur choisir. */
function switchSource(next, auto) {
  window.__shieldUsed = false;
  STATE.source = next.id;
  MF.prefs.source = next.id;
  MF.savePrefs();
  try { localStorage.setItem('mouadtv-source', next.id); } catch (e) {}
  renderSources();
  play(auto ? { auto: true } : {});
}

function scheduleSourceHint(src) {
  clearTimeout(window.__hintTimer);
  window.__tried = window.__tried || {};
  window.__hintTimer = setTimeout(function () {
    // On ne propose d'abord que les serveurs sans publicite connue, puis les autres.
    const clean = SOURCES.filter(function (s) { return s.tag === 'Sans pub'; });
    const order = clean.length ? clean.concat(SOURCES.filter(function (s) { return s.tag !== 'Sans pub'; })) : SOURCES;
    const idx = order.findIndex(function (s) { return s.id === src.id; });
    const next = order[(idx + 1) % order.length];
    const note = $('#srcNote');
    if (!note || !next || next.id === src.id) return;

    // Plus de bascule automatique : elle renvoyait les utilisateurs vers une
    // source publicitaire alors que le lecteur fonctionnait deja. On propose.
    note.innerHTML = 'La video ne se lance pas ? <button class="linklike" id="srcNext" type="button">Essayez ' + next.name + '</button>';
    note.hidden = false;
    const b = $('#srcNext');
    if (b) b.addEventListener('click', function () { switchSource(next, false); });
  }, 10000);
}

function renderSources() {
  const box = $('#sources');
  if (!box) return;
  $$('.src-btn', box).forEach(function (b) { b.remove(); });
  SOURCES.forEach(function (s, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'src-btn' + (s.id === STATE.source ? ' active' : '');
    b.dataset.src = s.id;
    b.textContent = s.name;
    if (s.tag) {
      const t = document.createElement('em');
      t.className = 'src-tag';
      t.textContent = s.tag;
      b.appendChild(t);
    }
    if (i === 0) b.appendChild(document.createTextNode(' \u00b7 conseille'));
    b.addEventListener('click', function () {
      STATE.source = s.id;
      MF.prefs.source = s.id;
      MF.savePrefs();
      try { localStorage.setItem('mouadtv-source', s.id); } catch (e) {}
      $$('.src-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      window.__shieldUsed = false;
      play();
    });
    box.appendChild(b);
  });
}

/* ---------- Fiche ---------- */
function renderInfo() {
  const it = STATE.item;
  if (!it) {
    $('#titleName').textContent = 'Titre introuvable';
    $('#titleDesc').textContent = 'Ce titre n\'est plus disponible dans le catalogue.';
    $('#posterTitle').textContent = 'Titre introuvable';
    const pi = $('#posterImg'); if (pi) pi.hidden = true;
    return;
  }
  document.title = it.title + ' - Mouad Films';
  const poster = $('#posterImg'), post = $('#titlePoster');
  if (it.backdrop || it.poster) poster.src = it.backdrop || it.poster;
  poster.alt = it.title;
  if (it.poster) post.src = it.poster; else post.hidden = true;
  $('#posterTitle').textContent = it.title;
  $('#posterHint').textContent = it.type === 'tv'
    ? 'Serie \u00b7 S' + STATE.season + 'E' + STATE.episode
    : 'Film \u00b7 ' + (it.year || '') + ' \u00b7 Pret a lire';
  $('#titleName').textContent = it.title;
  const pills = [];
  pills.push('<span class="meta-pill">' + MF.typeLabel(it) + '</span>');
  if (it.year) pills.push('<span class="meta-pill">' + it.year + '</span>');
  if (it.rating) pills.push('<span class="meta-pill rate">\u2605 ' + it.rating.toFixed(1) + '</span>');
  if (it.votes) pills.push('<span class="meta-pill">' + it.votes + ' votes</span>');
  (it.genres || []).slice(0, 3).forEach(function (g) { pills.push('<span class="meta-pill">' + esc(g) + '</span>'); });
  const nbS = (it.seasons && it.seasons.length) || it.seasonCount || 0;
  if (it.type === 'tv' && nbS) {
    pills.push('<span class="meta-pill">' + nbS + ' saison' + (nbS > 1 ? 's' : '') + '</span>');
  }
  $('#titleMeta').innerHTML = pills.join('');
  $('#titleDesc').textContent = it.overview || '';
  $('#toolbarTitle').textContent = it.title;
  renderSources();
  paintListBtn();
}

function paintListBtn() {
  const b = $('#btnList');
  if (!b || !STATE.item) return;
  const on = MF.inList(STATE.item.id);
  b.innerHTML = (on ? MF_ICONS.bookmark : '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>') +
    '<span>' + (on ? 'Dans ma liste' : 'Ma liste') + '</span>';
}
/* ---------- Episodes ---------- */
function episodeNumber(ep, i) {
  return ep.n || i + 1;
}

function renderEpisodes() {
  const it = STATE.item;
  const box = $('#episodes');
  if (!it || it.type !== 'tv' || !it.seasons || !it.seasons.length) {
    if (box) box.hidden = true;
    return;
  }
  box.hidden = false;
  const sel = $('#seasonSel');
  if (sel) {
    sel.innerHTML = it.seasons.map(function (s) {
      return '<option value="' + s.season + '"' + (s.season === STATE.season ? ' selected' : '') + '>Saison ' + s.season + ' (' + s.episodes.length + ' ep.)</option>';
    }).join('');
    sel.onchange = function () {
      STATE.season = Number(sel.value);
      STATE.episode = 1;
      syncUrl();
      renderEpisodes();
      play();
    };
  }
  const cur = getEpisodes();
  const list = $('#episodesList');
  if (list && cur) {
    list.innerHTML = cur.episodes.map(function (ep, i) {
      const n = episodeNumber(ep, i);
      return '<button class="ep-item' + (n === STATE.episode ? ' active' : '') + '" data-e="' + n + '" type="button">' +
        '<span class="ep-num">' + n + '</span>' +
        '<span class="ep-txt"><b>' + esc(ep.name || 'Episode ' + n) + '</b>' +
        '<span>' + (ep.runtime ? ep.runtime + ' min' : (ep.air || '')) + '</span></span>' +
      '</button>';
    }).join('');
    $$('.ep-item', list).forEach(function (b) {
      b.addEventListener('click', function () {
        STATE.episode = Number(b.dataset.e);
        syncUrl();
        renderEpisodes();
        play();
      });
    });
  }
  const prev = $('#btnEprev'), next = $('#btnEnext');
  if (prev && next) {
    const seasons = it.seasons;
    const idxS = seasons.findIndex(function (s) { return s.season === STATE.season; });
    const eps = (seasons[idxS] || { episodes: [] }).episodes;
    const idxE = eps.findIndex(function (ep, i) { return episodeNumber(ep, i) === STATE.episode; });
    prev.disabled = idxS === 0 && idxE <= 0;
    next.disabled = idxS === seasons.length - 1 && idxE >= eps.length - 1;
    prev.onclick = function () { goEpisode(-1); };
    next.onclick = function () { goEpisode(1); };
  }
}

function goEpisode(dir) {
  const it = STATE.item;
  const seasons = it.seasons;
  const idxS = seasons.findIndex(function (s) { return s.season === STATE.season; });
  const eps = seasons[idxS].episodes;
  const idxE = eps.findIndex(function (ep, i) { return episodeNumber(ep, i) === STATE.episode; });
  let ns = idxS, ne = idxE + dir;
  if (ne >= eps.length) {
    if (idxS + 1 < seasons.length) { ns = idxS + 1; ne = 0; } else ne = eps.length - 1;
  }
  if (ne < 0) {
    if (idxS - 1 >= 0) { ns = idxS - 1; ne = seasons[idxS - 1].episodes.length - 1; } else ne = 0;
  }
  STATE.season = seasons[ns].season;
  STATE.episode = episodeNumber(seasons[ns].episodes[ne], ne);
  syncUrl();
  renderEpisodes();
  play();
}

function syncUrl() {
  let u = 'watch.html?id=' + STATE.id + '&type=' + STATE.type;
  if (STATE.type === 'tv') u += '&s=' + STATE.season + '&e=' + STATE.episode;
  history.replaceState(null, '', u);
}

/* ---------- Colonne laterale ---------- */
function renderSide() {
  const box = $('#sideList');
  if (!box) return;
  const it = STATE.item;
  const pool = CATALOGUE.filter(function (x) {
    if (it && x.id === it.id) return false;
    if (!it) return true;
    return x.category === it.category || (x.genres || []).some(function (g) { return (it.genres || []).indexOf(g) > -1; });
  });
  const list = (pool.length ? pool : CATALOGUE).slice(0, 8);
  box.innerHTML = list.map(function (x) {
    const img = x.poster ? '<img src="' + esc(x.poster) + '" alt="" loading="lazy" />' : '<span></span>';
    return '<a class="side-item" href="' + MF.watchHref(x) + '">' + img +
      '<div><b>' + esc(x.title) + '</b><span>' + (x.year || '') + ' \u00b7 ' + MF.typeLabel(x) + '</span></div></a>';
  }).join('');
}

/* ---------- Boutons ---------- */
function initToolbar() {
  const reload = $('#btnReload');
  if (reload) reload.addEventListener('click', function () { play(); });

  const pop = $('#btnPop');
  if (pop) pop.addEventListener('click', function () {
    if (!STATE.item) return;
    window.mfOpenTab(buildUrl(currentSource(), STATE.item, STATE.season, STATE.episode));
  });

  const full = $('#btnFull');
  if (full) full.addEventListener('click', function () {
    const card = $('.player-card');
    if (!document.fullscreenElement && card.requestFullscreen) card.requestFullscreen();
    else if (document.exitFullscreen && document.fullscreenElement) document.exitFullscreen();
  });

  const list = $('#btnList');
  if (list) list.addEventListener('click', function () {
    if (!STATE.item) return;
    const added = MF.toggleList(STATE.item.id);
    paintListBtn();
    const f = $('#flash');
    if (f) {
      f.textContent = added ? 'Ajoute a Ma liste.' : 'Retire de Ma liste.';
      f.classList.add('show');
      clearTimeout(window.__flashT);
      window.__flashT = setTimeout(function () { f.classList.remove('show'); }, 2400);
    }
  });

  const big = $('#bigPlay');
  if (big) big.addEventListener('click', function () { play(); });

  const frame = $('#player');
  if (frame) frame.addEventListener('load', function () {
    const ov = $('#overlay');
    if (ov) ov.classList.remove('show');
  });

  document.addEventListener('mf:list', paintListBtn);
}

/* ---------- Saisons a la demande ----------
   Le catalogue de base reste leger : les episodes de chaque serie sont
   charges seulement quand on ouvre cette serie (assets/js/seasons/<id>.js). */
function loadSeasons(it) {
  if (!it || it.type !== 'tv' || it.seasons) return Promise.resolve(it);
  if (it.__seasonsLoading) return it.__seasonsLoading;
  it.__seasonsLoading = new Promise(function (resolve) {
    const s = document.createElement('script');
    s.src = MF_SEASONS_DIR + it.id + '.js';
    s.async = true;
    s.onload = function () {
      const data = window.MF_SEASONS && window.MF_SEASONS[it.id];
      if (data && data.length) it.seasons = data;
      resolve(it);
    };
    s.onerror = function () { resolve(it); };
    document.head.appendChild(s);
  });
  return it.__seasonsLoading;
}

/* Monte la page pour le titre demande. */
function boot() {
  if (!STATE.item) {
    renderInfo();
    renderSide();
    initToolbar();
    return;
  }
  STATE.type = STATE.item.type;
  renderInfo();
  renderSide();
  initToolbar();
  const copy = $('#copy');
  if (copy) copy.textContent = SITE.name + ' \u00b7 ' + new Date().getFullYear() + ' \u00b7 Tous droits reserves.';
  if (STATE.type === 'tv') {
    loadSeasons(STATE.item).then(function () {
      if (STATE.item.seasons && STATE.item.seasons.length) {
        const hasSeason = STATE.item.seasons.some(function (s) { return s.season === STATE.season; });
        if (!hasSeason) STATE.season = STATE.item.seasons[0].season;
      }
      renderInfo();
      renderEpisodes();
      play();
    });
    return;
  }
  play();
}

document.addEventListener('DOMContentLoaded', function () {
  initShield();
  STATE.item = findItem();
  /* Le catalogue arrive par tranches : le titre demande peut ne pas encore
     etre charge. On laisse le chargement se finir puis on monte la page. */
  if (!STATE.item && typeof MF_LOAD_CATALOGUE === 'function') {
    boot();
    MF_LOAD_CATALOGUE().then(function () {
      STATE.item = findItem();
      if (STATE.item) boot();
    });
    return;
  }
  boot();
});