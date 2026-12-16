# Jarvis — page d'accueil

Le point d'entrée vers toutes mes applis, sous forme de système solaire en 3D.

- **Le soleil** = Jarvis (le point du matin), entouré d'anneaux holographiques.
- **Chaque planète en ligne** ouvre une appli :
  - Mercure → Dépenses ;
  - la Terre → Courses ;
  - Jupiter → CAP Élec ;
  - Uranus → Sky Max.
- **Les planètes en hologramme** sont des idées en construction :
  - Vénus → Factures Sky Max ;
  - Mars → Chantier GP ;
  - Saturne → Entretien voiture ;
  - Neptune → Carnet de sauts.
- Des fusées font la navette entre les planètes. Toucher une planète ouvre sa fiche, puis le bouton « Ouvrir » lance l'appli.
- **Sur téléphone**, les orbites s'allongent en ellipses verticales : le système reste droit, centré sur le soleil, et remplit l'écran en hauteur.
- **Pour ajouter une appli**, modifie le tableau `ASTRES` dans `app.js` : enlève `chantier: true` et ajoute `url` et `tex`.

**Technique** : HTML, CSS et JavaScript sans compilation, avec la bibliothèque 3D three.js 0.160 chargée depuis le CDN jsdelivr. Pas de données personnelles ni de connexion : la page ne contient que des liens.

**Textures des planètes** : Solar System Scope (https://www.solarsystemscope.com/textures/), licence CC BY 4.0, copiées depuis Wikimedia Commons dans `textures/` (mention obligatoire en bas de la page). Icônes dessinées par script (soleil et anneaux).
