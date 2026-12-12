/* ==========================================================================
   Live TV : grille de chaines + lecture via Drama Live (FG Code 232425).
   ========================================================================== */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = MF.esc;

const KEY_OPENED = 'mouadfilms-live-opened';
const KEY_LAST = 'mouadfilms-live-last';

let activeCat = 'all';
let query = '';
let current = null;

function filtered() {
  const q = MF.norm(query).trim();
  return LIVE_CHANNELS.filter(function (c) {
    if (activeCat !== 'all' && c.cat !== activeCat) return false;
    if (!q) return true;
    return MF.norm(c.name).indexOf(q) >= 0 || MF.norm(c.cat).indexOf(q) >= 0;
  });
}

function chanCard(c) {
  return (
    '<button class="chan-card" type="button" data-slug="' + esc(c.slug) + '">' +
      '<span class="chan-logo"><img src="' + esc(liveLogo(c)) + '" alt="' + esc(c.name) + '" loading="lazy" referrerpolicy="no-referrer"></span>' +
      '<span class="chan-name">' + esc(c.name) + '</span>' +
      '<span class="chan-cat">' + esc(c.cat) + '</span>' +
    '</button>'
  );
}

function renderCats() {
  const box = $('#liveCats');
  if (!box) return;
  box.innerHTML = LIVE_CATS.map(function (c) {
    return '<button class="live-cat' + (c.id === activeCat ? ' on' : '') + '" type="button" data-cat="' + c.id + '">' + esc(c.label) + '</button>';
  }).join('');
}

function renderGrid() {
  const g = $('#chanGrid'), n = $('#chanCount');
  if (!g) return;
  const list = filtered();
  if (!list.length) {
    g.innerHTML = '<p class="chan-empty">Aucune chaine ne correspond a "' + esc(query) + '".</p>';
  } else {
    g.innerHTML = list.map(chanCard).join('');
  }
  if (n) n.textContent = list.length + ' chaines';
  const n2 = $('#chanCount2');
  if (n2) n2.textContent = list.length + ' chaines';
}

function loadChannel(slug) {
  const c = LIVE_CHANNELS.find(function (x) { return x.slug === slug; });
  if (!c) return;
  current = c;
  const f = $('#liveFrame'), cover = $('#liveCover');
  const title = $('#nowTitle'), logo = $('#nowLogo');
  if (title) title.textContent = c.name;
  if (logo) { logo.src = liveLogo(c); logo.alt = c.name; }
  if (cover) cover.classList.add('hide');
  if (f) {
    f.src = LIVE_URL + '?t=' + Date.now();
    f.title = c.name;
  }
  $$('.chan-card').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-slug') === slug); });
  try {
    localStorage.setItem(KEY_OPENED, '1');
    localStorage.setItem(KEY_LAST, slug);
  } catch (e) {}
  const stage = $('#liveStage');
  if (stage) stage.classList.add('has-channel');
  const nowWrap = $('#liveStage');
  if (nowWrap && window.innerWidth < 1080) nowWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closePlayer() {
  const f = $('#liveFrame'), cover = $('#liveCover'), stage = $('#liveStage');
  if (f) f.src = 'about:blank';
  if (cover) cover.classList.remove('hide');
  if (stage) stage.classList.remove('has-channel');
  if (document.fullscreenElement) document.exitFullscreen();
  $$('.chan-card').forEach(function (b) { b.classList.remove('on'); });
  current = null;
}

function openTheatre() {
  const th = $('#liveTheatre'), dest = $('#ltFrame');
  const wrap = $('.live-frame-wrap');
  if (!current || !th || !dest || !wrap) return;
  dest.appendChild(wrap);
  th.classList.add('open');
  document.body.classList.add('theatre-open');
}

function exitTheatre() {
  const th = $('#liveTheatre'), wrap = $('.live-frame-wrap'), home = $('#lwPlayer');
  if (wrap && home) home.appendChild(wrap);
  if (th) th.classList.remove('open');
  document.body.classList.remove('theatre-open');
}

document.addEventListener('DOMContentLoaded', function () {
  renderCats();
  renderGrid();

  const cats = $('#liveCats');
  if (cats) cats.addEventListener('click', function (e) {
    const b = e.target.closest('.live-cat');
    if (!b) return;
    activeCat = b.getAttribute('data-cat');
    renderCats();
    renderGrid();
  });

  const grid = $('#chanGrid');
  if (grid) grid.addEventListener('click', function (e) {
    const b = e.target.closest('.chan-card');
    if (!b) return;
    loadChannel(b.getAttribute('data-slug'));
  });

  const search = $('#liveSearch');
  if (search) search.addEventListener('input', function () {
    query = search.value;
    renderGrid();
  });

  const close = $('#btnClosePlayer');
  if (close) close.addEventListener('click', closePlayer);

  const full = $('#btnFullLive');
  if (full) full.addEventListener('click', function () {
    if (!current) { const first = $('.chan-card'); if (first) first.click(); return; }
    openTheatre();
  });

  const reload = $('#btnReloadLive');
  if (reload) reload.addEventListener('click', function () {
    const f = $('#liveFrame');
    if (current && f) f.src = LIVE_URL + '?t=' + Date.now();
  });

  const thClose = $('#btnTheatreClose');
  if (thClose) thClose.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    exitTheatre();
  });
  const thFull = $('#btnTheatreFull');
  if (thFull) thFull.addEventListener('click', function () {
    const w = $('.live-frame-wrap');
    if (!document.fullscreenElement && w.requestFullscreen) w.requestFullscreen();
    else if (document.fullscreenElement) document.exitFullscreen();
  });
  const thReload = $('#btnTheatreReload');
  if (thReload) thReload.addEventListener('click', function () {
    const f = $('#liveFrame');
    if (f) f.src = LIVE_URL + '?t=' + Date.now();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const th = $('#liveTheatre');
    if (th && th.classList.contains('open') && !document.fullscreenElement) exitTheatre();
  });

  const copy = $('#copy');
  if (copy) copy.textContent = SITE.name + ' \u00b7 ' + new Date().getFullYear() + ' \u00b7 Tous droits reserves.';
});