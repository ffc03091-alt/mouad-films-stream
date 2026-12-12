/* ==========================================================================
   Mouad Films - noyau partage : profil, ma liste, progression,
   preferences et construction de la barre de navigation.
   Charge avant main.js / watch.js.
   ========================================================================== */

const MF = (function () {
  const KEY_LIST = 'mouadfilms-list';
  const KEY_SEEN = 'mouadfilms-continue';
  const KEY_PREF = 'mouadfilms-prefs';
  const KEY_PROFILE = 'mouadfilms-profile';

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  const prefs = Object.assign(
    { autoplay: true, reducedMotion: false, source: '' },
    read(KEY_PREF, {}) || {}
  );

  function savePrefs() { write(KEY_PREF, prefs); }

  /* ---------- Profil ---------- */
  function profile() {
    const id = read(KEY_PROFILE, null);
    return (typeof PROFILES !== 'undefined' && PROFILES.find(function (p) { return p.id === id; })) ||
      (typeof PROFILES !== 'undefined' ? PROFILES[0] : { id: 'profile-1', name: 'Profil 1', initial: 'M', color: '#E50914' });
  }
  function setProfile(id) {
    write(KEY_PROFILE, id);
    const p = profile();
    document.querySelectorAll('[data-profile-avatar]').forEach(function (el) {
      el.textContent = p.initial;
      el.style.background = p.color;
    });
    document.querySelectorAll('[data-profile-name]').forEach(function (el) { el.textContent = p.name; });
    document.dispatchEvent(new CustomEvent('mf:profile', { detail: p }));
    return p;
  }

  /* ---------- Ma liste ---------- */
  function list() {
    const l = read(KEY_LIST, []);
    return Array.isArray(l) ? l : [];
  }
  function inList(id) { return list().indexOf(id) > -1; }
  function toggleList(id) {
    const l = list();
    const i = l.indexOf(id);
    if (i > -1) l.splice(i, 1); else l.unshift(id);
    write(KEY_LIST, l);
    document.dispatchEvent(new CustomEvent('mf:list', { detail: l }));
    return i === -1;
  }

  /* ---------- Continuer a regarder ---------- */
  function seen() {
    const s = read(KEY_SEEN, []);
    return Array.isArray(s) ? s : [];
  }
  function markSeen(id, season, episode, progress) {
    const s = seen().filter(function (x) { return x.id !== id; });
    s.unshift({ id: id, season: season || 0, episode: episode || 0, progress: progress || 0.12, t: Date.now() });
    write(KEY_SEEN, s.slice(0, 40));
  }
  function progressOf(id) {
    const e = seen().find(function (x) { return x.id === id; });
    return e ? e.progress : 0;
  }

  /* ---------- Utilitaires ---------- */
  function esc(s) {
    return (s || '').toString()
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(s) {
    return (s || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
  function typeLabel(it) {
    if (it.type === 'movie') return 'Film';
    if (it.category === 'anime') return 'Anime';
    return 'Serie';
  }
  function watchHref(it, s, e) {
    let u = 'watch.html?id=' + it.id + '&type=' + it.type;
    if (s) u += '&s=' + s;
    if (e) u += '&e=' + e;
    return u;
  }
  function byId(id) {
    return (typeof CATALOGUE !== 'undefined' &&
      (CATALOGUE.find(function (i) { return i.id === id; }) ||
       CATALOGUE.find(function (i) { return String(i.id) === String(id); }))) || null;
  }

  /* ---------- Effacer ---------- */
  function resetAll() {
    [KEY_LIST, KEY_SEEN, KEY_PROFILE].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    prefs.autoplay = true;
    prefs.reducedMotion = false;
    savePrefs();
    document.dispatchEvent(new CustomEvent('mf:reset'));
  }

  return {
    prefs: prefs,
    savePrefs: savePrefs,
    profile: profile,
    setProfile: setProfile,
    list: list,
    inList: inList,
    toggleList: toggleList,
    seen: seen,
    markSeen: markSeen,
    progressOf: progressOf,
    esc: esc,
    norm: norm,
    typeLabel: typeLabel,
    watchHref: watchHref,
    byId: byId,
    resetAll: resetAll,
  };
})();

/* ---------- Icones inline ---------- */
const MF_ICONS = {
  home: '<svg viewBox="0 0 24 24"><path d="M12 3 2 11h3v9h5v-6h4v6h5v-9h3z"/></svg>',
  compass: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm3.5 6.5-2 5-5 2 2-5z"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><path d="M3 5h18v12H3zm2 2v8h14V7zM8 19h8v2H8z"/></svg>',
  film: '<svg viewBox="0 0 24 24"><path d="M3 4h18v16H3zm2 2v2h3V6zm0 4v2h3v-2zm0 4v2h3v-2zm0 4h3v-2H5zm14-12h-3v2h3zm0 4h-3v2h3zm0 4h-3v2h3zm0 4v-2h-3v2zM10 6v12h4V6z"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 15l.9 2.6L22.5 18l-2.6.9L19 21.5l-.9-2.6L15.5 18l2.6-.9z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg>',
  cog: '<svg viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-6 1.4 2.6 2.9-.6 1 2.8 2.7 1.2-.6 2.9L22 12l-2.6 1.1.6 2.9-2.8 1-1.2 2.7-2.9-.6L12 22l-1.4-2.6-2.9.6-1-2.8L4 16l.6-2.9L2 12l2.6-1.1-.6-2.9 2.8-1L8 4.3l2.9.6z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .9-5.2 4.9 1.4 7-6.2-3.5L5.8 21.4l1.4-7L2 9.5l7-.9z"/></svg>',
  chevL: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6 1.4-1.4L11.8 12l4.6-4.6z"/></svg>',
  chevR: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6-1.4-1.4 4.6-4.6-4.6-4.6z"/></svg>',
};

/* ---------- Rendu de la navigation ---------- */
function mfRenderNav() {
  if (typeof NAV_SIDEBAR === 'undefined') return;
  const sb = document.getElementById('sbNav');
  if (sb) {
    sb.innerHTML =
      '<span class="sb-title">Parcourir</span>' +
      NAV_SIDEBAR.slice(0, 6).map(function (n) {
        return '<a class="sb-link" data-nav="' + n.id + '" href="' + n.href + '">' +
          (MF_ICONS[n.icon] || '') + '<span>' + n.label + '</span></a>';
      }).join('') +
      '<span class="sb-title" style="margin-top:14px">Moi</span>' +
      NAV_SIDEBAR.slice(6).map(function (n) {
        return '<a class="sb-link" data-nav="' + n.id + '" href="' + n.href + '">' +
          (MF_ICONS[n.icon] || '') + '<span>' + n.label + '</span></a>';
      }).join('');
  }
  const tb = document.getElementById('tbNav');
  if (tb && typeof NAV_TOPBAR !== 'undefined') {
    tb.innerHTML = NAV_TOPBAR.map(function (n) {
      return '<a class="tb-tab" data-nav="' + n.id + '" href="' + n.href + '">' + n.label + '</a>';
    }).join('');
  }
  const p = MF.profile();
  const av = document.getElementById('profileAvatar');
  const nm = document.getElementById('profileName');
  const tv = document.getElementById('tbAvatar');
  if (av) { av.textContent = p.initial; av.style.background = p.color; }
  if (tv) { tv.textContent = p.initial; tv.style.background = p.color; tv.setAttribute('data-profile-avatar', ''); }
  if (nm) nm.textContent = p.name;
  if (av) av.setAttribute('data-profile-avatar', '');
  if (nm) nm.setAttribute('data-profile-name', '');
}

/* ---------- Menu mobile ---------- */
function mfInitBurger() {
  const b = document.getElementById('tbBurger');
  const sb = document.getElementById('sidebar');
  if (!b || !sb) return;
  b.addEventListener('click', function () {
    sb.classList.toggle('open');
  });
  document.addEventListener('click', function (e) {
    if (!sb.contains(e.target) && !b.contains(e.target)) sb.classList.remove('open');
  });
  sb.addEventListener('click', function (e) {
    if (e.target.closest('a')) sb.classList.remove('open');
  });
}

/* ---------- Actions data-goto ---------- */
function mfInitGoto() {
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-goto]');
    if (!t) return;
    const id = t.getAttribute('data-goto');
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
}

/* ---------- Surbrillance de la section active ---------- */
function mfInitScrollSpy() {
  const links = Array.from(document.querySelectorAll('[data-nav]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = {};
  links.forEach(function (a) {
    const id = a.getAttribute('data-nav');
    if (document.getElementById(id)) (map[id] = map[id] || []).push(a);
  });
  const obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === id); });
    });
  }, { rootMargin: '-30% 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { obs.observe(document.getElementById(id)); });
}

document.addEventListener('DOMContentLoaded', function () {
  mfRenderNav();
  mfInitBurger();
  mfInitGoto();
  mfInitScrollSpy();
});
