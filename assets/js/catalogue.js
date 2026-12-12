/* ==========================================================================
   Mouad Films - catalogue complet : 29161 titres (18611 films, 10550 series / anime).
   Source : TMDB (meme base que WatchSeries).

   Le fichier complet pesait 11 Mo et bloquait le premier affichage : il est
   maintenant decoupe dans assets/js/catalogue/part-NN.js (1500 titres par
   fichier). La premiere partie est chargee tout de suite, les suivantes le
   sont a la demande via MF_LOAD_CATALOGUE().
   Les episodes de chaque serie restent dans assets/js/seasons/<id>.js.
   ========================================================================== */

const CATALOGUE = window.MF_CAT = window.MF_CAT || [];

(function () {
  const base = (document.currentScript && document.currentScript.src || '').replace(/catalogue\.js.*$/, '');
  const dir = base + 'catalogue/';
  let pending = null;

  function inject(n) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = dir + 'part-' + (n < 10 ? '0' : '') + n + '.js';
      s.onload = resolve;
      s.onerror = function () { reject(new Error('part ' + n)); };
      document.head.appendChild(s);
    });
  }

  /* Charge les parties 2..20 a la suite, sans bloquer l'affichage. */
  function loadRest(onPart) {
    if (pending) return pending;
    const list = [];
    for (let i = 2; i <= 20; i++) list.push(i);
    pending = list.reduce(function (p, n) {
      return p.then(function () { return inject(n); }).then(function () { if (onPart) onPart(n); }).catch(function () {});
    }, Promise.resolve());
    return pending;
  }

  window.MF_LOAD_CATALOGUE = loadRest;
  inject(1).catch(function () {});
})();
