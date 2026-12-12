/* ==========================================================================
   Mouad Films - configuration du site
   Le catalogue des titres (ids TMDB) est dans catalogue.js.
   ========================================================================== */

const SITE = {
  name: "Mouad Films",
  tagline: "Films, series et anime en streaming",
  phone: "+212 6 00 00 00 00",
  whatsapp: "212600000000",
  email: "contact@mouadfilms.ma",
  address: "Casablanca, Maroc",
};

/* Profils locaux (pas de compte serveur : tout est stocke dans le navigateur). */
const PROFILES = [
  { id: "profile-1", name: "Profil 1", initial: "M", color: "#E50914" },
  { id: "profile-2", name: "Profil 2", initial: "S", color: "#2563eb" },
  { id: "profile-3", name: "Enfants", initial: "E", color: "#16a34a" },
];

/* Elements de la barre laterale et de la barre du haut. */
const NAV_SIDEBAR = [
  { id: "home", label: "Accueil", icon: "home", href: "index.html" },
  { id: "discover", label: "Decouvrir", icon: "compass", href: "index.html#discover" },
  { id: "live", label: "Live TV", icon: "tv", href: "live.html" },
  { id: "movies", label: "Films", icon: "film", href: "index.html#movies" },
  { id: "series", label: "Series", icon: "tv", href: "index.html#series" },
  { id: "anime", label: "Anime", icon: "sparkles", href: "index.html#anime" },
  { id: "list", label: "Ma liste", icon: "bookmark", href: "index.html#mylist" },
  { id: "settings", label: "Reglages", icon: "cog", href: "index.html#settings" },
];

const NAV_TOPBAR = [
  { id: "foryou", label: "Pour vous", href: "index.html#foryou" },
  { id: "live", label: "Live TV", href: "live.html" },
  { id: "movies", label: "Films", href: "index.html#movies" },
  { id: "series", label: "Series", href: "index.html#series" },
  { id: "anime", label: "Anime", href: "index.html#anime" },
  { id: "sports", label: "Sports", href: "index.html#sports" },
];

/* Sources de lecture. Chaque source construit ses URL a partir de l'id TMDB.
   L'ordre compte : la premiere source qui charge est proposee par defaut.
   VidRock est le plus fiable (il charge la quasi totalite du catalogue) et
   VidFast passe regulierement en erreur 500 : VidRock reste donc en tete.
   Le premier clic est intercepte par le bouclier, ce qui bloque les pop-ups. */
const SOURCES = [
  {
    id: "vidrock",
    name: "Serveur 1",
    tag: "Sans pub",
    movie: "https://vidrock.to/movie/{id}?autoplay=true&download=false",
    tv: "https://vidrock.to/tv/{id}/{season}/{episode}?autoplay=true&autonext=true&nextbutton=true&episodeselector=false&download=false",
  },
  {
    id: "vidfast",
    name: "Serveur 2",
    tag: "Sans pub",
    movie: "https://vidfast.vc/movie/{id}?title=false&poster=false&hideServer=true&autoPlay=true&theme=e50914",
    tv: "https://vidfast.vc/tv/{id}/{season}/{episode}?title=false&poster=false&hideServer=true&autoPlay=true&nextButton=true&autoNext=true&theme=e50914",
  },
  {
    id: "vixsrc",
    name: "Serveur 3",
    tag: "Sans pub",
    movie: "https://vixsrc.to/movie/{id}?primaryColor=E50914&secondaryColor=121212&autoplay=true",
    tv: "https://vixsrc.to/tv/{id}/{season}/{episode}?primaryColor=E50914&secondaryColor=121212&autoplay=true",
  },
  {
    id: "vidstuck",
    name: "Serveur 4",
    movie: "https://vidstuck.cc/embed/movie/{id}",
    tv: "https://vidstuck.cc/embed/tv/{id}/{season}/{episode}",
  },
  {
    id: "vidnest",
    name: "Serveur 5",
    movie: "https://vidnest.fun/movie/{id}",
    tv: "https://vidnest.fun/tv/{id}/{season}/{episode}",
  },
];

const CATEGORIES = [
  { id: "all", label: "Tout" },
  { id: "film", label: "Films" },
  { id: "serie", label: "Series" },
  { id: "anime", label: "Anime" },
  { id: "action", label: "Action" },
  { id: "scifi", label: "Science-Fiction" },
  { id: "comedie", label: "Comedie" },
  { id: "drama", label: "Drame" },
  { id: "horreur", label: "Horreur" },
  { id: "romance", label: "Romance" },
  { id: "thriller", label: "Thriller" },
  { id: "crime", label: "Crime" },
  { id: "fantastique", label: "Fantastique" },
  { id: "famille", label: "Famille" },
  { id: "guerre", label: "Guerre" },
  { id: "histoire", label: "Histoire" },
];

const PLANS = [
  {
    id: "3m",
    name: "Trimestriel",
    price: 249,
    oldPrice: 387,
    unit: "MAD",
    period: "/ 3 mois",
    features: [
      "Tout le catalogue : films, series et anime",
      "Qualite jusqu'a 4K UHD",
      "2 ecrans en simultane",
      "Sous-titres FR / AR / EN",
      "Support prioritaire 24/7",
    ],
    popular: true,
  },
  {
    id: "1m",
    name: "Mensuel",
    price: 99,
    oldPrice: 129,
    unit: "MAD",
    period: "/ mois",
    features: [
      "Tout le catalogue : films, series et anime",
      "Qualite jusqu'a 4K UHD",
      "1 ecran",
      "Support par WhatsApp",
    ],
    popular: false,
  },
  {
    id: "12m",
    name: "Annuel",
    price: 699,
    oldPrice: 1548,
    unit: "MAD",
    period: "/ an",
    features: [
      "Tout le catalogue : films, series et anime",
      "Qualite jusqu'a 4K UHD",
      "4 ecrans en simultane",
      "Sous-titres FR / AR / EN",
      "Boitier Android 4K offert",
      "Support prioritaire 24/7",
    ],
    popular: false,
  },
];

const STEPS = [
  {
    n: "01",
    t: "Choisissez votre formule",
    d: "Mensuel, trimestriel ou annuel. Plus la periode est longue, plus le tarif est avantageux.",
  },
  {
    n: "02",
    t: "Recevez vos acces",
    d: "Un message WhatsApp avec vos identifiants et le guide de connexion, en moins de 10 minutes.",
  },
  {
    n: "03",
    t: "Regardez",
    d: "Sur TV, telephone, tablette ou ordinateur. Le catalogue complet, sans limite de temps.",
  },
];

const FAQ = [
  {
    q: "Quelle connexion internet faut-il ?",
    a: "Une connexion de 5 Mb/s suffit pour le HD. Pour la 4K UHD, comptez 15 Mb/s. Le flux s'adapte automatiquement a votre bande passante.",
  },
  {
    q: "Sur quels appareils puis-je regarder ?",
    a: "Smart TV, box Android, telephones Android et iOS, ordinateur, Fire TV et tout navigateur. Un seul abonnement suffit pour tous vos appareils.",
  },
  {
    q: "Y a-t-il un essai gratuit ?",
    a: "Oui, 24 heures d'essai gratuit sans carte bancaire. Envoyez-nous simplement un message WhatsApp.",
  },
  {
    q: "Quels moyens de paiement acceptez-vous ?",
    a: "Carte bancaire, virement, CashPlus ou Wafacash. Une facture vous est envoyee sur WhatsApp des la confirmation.",
  },
  {
    q: "Le catalogue est-il a jour ?",
    a: "Oui. Les fiches, affiches et synopsis viennent de TMDB, et les nouvelles saisons sont ajoutees regulierement avec la liste des episodes.",
  },
  {
    q: "Puis-je changer de source de lecture ?",
    a: "Oui. Sur la page de lecture, plusieurs lecteurs sont proposes : si l'un ne charge pas, passez simplement au suivant.",
  },
];

const TESTIMONIALS = [
  {
    n: "Yassine B.",
    c: "Casablanca",
    t: "Enfin un catalogue ou je trouve les films recents et les series en meme temps. L'interface est propre et ca charge vite.",
    r: 5,
  },
  {
    n: "Samira T.",
    c: "Rabat",
    t: "J'ai paye le soir et 5 minutes apres j'etais deja devant ma serie. Le support repond vraiment vite.",
    r: 5,
  },
  {
    n: "Hicham E.",
    c: "Marrakech",
    t: "Les series sont bien organisees saison par saison et on enchaine les episodes sans se perdre. Excellent rapport qualite/prix.",
    r: 4,
  },
];