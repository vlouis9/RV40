# RV40 · 40 ans, 40 chansons

Le site-cadeau des 40 ans de Romain : une platine vinyle virtuelle qui joue une compilation de 40 chansons. Chaque chanson est accompagnée du souvenir qu'elle rappelle à la famille.

**Le parcours**
1. **Le cadeau** : une vraie boîte en volume (papier, rubans croisés, nœud, étiquette) qui suit le pointeur. On l'ouvre : le nœud se défait, le couvercle s'envole, une pluie de confettis.
2. **La pochette** : la compilation sort du paquet. On **attrape le disque à la main** et on le tire hors de la pochette. On le fait ensuite glisser jusqu'à la platine, dont le plateau s'illumine. Une fois le disque posé, le bras descend et la musique démarre. Lâché ailleurs, le disque retourne dans sa pochette. Pour qui préfère, le bouton « Sortir le vinyle » (ou un simple toucher sur la pochette) fait tout automatiquement.
3. **La platine**, inspirée de la Thorens TD 402 DD noire (laque, bras carbone, cellule verte). La pochette reste posée sur le côté de l'écran : un clic l'ouvre comme un livre. Chaque face est une page qu'on tourne (flèches, points, glissement du doigt), et un clic sur un titre le lance. Le bouton **Télécharger le site** est toujours visible en haut à droite. Sur la platine : à chaque titre, le fond d'écran prend les couleurs de la pochette de l'album. Le souvenir s'affiche avec l'âge de Romain et le lieu. Une frise de 1986 à aujourd'hui permet de voyager dans le temps.

**Les détails « vrai vinyle »**
- Le disque démarre et s'arrête avec de l'inertie.
- Le bras avance doucement vers le centre au fil de la chanson et se lève à la pause.
- Le disque se retourne quand on passe de la face A à la face B.
- Un bruit de diamant se fait entendre à la pose. Des craquements de fond sont disponibles en option (menu ···).
- On peut **attraper le disque à la souris** pour avancer ou reculer dans le morceau, et cliquer dessus pour mettre en pause.
- Le bouton 45 tours cache une petite surprise.

**Raccourcis clavier** : `Espace` lecture/pause · `←` / `→` titre précédent/suivant · `↑` / `↓` volume · `M` couper le son · `P` pochette · `V` clip · `F` plein écran.

---

## Les fichiers du site

| Fichier | Rôle |
|---|---|
| `index.html` | le site |
| `js/data.js` | **tout le contenu** : textes, liens YouTube, images |
| `editeur.html` | l'éditeur pour la famille |
| `livret.html` | le livret imprimable (format pochette 33 tours 315 × 315 mm, un fond par page, avec le QR code) |
| `assets/covers/` | les pochettes d'album (une par titre) |
| `assets/photos/` | les photos ajoutées par l'éditeur |
| `assets/qr-code.svg` / `.png` | le QR code du site, pour le vinyle ou la pochette |
| `music/` | (facultatif) des MP3 pour écouter sans internet |
| `Lancer RV40 (Mac).command` / `(Windows).bat` | pour ouvrir le site téléchargé |

Le site n'a besoin d'aucune installation ni d'aucun outil de compilation. Ce sont de simples fichiers.

---

## 1. Mettre le site en ligne (GitHub Pages)

1. Fusionner cette branche dans `main`.
2. Sur GitHub, aller dans **Settings → Pages**. Sous **Build and deployment → Source**, choisir **GitHub Actions**.
3. À chaque modification de `main`, le site est publié automatiquement en 1 à 2 minutes. L'adresse est **https://vlouis9.github.io/RV40/** (attention aux majuscules : `RV40`). Le QR code fourni pointe vers cette adresse.

> ⚠️ Le dépôt est actuellement **privé**. GitHub Pages sur un dépôt privé demande un compte GitHub payant (Pro). Sinon, il faut passer le dépôt en public (Settings → General → Danger Zone → Change visibility).
> Si l'adresse finale est différente, il faut régénérer le QR code (n'importe quel générateur de QR code fait l'affaire) et remplacer `assets/qr-code.svg` / `.png`.

## 2. Modifier les textes et les images (pour la famille)

Ouvrir le site, puis **menu ··· → Éditer les textes et images**, ou aller directement sur `…/rv40/editeur.html`.

- Tout se modifie dans des formulaires : textes, titres, liens YouTube, pochettes, photos, ordre des chansons (par glisser-déposer), titres des faces, dédicace…
- Les modifications sont gardées automatiquement dans le navigateur. Le bouton **Aperçu** montre le site avec ces modifications.
- Pour publier : bouton **Publier sur le site** (envoi direct sur GitHub, sans zip : il demande une seule fois un jeton GitHub, expliqué dans la fenêtre). Sinon, bouton **Exporter les modifications (.zip)**. Ensuite, sur GitHub : **Add file → Upload files**, glisser les dossiers `js` et `assets` du zip, puis **Commit changes**. Le bouton « Comment publier ? » de l'éditeur rappelle ces étapes.
- **Importer une playlist YouTube** : il suffit de coller le lien de la playlist YouTube Music. Les liens des 40 titres sont alors remplis dans l'ordre, avec les miniatures pour vérifier.

On peut aussi modifier `js/data.js` directement sur GitHub (icône crayon). Le fichier est commenté.

## 3. Le télécharger pour l'écouter en local

- Sur le site en ligne : **menu ··· → Télécharger le site (hors ligne)**. Ce bouton est disponible une fois le site publié par GitHub Pages. On peut aussi utiliser **Code → Download ZIP** sur GitHub.
- Dézipper le fichier, puis double-cliquer sur :
  - **Mac** : `Lancer RV40 (Mac).command`. La première fois, faire clic droit → Ouvrir pour autoriser le script.
  - **Windows** : `Lancer RV40 (Windows).bat`.

  Ce lanceur démarre un mini-serveur local, car YouTube refuse de jouer une page ouverte directement depuis un fichier. Il faut garder sa fenêtre ouverte pendant l'écoute.
- **Sans internet** : les pochettes, les textes, les animations et les polices sont tous inclus dans le dossier. Seule la musique passe par YouTube. Pour une écoute 100 % hors ligne, il faut déposer des MP3 dans `music/` (voir `music/LISEZMOI.txt`).

---

## La chanson générée par IA (titre 40)

Ce titre est lu depuis un fichier audio du site, pas depuis YouTube. Un bouton **« Télécharger la chanson »** permet à Romain de la garder.
- **Méthode simple** : dans l'éditeur, titre 40 → **Choisir un fichier audio…** → exporter → déposer les dossiers sur GitHub.
- **Directement** : déposer le fichier dans le dossier `music/` sous le nom `40-chanson-ia.mp3`.
- Tant que le fichier n'est pas là, le souvenir s'affiche quand même et le bouton de téléchargement reste caché.
- La même option (fichier audio + bouton de téléchargement) existe pour n'importe quel titre.

## Sur téléphone

Le site s'adapte au téléphone, en portrait comme à l'horizontale, et à la tablette. On peut l'ajouter à l'écran d'accueil (Safari : Partager → Sur l'écran d'accueil) : il s'ouvre alors en plein écran avec son icône.
Sur iPhone, le son n'est autorisé qu'après un toucher : le premier toucher sur « Sortir le vinyle » suffit. Si la musique ne démarre pas, le bouton ▶ clignote : un toucher la lance.
Limite propre à YouTube : sur téléphone, la musique s'arrête quand l'écran se verrouille ou que le navigateur passe en arrière-plan.

## À compléter dans le contenu

Ces points sont signalés par « ● à compléter » dans l'éditeur :

| # | Souvenir | Ce qui manque |
|---|---|---|
| 3 | Rayman (le poing volant) | morceau proposé : *Band Land*, à confirmer |
| 18 | Summer Camp 2003 (USA) | aucune chanson choisie |
| 28 | Black Eyed Peas | morceau proposé : *I Gotta Feeling* (album *The E.N.D.*). Le **texte du souvenir** manque |
| 33 | Flume | morceau proposé : *Never Be Like You*, à confirmer |
| 40 | Chanson générée par IA | déposer le fichier **`music/40-chanson-ia.mp3`** (ou l'importer dans l'éditeur) et lui donner un vrai titre |

Les **titres courts des souvenirs** (« La boum du 21 rue du Limousin », « 111 à 0 »…) et les **lieux** ont été déduits des textes. Ils sont modifiables dans l'éditeur.

Une ligne « James Bond (2000) », sans numéro ni texte, n'a pas été reprise.

---

## Crédits

- Musique : vidéos YouTube intégrées via le lecteur officiel. Pochettes d'album : iTunes et YouTube.
- Polices : Fraunces, Manrope, Caveat (licence SIL Open Font License), incluses dans `assets/fonts/`.
- [JSZip](https://stuk.github.io/jszip/) (MIT) pour l'export de l'éditeur.
