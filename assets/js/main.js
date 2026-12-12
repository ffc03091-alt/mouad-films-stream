/* ==========================================================================
   Mouad Films - page d'accueil : hero, rails, catalogue, ma liste, reglages.
   S'appuie sur shell.js (MF) charge avant.
   ========================================================================== */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = MF.esc;

const UI = { filter: 'all', query: '' };

/* ---------- Donnees derivees ---------- */
const MOVIES = CATALOGUE.filter(function (i) { return i.type === 'movie'; });
const SERIES = CATALOGUE.filter(function (i) { return i.type === 'tv' && i.category !== 'anime'; });
const ANIME = CATALOGUE.filter(function (i) { return i.category === 'anime'; });

function score(it) {
  return (it.rating || 0) * 10 + Math.log10((it.votes || 0) + 10) * 4;
}
function byScore(a, b) { return score(b) - score(a); }
function byYear(a, b) { return (b.year || 0) - (a.year || 0) || byScore(a, b); }

/* ---------- Carte ---------- */
function card(it, opts) {
  opts = opts || {};
  const prog = opts.progress || 0;
  const poster = it.poster
    ? '<img src="' + esc(it.poster) + '" alt="' + esc(it.title) + '" loading="lazy" />'
    : '<span class="card-noposter">' + esc((it.title || '?').slice(0, 1)) + '</span>';
  const rating = it.rating ? '<span class="card-rate">' + MF_ICONS.star + it.rating.toFixed(1) + '</span>' : '';
  const badge = opts.badge ? '<span class="card-badge">' + opts.badge + '</span>' : '';
  const bar = prog > 0 ? '<span class="card-progress"><i style="width:' + Math.round(prog * 100) + '%"></i></span>' : '';
  const tags = (it.genres || []).slice(0, 2).map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('');
  const desc = (it.overview || '').slice(0, 110) + ((it.overview || '').length > 110 ? '...' : '');
  return (
    '<a class="card' + (opts.wide ? ' wide' : '') + '" href="' + MF.watchHref(it, opts.s, opts.e) + '" data-id="' + it.id + '">' +
      '<div class="card-poster">' + poster + badge + rating +
        '<span class="card-play"><span>' + MF_ICONS.play + '</span></span>' +
        '<span class="card-overlay"><div class="c-tags">' + tags + '</div><p>' + esc(desc) + '</p></span>' + bar +
      '</div>' +
      '<div class="card-info"><h3>' + esc(it.title) + '</h3>' +
        '<p>' + (it.year || '-') + ' &middot; ' + MF.typeLabel(it) + '</p></div>' +
    '</a>'
  );
}

function fillTrack(id, items, opts) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = items.length ? items.map(function (it) { return card(it, opts); }).join('') : '<p class="empty">Rien a afficher pour le moment.</p>';
}

/* ---------- Hero ---------- */
let heroItem = null;
function renderHero() {
  const feat = CATALOGUE.filter(function (i) { return i.backdrop; }).sort(byScore)[0] || CATALOGUE[0];
  heroItem = feat;
  if (!feat) return;
  const bg = $('#heroBg');
  if (bg) { bg.src = feat.backdrop || feat.poster; bg.alt = feat.title; }
  const t = $('#heroTitle'); if (t) t.textContent = feat.title;
  const d = $('#heroDesc'); if (d) d.textContent = feat.overview || '';
  const tag = $('#heroTag'); if (tag) tag.textContent = MF.typeLabel(feat) + ' &agrave; la une'.replace('&agrave;', 'a');
  const meta = $('#heroMeta');
  if (meta) {
    const parts = [];
    if (feat.year) parts.push('<span>' + feat.year + '</span>');
    if (feat.rating) parts.push('<span class="imdb">IMDb ' + feat.rating.toFixed(1) + '</span>');
    if (feat.votes) parts.push('<span>' + feat.votes + ' votes</span>');
    if (feat.type === 'tv' && feat.seasonCount) parts.push('<span>' + feat.seasonCount + ' saison' + (feat.seasonCount > 1 ? 's' : '') + '</span>');
    parts.push('<span>' + esc((feat.genres || []).slice(0, 2).join(' / ')) + '</span>');
    meta.innerHTML = parts.join('');
  }
  const w = $('#heroWatch'); if (w) w.href = MF.watchHref(feat);
  const i = $('#heroInfo'); if (i) i.href = 'watch.html?id=' + feat.id + '&type=' + feat.type;
  paintHeroList();
}

function paintHeroList() {
  const b = $('#heroList');
  if (!b || !heroItem) return;
  const on = MF.inList(heroItem.id);
  b.innerHTML = (on ? MF_ICONS.bookmark : '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>') +
    (on ? ' Dans ma liste' : ' Ma liste');
}

/* ---------- Rails ---------- */
function renderRails() {
  fillTrack('recoTrack', CATALOGUE.slice().sort(byScore).slice(0, 20));
  const trend = CATALOGUE.slice().sort(function (a, b) { return (b.votes || 0) - (a.votes || 0); }).slice(0, 20);
  fillTrack('trendTrack', trend);
  fillTrack('popMovies', MOVIES.slice().sort(byScore).slice(0, 20));
  fillTrack('newMovies', MOVIES.slice().filter(function (i) { return i.year; }).sort(byYear).slice(0, 20));
  fillTrack('popSeries', SERIES.slice().sort(byScore).slice(0, 20));
  fillTrack('animeTrack', ANIME.slice().sort(byScore));
  const lm = $('#moviesCount'); if (lm) lm.textContent = MOVIES.length + ' films';
  const ls = $('#seriesCount'); if (ls) ls.textContent = SERIES.length + ' series';
  const la = $('#animeCount'); if (la) la.textContent = ANIME.length + ' anime';
  const sports = CATALOGUE.filter(function (i) {
    return (i.genres || []).some(function (g) { return /sport|boxe|foot|golf|formule/i.test(g); });
  });
  fillTrack('sportsTrack', sports.length ? sports : CATALOGUE.slice().sort(byScore).slice(0, 10));

  // fleches des rails
  $$('.rail-nav').forEach(function (nav) {
    const target = document.getElementById(nav.dataset.for);
    if (!target || nav.dataset.ready) return;
    nav.dataset.ready = '1';
    nav.innerHTML = '<button class="rail-btn" data-dir="-1" aria-label="Precedent">' + MF_ICONS.chevL + '</button>' +
      '<button class="rail-btn" data-dir="1" aria-label="Suivant">' + MF_ICONS.chevR + '</button>';
    nav.addEventListener('click', function (e) {
      const b = e.target.closest('.rail-btn');
      if (!b) return;
      target.scrollBy({ left: Number(b.dataset.dir) * Math.max(320, target.clientWidth * 0.8), behavior: 'smooth' });
    });
    // boutons a l'interieur de la carte : retour visuel
  });
  $$('.card-play').forEach(function (p) { p.addEventListener('click', function (e) { }); });
}

/* ---------- Continuer a regarder ---------- */
function renderContinue() {
  const el = document.getElementById('continueTrack');
  const cnt = document.getElementById('cwCount');
  const seen = MF.seen();
  const items = seen.map(function (s) { return { it: MF.byId(s.id), s: s }; }).filter(function (x) { return x.it; });
  const fallback = CATALOGUE.slice().sort(byScore).slice(0, 8).map(function (it, i) {
    return { it: it, s: { season: 1, episode: 1, progress: [0.62, 0.35, 0.8, 0.22, 0.5, 0.9, 0.41, 0.7][i % 8] } };
  });
  const list = items.length ? items : fallback;
  if (cnt) cnt.textContent = items.length ? 'Reprenez ou vous en etiez' : 'Suggestions de reprise';
  if (el) {
    el.innerHTML = list.slice(0, 12).map(function (x) {
      const epBadge = x.it.type === 'tv' && x.s.episode ? 'S' + x.s.season + ' E' + x.s.episode : '';
      return card(x.it, { progress: x.s.progress, s: x.s.season, e: x.s.episode, badge: epBadge });
    }).join('');
  }
}
/* ---------- Catalogue + filtres ---------- */
function matches(it) {
  const f = UI.filter;
  if (f === 'film' && it.type !== 'movie') return false;
  if (f === 'serie' && (it.type !== 'tv' || it.category === 'anime')) return false;
  if (f === 'anime' && it.category !== 'anime') return false;
  if (/^(action|scifi|comedie|drama|horreur|romance|thriller|crime|fantastique|famille|guerre|histoire)$/.test(f)) {
    const g = (it.genres || []).map(MF.norm);
    if (!g.some(function (x) { return x === f || x.indexOf(f) === 0; }) && it.category !== f) return false;
  }
  if (UI.query) {
    const q = MF.norm(UI.query);
    const hay = MF.norm([it.title, it.originalTitle, (it.genres || []).join(' '), it.year].join(' '));
    if (hay.indexOf(q) === -1) return false;
  }
  return true;
}

function renderFilters() {
  const box = $('#filters');
  if (!box) return;
  box.innerHTML = CATEGORIES.map(function (c) {
    return '<button class="pill' + (c.id === UI.filter ? ' active' : '') + '" data-f="' + c.id + '" type="button">' + c.label + '</button>';
  }).join('');
}

/* Le catalogue contient des milliers de titres : on affiche par tranches. */
const PAGE_SIZE = 60;
let catShown = PAGE_SIZE;
let catList = [];

function renderCatalogue(reset) {
  const grid = $('#flamGrid');
  if (!grid) return;
  catList = CATALOGUE.filter(matches);
  if (reset !== false) catShown = PAGE_SIZE;
  const slice = catList.slice(0, catShown);
  grid.innerHTML = slice.length ? slice.map(function (it) { return card(it); }).join('') : '<p class="empty">Aucun titre ne correspond. Essayez un autre mot-cle.</p>';
  const cc = $('#catCount'); if (cc) cc.textContent = catList.length + ' sur ' + CATALOGUE.length + ' titres';
  const rc = $('#resultCount');
  if (rc) rc.textContent = UI.query ? catList.length + ' resultat' + (catList.length > 1 ? 's' : '') + ' pour "' + UI.query + '"' : '';
  const more = $('#catMore');
  if (more) {
    const left = catList.length - catShown;
    if (left > 0) {
      more.hidden = false;
      more.innerHTML = '<button class="pill load-more" id="catMoreBtn" type="button">Charger plus de titres (' + left + ' restants)</button>';
    } else {
      more.hidden = true;
      more.innerHTML = '';
    }
  }
}

function initCatMore() {
  const more = $('#catMore');
  if (!more) return;
  more.addEventListener('click', function (e) {
    if (!e.target.closest('#catMoreBtn')) return;
    catShown += PAGE_SIZE * 2;
    renderCatalogue(false);
    if (window.scrollY + window.innerHeight > document.body.scrollHeight - 40) return;
  });
}

/* ---------- Ma liste ---------- */
function renderList() {
  const box = $('#myListBox');
  if (!box) return;
  const ids = MF.list();
  const items = ids.map(MF.byId).filter(Boolean);
  const cnt = $('#listCount');
  if (cnt) cnt.textContent = items.length + ' titre' + (items.length > 1 ? 's' : '');
  box.innerHTML = items.length
    ? '<div class="track wrap-grid">' + items.map(function (it) { return card(it); }).join('') + '</div>'
    : '<div class="list-empty"><b>Votre liste est vide</b>Ajoutez des films et series avec le bouton "Ma liste" sur la page de lecture.</div>';
}

/* ---------- Live TV ---------- */
const LIVE = [
  { name: 'Mouad Cinemax', cat: 'Films', now: 'Soiree blockbusters' },
  { name: 'Mouad Series', cat: 'Series', now: 'Marathon en cours' },
  { name: 'Mouad Anime', cat: 'Anime', now: 'Shonen du soir' },
  { name: 'Mouad Sport', cat: 'Sport', now: 'Directs et magazines' },
  { name: 'Mouad Kids', cat: 'Jeunesse', now: 'Dessins animes' },
  { name: 'Mouad Docs', cat: 'Documentaires', now: 'Enquetes et decouvertes' },
];
function renderLive() {
  const g = $('#liveGrid');
  if (!g) return;
  g.innerHTML = LIVE.map(function (c) {
    return '<a class="live-card" href="#discover">' +
      '<span class="lc-top"><span class="live-dot"></span><b>' + c.name + '</b></span>' +
      '<span>' + c.cat + ' &middot; en direct</span>' +
      '<span class="lc-now">' + MF_ICONS.play + c.now + '</span>' +
    '</a>';
  }).join('');
}

/* ---------- Forfaits ---------- */
function renderPlans() {
  const box = $('#plansGrid');
  if (!box) return;
  box.innerHTML = PLANS.map(function (p) {
    const save = p.oldPrice ? Math.round(100 - (p.price / p.oldPrice) * 100) : 0;
    const panel = document.createElement ? '' : '';
    return '<div class="panel" style="width:min(320px,100%);flex:none;' + (p.popular ? 'border-color:var(--accent);' : '') + '">' +
      '<div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">' + p.name + '</h3>' +
      (p.popular ? '<span class="card-badge" style="position:static">Recommande</span>' : '') + '</div>' +
      '<p style="margin:2px 0 12px">' + p.period + '</p>' +
      '<div style="display:flex;align-items:baseline;gap:6px"><b style="font-size:2rem;letter-spacing:-1px">' + p.price + '</b><span style="color:var(--txt-3)">' + p.unit + '</span>' +
      (p.oldPrice ? '<del style="font-size:0.78rem;color:var(--txt-3)">' + p.oldPrice + ' ' + p.unit + '</del>' : '') + '</div>' +
      (save > 0 ? '<p style="color:#16a34a;font-size:0.78rem;font-weight:700;margin:2px 0 14px">Economisez ' + save + '%</p>' : '<div style="height:16px"></div>') +
      '<div class="ep-list" style="gap:8px;margin-bottom:16px">' + p.features.map(function (f) {
        return '<span style="display:flex;gap:8px;font-size:0.82rem;color:var(--txt-2)"><span style="color:var(--accent)">&#10003;</span><span>' + f + '</span></span>';
      }).join('') + '</div>' +
      '<a class="btn btn-primary btn-block btn-sm" href="#contact">Choisir cette formule</a>' +
    '</div>';
  }).join('');
}

/* ---------- FAQ + contact ---------- */
function renderFaq() {
  const box = $('#faqList');
  if (!box) return;
  box.innerHTML = FAQ.map(function (f, i) {
    return '<details class="ep-item" ' + (i === 0 ? 'open' : '') + ' style="display:block">' +
      '<summary style="cursor:pointer;font-weight:600;font-size:0.9rem;list-style:none">' + esc(f.q) + '</summary>' +
      '<p style="margin:10px 0 0;color:var(--txt-2);font-size:0.86rem">' + esc(f.a) + '</p>' +
    '</details>';
  }).join('');
}

function renderContact() {
  const box = $('#contactList');
  if (!box) return;
  const rows = [
    ['Telephone', SITE.phone, 'tel:' + SITE.phone.replace(/\s/g, '')],
    ['WhatsApp', '+' + SITE.whatsapp, 'https://wa.me/' + SITE.whatsapp],
    ['E-mail', SITE.email, 'mailto:' + SITE.email],
    ['Adresse', SITE.address, '#'],
  ];
  box.innerHTML = rows.map(function (r) {
    return '<a class="ep-item" href="' + r[2] + '" style="text-decoration:none">' +
      '<span class="ep-txt"><b>' + r[0] + '</b><span>' + esc(r[1]) + '</span></span></a>';
  }).join('');
  const copy = $('#copy');
  if (copy) copy.textContent = SITE.name + ' \u00b7 ' + new Date().getFullYear() + ' \u00b7 Tous droits reserves.';
}

/* ---------- Reglages ---------- */
function renderSettings() {
  const pg = $('#profileGrid');
  if (pg && typeof PROFILES !== 'undefined') {
    const cur = MF.profile().id;
    pg.innerHTML = PROFILES.map(function (p) {
      return '<button class="profile-tile' + (p.id === cur ? ' active' : '') + '" data-pid="' + p.id + '" type="button" style="text-align:left;color:inherit;font:inherit">' +
        '<span class="avatar" style="background:' + p.color + '">' + p.initial + '</span>' +
        '<b>' + p.name + '</b></button>';
    }).join('');
    pg.addEventListener('click', function (e) {
      const b = e.target.closest('[data-pid]');
      if (!b) return;
      MF.setProfile(b.dataset.pid);
      renderSettings();
    }, { once: false });
  }
  const sel = $('#setSource');
  if (sel && typeof SOURCES !== 'undefined') {
    sel.innerHTML = SOURCES.map(function (s) {
      return '<option value="' + s.id + '">' + s.name + '</option>';
    }).join('');
    sel.value = MF.prefs.source || (SOURCES[0] && SOURCES[0].id) || '';
    sel.onchange = function () { MF.prefs.source = sel.value; MF.savePrefs(); flash('Serveur par defaut enregistre.'); };
  }
  const ap = $('#setAutoplay'), mo = $('#setMotion');
  function paint() {
    if (ap) { ap.classList.toggle('on', !!MF.prefs.autoplay); ap.setAttribute('aria-checked', String(!!MF.prefs.autoplay)); }
    if (mo) { mo.classList.toggle('on', !!MF.prefs.reducedMotion); mo.setAttribute('aria-checked', String(!!MF.prefs.reducedMotion)); }
    document.body.style.setProperty('--mf-motion', MF.prefs.reducedMotion ? '0' : '1');
    document.documentElement.classList.toggle('reduce-motion', !!MF.prefs.reducedMotion);
  }
  if (ap) ap.onclick = function () { MF.prefs.autoplay = !MF.prefs.autoplay; MF.savePrefs(); paint(); };
  if (mo) mo.onclick = function () { MF.prefs.reducedMotion = !MF.prefs.reducedMotion; MF.savePrefs(); paint(); };
  paint();
  const rs = $('#setReset');
  if (rs) rs.onclick = function () {
    MF.resetAll();
    renderList(); renderSettings(); paintHeroList(); renderContinue(); renderHeroList();
    flash('Donnees locales effacees.');
  };
}

function flash(msg) {
  const el = $('#flash');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__flashT);
  window.__flashT = setTimeout(function () { el.classList.remove('show'); }, 2600);
}

function renderHeroList() { paintHeroList(); }

/* ---------- Recherche ---------- */
function initSearch() {
  const s = $('#search');
  if (s) s.addEventListener('input', function () { UI.query = s.value; renderCatalogue(); });
  const tbs = $('#tbSearch');
  if (tbs) tbs.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    UI.query = tbs.value;
    if (s) s.value = tbs.value;
    renderCatalogue();
    const d = $('#discover'); if (d) d.scrollIntoView({ behavior: 'smooth' });
  });
  const btn = $('#tbSearchBtn');
  if (btn) btn.addEventListener('click', function () {
    const d = $('#discover'); if (d) d.scrollIntoView({ behavior: 'smooth' });
    if (s) s.focus();
  });
  const box = $('#filters');
  if (box) box.addEventListener('click', function (e) {
    const p = e.target.closest('.pill');
    if (!p) return;
    UI.filter = p.dataset.f;
    $$('.pill', box).forEach(function (x) { x.classList.toggle('active', x === p); });
    renderCatalogue();
  });
}

/* ---------- Hero : ma liste ---------- */
function initHeroList() {
  const b = $('#heroList');
  if (!b) return;
  b.addEventListener('click', function () {
    if (!heroItem) return;
    const added = MF.toggleList(heroItem.id);
    flash(added ? 'Ajoute a Ma liste.' : 'Retire de Ma liste.');
    paintHeroList();
    renderList();
  });
}

document.addEventListener('DOMContentLoaded', function () {
  renderHero();
  renderRails();
  renderContinue();
  renderFilters();
  renderCatalogue();
  initCatMore();
  renderLive();
  renderList();
  renderPlans();
  renderFaq();
  renderContact();
  renderSettings();
  initSearch();
  initHeroList();
  document.addEventListener('mf:list', function () { renderList(); paintHeroList(); });

  /* Le catalogue arrive par tranches de 1500 titres : on rafraichit les listes
     a chaque nouvelle partie pour que les rails et le compteur restent justes. */
  if (typeof MF_LOAD_CATALOGUE === 'function') {
    let ticks = 0;
    MF_LOAD_CATALOGUE(function () {
      ticks++;
      if (!document.querySelector('#flamGrid')) return;
      renderRails();
      renderCatalogue(false);
      const cc = $('#catCount');
      if (cc) cc.textContent = CATALOGUE.length + ' titres';
    });
  }
});

