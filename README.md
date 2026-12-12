# Mouad Films

Plateforme de streaming statique (HTML / CSS / JS, sans build ni dependance).
Catalogue de 158 titres TMDB (119 films + 39 series/anime) et lecteur multi-serveurs.

## Pages

- `index.html` : accueil. Barre laterale, barre du haut, hero, 7 rails (Continuer a regarder,
  Recommande, Tendances, Films populaires, Films recents, Series populaires, Anime),
  decouverte du catalogue avec filtres et recherche, Live TV, Ma liste, Sports, Reglages,
  forfaits, FAQ et contact. Les ancres servent de routes internes : `#discover`, `#live`,
  `#movies`, `#series`, `#anime`, `#mylist`, `#settings`, `#sports`, `#plans`, `#faq`, `#contact`.
- `watch.html` : lecture. Parametres `?id=<tmdb>&type=movie|tv&s=<saison>&e=<episode>`.
- `live.html` : Live TV. Grille de 72 chaines avec logos + lecteur Drama Live (`https://web.dramalive.cc`) en mode
  theatre plein ecran. Plus de 200 chaines (Bein Sports, MBC, Al Aoula, 2M, Shahid, OSN,
  Rotana, Netflix, kids, documentaires...). A la premiere ouverture, Drama Live demande
  d'accepter ses conditions puis de choisir **FG Code** et de saisir **232425** ; le code est
  ensuite memorise par le fournisseur. Boutons : Ouvrir Live TV, Plein ecran, Recharger,
  Ouvrir dans un onglet, Fermer (Echap).

## Fichiers

```
index.html              accueil
watch.html              lecture
live.html               Live TV (Drama Live)
assets/css/main.css     tout le style (theme sombre, accent rouge, responsive)
assets/css/live.css     styles de la page Live TV
assets/js/channels.js   72 chaines : slug du logo, nom, categorie
assets/js/live.js       Live TV : grille, recherche, filtres, lecteur, mode theatre
assets/js/data.js       SITE, PROFILES, NAV_SIDEBAR, NAV_TOPBAR, SOURCES, CATEGORIES, PLANS, FAQ...
assets/js/catalogue.js  catalogue complet : titres TMDB (films + series + anime)
assets/js/seasons/      episodes de chaque serie, un fichier par titre (charges a la demande)
assets/js/shell.js      noyau partage : navigation, profil, Ma liste, progression, preferences
assets/js/main.js       accueil : hero, rails, catalogue, reglages
assets/js/watch.js      lecture : multi-serveurs, episodes, suggestions
```

## Identite visuelle

| Role | Valeur |
|------|--------|
| Fond principal | `#080808` |
| Fond secondaire | `#121212` |
| Accent | `#E50914` |
| Texte | `#FFFFFF` |
| Texte secondaire | `#8E8E93` |

Cartes arrondies (`--r: 14px`), ombres douces, transitions `cubic-bezier(.22,1,.36,1)`.
Tout est modifiable dans le bloc `:root` de `assets/css/main.css`.

## Lecteur

Le lecteur est un `<iframe>` vers un service externe, construit a partir de l'id TMDB du titre.
Les sources sont declarees dans `SOURCES` (`assets/js/data.js`) :

| # | Service | Films | Series |
|---|---------|-------|--------|
| 1 | VidRock | `vidrock.to/movie/{id}` | `vidrock.to/tv/{id}/{season}/{episode}` |
| 2 | VixSrc | `vixsrc.to/movie/{id}` | `vixsrc.to/tv/{id}/{season}/{episode}` |
| 3 | VidStuck | `vidstuck.cc/embed/movie/{id}` | `vidstuck.cc/embed/tv/{id}/{season}/{episode}` |
| 4 | VidNest | `vidnest.fun/movie/{id}` | `vidnest.fun/tv/{id}/{season}/{episode}` |
| 5 | VidFast | `vidfast.vc/movie/{id}` | `vidfast.vc/tv/{id}/{season}/{episode}` |

Le serveur choisi est memorise dans le navigateur.

### Protection anti-publicite

Les hebergeurs gratuits diffusent parfois des pubs au lancement. Trois mesures :

1. **Serveurs sans pub en priorite** : VidRock et VixSrc sont marques `tag: "Sans pub"`
   et proposes en premier. Les autres restent disponibles en secours.
2. **Bascule automatique** : si la video ne demarre pas en 10 s, le lecteur passe seul
   a l'autre serveur sans pub (jamais vers un serveur avec pub), puis propose les
   suivants manuellement.
3. **Bloqueur de popups** : `window.open` est neutralise dans la page ; seuls les liens
   du site (bouton "Nouvel onglet") peuvent ouvrir un onglet. L'iframe utilise
   `referrerpolicy="origin"` pour ne pas transmettre l'URL courante aux regies.

Le `sandbox` n'est volontairement pas applique : VidRock refuse de lire la video
dans un iframe sandboxe. Pour une experience 100 % sans pub, installer un bloqueur
(uBlock Origin, Brave) — il agit a l'interieur des iframes, ce qu'une page web ne peut
pas faire sans etre bloquee par l'hebergeur.

## Live TV (Drama Live)

Le Live TV est ouvert depuis `live.html` (liens de la barre laterale et de la barre
du haut, plus une banniere sur l'accueil).

**Grille de chaines** : 72 chaines avec leurs logos officiels, servies par Drama Live
(`https://logo.twoapistack.work/img/channels/<slug>.png`). Donnees dans
`assets/js/channels.js` : `slug`, `name`, `cat` (Sport, Maroc, MBC, Rotana, OSN, Films,
Kids, Actualites, Documentaires, Religieux). Recherche par nom et filtres par categorie ;
la carte selectionnee est mise en evidence et le nom s'affiche dans le panneau « En direct ».

**Lecture** : cliquer sur une chaine charge Drama Live (`https://web.dramalive.cc`) dans
l'iframe integree sous la grille. Le bouton **Plein ecran** deplace ce meme lecteur dans une
couche theatre (outils en haut, `Echap` pour revenir).

- Code d'acces : **232425**, menu `FG Code` (apres acceptation des conditions Drama Live).
  Le fournisseur memorise ensuite le code, il n'est plus redemande.
- Le site ne stocke ni ne retransmet aucun flux : toute la lecture est cote fournisseur.
- Si le navigateur bloque l'iframe (mode prive, extensions), utiliser **Ouvrir dans un onglet**.

## Donnees locales (pas de backend)

Tout est stocke dans `localStorage`, sous le prefixe `mouadfilms-` :

- `mouadfilms-list` : Ma liste (ids de titres)
- `mouadfilms-continue` : progression de lecture (Continuer a regarder)
- `mouadfilms-prefs` : serveur, lecture automatique, animations reduites
- `mouadfilms-profile` : profil actif (les profils sont decrits par `PROFILES`)

`localStorage.clear()` ou le bouton **Effacer** dans Reglages remet tout a zero.

## Catalogue

Les donnees viennent de TMDB (API v3, `language=fr-FR`). Format d'un titre :

```js
{
  id, type: 'movie' | 'tv', title, originalTitle, year, poster, backdrop, overview, rating, votes,
  category, genres: [], seasons: [{ season, episodes: [{ n, name, overview, runtime, air }] }]
}
```

## Lancer en local

```
npx serve .          # ou
python -m http.server
```

Puis ouvrir `http://localhost:3000/`.

## Responsive

Desktop (>=1280), laptop (960-1280), tablette (640-960, barre laterale en tiroir),
mobile (<=640, cartes reduites, boutons compacts), Android TV (>=1800, tailles augmentees,
focus clavier visible).
