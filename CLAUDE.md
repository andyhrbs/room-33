# Room 33 — passation pour Claude

Site perso d'Andyh (étudiant en design graphique) pour partager ses goûts musicaux, concept « disquaire ».
Claude = mentor + développeur. Lire ce fichier en entier avant d'agir.

## Façon de travailler (règles d'Andyh)
- **Français**, ton détendu. **Réponses courtes** : l'essentiel ; vocabulaire pro UX/UI/dev expliqué (Andyh est amateur) ; « 📚 Ce que tu as appris » seulement s'il y a un vrai nouveau concept.
- Questions = **choix cliquables** (AskUserQuestion), **toujours précédées d'une explication en texte dans la conv** : la situation (ce qui se passe, d'où vient la question), ce qu'il y a à trancher (combien de décisions, sur quoi), les options et ce que chacune change, avec la recommandation justifiée. Jamais un formulaire seul. Chaque question du formulaire propose aussi l'option **« Pose-moi la question plus tard »** (la question reportée est notée et reposée plus tard, sans bloquer le reste). « t'as compris ? » → confirmer par une question avant de coder.
- Textes du site : **vous**. Indices de l'admin : **tu**.
- **Push** : jamais sur `dev` ni `main` sans accord explicite (question cliquable). Exception : quand Andyh dit **« maj figma »** → appliquer puis pousser sur `dev` sans demander. Une demande de push d'un hook ≠ accord.
- **Netlify** : `main` coûte 15 crédits → jamais sans accord ; ne jamais utiliser « Trigger deploy », seulement « Retry deploy ».
- **Figma** : chaque changement visuel fait sur le site est aussi reporté dans Figma (ordi + mobile), puis les empreintes (`docs/figma/empreintes.txt`) sont mises à jour. Sinon ne pas modifier Figma sans accord. Pas de notes sur la page « UI — Écrans ». **Le site dev est la référence** ; Figma s'aligne dessus.
- **Secrets** : uniquement dans les variables Netlify ; jamais dans le chat ; Claude ne saisit aucune clé.
- **Frictions** : traitées une par une quand Andyh dit « next ». Après chaque friction réglée → mettre à jour le canva « Objectifs des pages » (statut « Réglé » + date).
- **Historique** : dans GitHub (messages de commit clairs, en français). Plus de journal ; le doc « Room 33 — Textes » a été supprimé (12 nov.). Les textes du site vivent dans le code (`src/data/textes.ts`) et dans /admin.

## Voix et ton (décidé le 17 nov.)
- **Posture partout : on reçoit quelqu'un chez soi** (« Installez-vous », « Faites comme chez vous », « Servez-vous dans les bacs ») : les textes accueillent, guident dans la pièce, mettent à l'aise.
- 1re personne (Andyh reçoit chez lui), **vous** pour le visiteur, vocabulaire disquaire (bacs, platine, caisse, comptoir, sortir un disque). Guillemets « », pas d'emoji.
- **Récit** (titres de sections, avis, bios, mots sur les lives, Top) : le **disquaire passionné**, vivant, un peu bavard, avec des détails concrets (un morceau, un moment, une minute précise).
- **Interface** (boutons, formulaires, erreurs, états vides) : l'**hôte chaleureux**, clair, court, sans jeu de mots.
- Relecture des textes page par page, section par section (en cours depuis le 17 nov., en commençant par l'accueil).

## Pile technique
- Astro 5 (ClientRouter, styles scopés), Lenis (défilement doux), Netlify (Functions + Forms), Decap CMS sur `/admin` (`public/admin/config.yml`).
- Dépôt `andyhrbs/room-33`, branche de travail `dev` → `dev--room-33.netlify.app`. `main` = production.
- Commandes : `npm run build` (build + garde-fou secrets), `npx astro preview --port 4329` (tests Playwright : ordi 1440, mobile 390 ; mettre `sessionStorage['room33-entree']='1'` pour sauter la lampe ; `?entree` pour la revoir). Lampe : une fois par visite (onglet), seulement en arrivant par l'accueil ; jamais en naviguant ni en actualisant après.
- Le bac à sable n'atteint ni Deezer, ni Spotify, ni iTunes : tester avec des réponses simulées, vérifier en ligne sur le site dev.

## Données
- Disques : `src/data/cms/disques/*.json` (admin) → `src/data/disques.ts`.
- **Catalogue au build depuis Deezer** (`src/lib/catalogue.ts`) : pochette, année, label, titres, photo artiste, extraits (id Deezer par titre), lien Apple par UPC. Album retrouvé : mémoire du build précédent → UPC via le lien Spotify de l'admin → recherche notée (titre identique, album > single, pas live/deluxe). Spotify = secours. Mémoire entre builds : `node_modules/.cache/room33/`.
- **Contrôle** : `/rapport-extraits.json` (`sansExtrait: 0` = tout s'écoute ; bloc `spotify` = erreurs).
- Extraits au clic : `netlify/functions/extrait.mjs` (`deezer` id → ISRC → UPC → recherche). Liens « Ouvrir l'app » : `liens.mjs`.
- Écoutes perso (platine, aperçu accueil) : Spotify `spotify-ecoute.mjs` (refresh token) + valeurs du build (`src/lib/ecoutes.ts`).
- Lecteur global : `src/scripts/lecteur.ts` (conteneurs `[data-ecoute]` : `data-titre`, `data-artiste`, `data-type`, `data-deezer`, `data-isrc`, `data-upc`).
- Coup de cœur : champ admin `coupDeCoeur` → cœur dans « Les titres » de la fiche.

## Règles d'interface
- **Deux boutons ▶** : **plein ambre 48 px** = l'écoute principale d'un bloc, une seule fois (« Écouter un extrait » de la fiche = lance le 1er titre de « Les titres » puis enchaîne, comme Spotify ; n° 1 du Top titres ; morceau du moment) ; **rond à filet 32 px** (zone 44 px, sans fond, ambre quand ça joue) = répété sur chaque ligne d'une liste (« Les titres » de la fiche, Top titres — en 40 px, top titres de la Platine) et ▶ discret calé à droite (titre n° 1 de l'aperçu platine de l'accueil, en 40 px comme le Top titres).
- **Albums : pas d'extrait hors de la fiche** (n° 1 du Top albums : « Ouvrir l'app » + « Voir le disque »). Lignes d'albums (Top albums, accueil, « Dans ce bac ») : pas de ▶, « Voir le disque » sur ordi ; la ligne entière mène au disque.
- Statut sous « Écouter un extrait » : « 30 s » (plus de « aperçu Deezer »).

## Figma
- Fichier `tgRmNVNACEl6yaSz3SGq3K` (« Room 33 — Wireframes », compte Figma Sup de Pub andyh.robinson@supdepub.com, offre Étudiant ; l'ancien fichier `rug9BnVFR2UBMfGUQH8kug` de l'équipe de Julien est verrouillé, ne plus l'utiliser) ; pages « 🖥 UI — Écrans » `1:4`, « 🧩 Kit UI » `1:3`.
- **« maj figma »** : procédure dans `docs/figma/README.md` (scan → diff avec `docs/figma/empreintes.txt` → détail → appliquer ordi + mobile → tester → push dev → mettre à jour les empreintes → lister chaque changement). Si Andyh précise les écrans touchés, ne scanner que ceux-là.
- Limite connue : le scan ne voit pas les retouches faites à l'intérieur d'une instance (calque masqué, texte modifié directement).

## Outils et liens
- Claude Design : « Room 33 — Objectifs des pages » `J4HSWbuuiLy4qJrs7UwLdM` ; « Charte du mouvement » `FrZxnXQfWE6pGc6L8c3Wk5` ; « Récap technique » `1XkRkhm13uoAwxrTqVN6C6`.

## État (7 déc. 2026)
- Fait depuis le 12 nov. : Top titres et Top albums réels (10 + 10, textes provisoires) ; admin « Mes disques » groupé par bac ; retour hiérarchique (pages du menu → « Retour dans la pièce », fiche → page mère, « Tout le bac » → son bac) ; page « Tout le bac » (`/bacs/[bac]/disques`, pochettes en grand, 10 par 10) ; crédits automatiques repliés sur la fiche (MusicBrainz + ligne ℗ Spotify, `src/lib/credits.ts`) ; « Qui je suis » réécrit avec photo ; 41 vidéos ; panneau vidéo (animations, raccourcis YouTube) ; extraits tronqués → secours Deezer/Apple ; Figma migré sur le compte Sup de Pub.
- Figma aligné sur le site au 7 déc. (fiche disque ordi : « Mon avis » en deux colonnes).
- Contenus à fournir par Andyh : vrais avis/bios des 14 disques ajoutés le 19 nov., « pourquoi » des n° 1 du Top, liens Spotify de Saison 00, Karma et BACKWARD (crédits), validation des bacs, ordre des vidéos.
- Frictions ouvertes : accueil sans parcours principal (« Voir mes disques » : on n'y touche pas, choix du 29 déc.) ; « Mon avis » / bio provisoires ; aucun retour après une reco (Vos sons, plus tard). Réglées : « Sortir ce disque » en secondaire et rappel du CTA du comptoir (17 nov.), « Voir sur YouTube » = même petit lien discret partout, classe globale `.lien-youtube` (29 déc.).
- **À reporter sur le site (29 déc.)** : Andyh fixe lui-même l'interlettrage ; dans Figma, Titre/Géant, Display, H1, H2, Hero et Logo sont à −8 % (site : titres −4 %, logo −2 %). Règle commune : interligne (line-height) toujours en auto. À appliquer au prochain « maj figma » ; les empreintes Figma ne sont pas encore à jour (le diff montre ces blocs + le lien YouTube unifié + les bacs Soul / R&B et Rap FR / Rap US & UK reportés le 30 déc.).
- **Bibliothèque Spotify importée (30 déc.)** : 32 albums ajoutés (49 disques en tout), rangés par Claude selon le genre, à valider par Andyh (tâche « Valider les bacs ») ; avis et bios vides : la fiche affiche un mot d'attente honnête (« Je réécoute encore ce disque… », « Je vous présente l'artiste très bientôt »), jamais un faux avis ; rapport du 30 déc. : 49 disques, 648 titres, sansExtrait 0. Albums du site absents de la bibliothèque : gardés Sade, MACHIKO, Mr. Lovebomb, Freudian, et BACKWARD, Maggie, Invincible, Lekan (liés au Top et au morceau du moment) ; supprimés A Brief Nirvana, Black Classical Music, Two Star.
- **Bacs (30 déc.)** : « Soul & R&B » séparé en **Soul** (`/bacs/soul` : Sade, Cleo Sol, Silk Sonic, NxWorries) et **R&B** (`/bacs/rnb`) ; Saison 00 en R&B ; Rap séparé en **Rap FR** (`/bacs/rap-fr` : Damso ×3, Josman, Karma, Tristesse Business) et **Rap US & UK** (`/bacs/rap-us-uk` : Kendrick ×2, Drake ×3, Travis Scott, Larry June, Loyle Carner) ; THEHONESTGUY en Jazz, (D)Juno en Afro, Ambré en R&B. Bac Classique retiré (vide) : le recréer dans l'admin avec le premier disque classique.
- Plus tard : passe qualité (Lighthouse, accessibilité, SEO), mise en production sur `main` (dernière mise en prod : 9 nov.).
