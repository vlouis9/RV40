/*
 * ===================================================================
 *  RV40 · Contenu de la compilation
 * ===================================================================
 *  Ce fichier contient TOUT le contenu du site : textes, liens YouTube,
 *  images. Le plus simple pour le modifier : ouvrir « editeur.html »
 *  (menu « ··· » du site → « Éditer les textes et images ») puis exporter.
 *
 *  Vous pouvez aussi l'éditer à la main (sur GitHub : bouton crayon) :
 *   - garder les guillemets "..." autour des textes,
 *   - pour un guillemet dans un texte, écrire \" ,
 *   - une virgule entre chaque champ et entre chaque chanson.
 *
 *  Champs d'une chanson :
 *   title, artist, album, year  → infos du morceau
 *   memoryYear, place           → année et lieu du souvenir
 *   headline                    → titre court du souvenir
 *   text                        → le souvenir
 *   youtube                     → lien ou identifiant YouTube
 *   audio                       → (optionnel) fichier audio local, ex. "music/01.mp3"
 *   start / end                 → (optionnel) début / fin en secondes
 *   cover                       → pochette (fond d'écran et étiquette du vinyle)
 *   photos                      → (optionnel) liste de photos, ex. ["assets/photos/boum.jpg"]
 *   download                    → (optionnel) true : bouton « Télécharger la chanson »
 * ===================================================================
 */
window.RV40_DATA = {
  "config": {
    "person": "Romain",
    "birthYear": 1986,
    "birthday": "18 septembre",
    "title": "RV40",
    "subtitle": "40 ans · 40 chansons · une histoire",
    "giftLabel": "Joyeux anniversaire Romain !",
    "giftMessage": "De la part de toute ta famille",
    "dedication": "Quarante chansons pour quarante années. Chacune nous rappelle un moment passé avec toi. Pose le diamant, monte le son, et écoute ton histoire à travers nos yeux et nos oreilles.",
    "youtubePlaylist": "",
    "sides": [
      {
        "name": "Face A",
        "title": "La jeunesse et la découverte"
      },
      {
        "name": "Face B",
        "title": "L’adolescence et l’exploration"
      },
      {
        "name": "Face C",
        "title": "Études, Chine & grands voyages"
      },
      {
        "name": "Face D",
        "title": "Singapour & aujourd'hui"
      }
    ],
    "tracksPerSide": 10,
    "localAudioPattern": "",
    "silentTrackSeconds": 30
  },
  "tracks": [
    {
      "title": "Chacun sa route",
      "artist": "KOD (Tonton David)",
      "album": "Single",
      "year": 1994,
      "memoryYear": 1994,
      "place": "Toulouse",
      "headline": "Quand tu rêves que tu rêves",
      "text": "Romain a 8 ans, ça fait un an qu'on est à Toulouse et Inès vient de naître. On est à la maternité et les enfants viennent faire la connaissance de leur petite soeur. Maman vient de donner le 1er biberon à Inès entourée des 3 enfants, le temps s'écoule tranquillement, et tout à coup Romain se met à dire : \" Maman, c'est drôle, que c'est le soir et qu'on rêve qu'on est dans son lit et qu'on rêve encore qu'on est dans son lit et qu'on rêve encore qu'on est dans son lit...\".",
      "youtube": "https://music.youtube.com/watch?v=oJ_x1yRyATA",
      "cover": "assets/covers/01.jpg",
      "photos": []
    },
    {
      "title": "Wannabe",
      "artist": "Spice Girls",
      "album": "Spice",
      "year": 1996,
      "memoryYear": 1996,
      "place": "Lampertheim",
      "headline": "Le premier CD",
      "text": "L'air des Spice Girls retentit dans le salon de la première maison de Lampertheim malgré l'air intrigué des membres de la famille Vermeulen. Romain a eu 10 ans et a reçu son premier CD...qu'il ne manquera pas de refiler discrètement à Inès quelques années plus tard, en prétextant qu'il l'avait acheté par erreur haem haem.",
      "youtube": "https://music.youtube.com/watch?v=gJLIiF15wjQ",
      "cover": "assets/covers/02.jpg",
      "photos": []
    },
    {
      "title": "First steps",
      "artist": "Rayman (bande originale)",
      "album": "Rayman",
      "year": 1995,
      "memoryYear": 1997,
      "place": "Lampertheim",
      "headline": "Le poing volant",
      "text": "Avec l'essor de l'ordinateur et de la GameBoy, Romain découvre les jeux vidéos. Malgré elle, la famille Vermeulen baigne dans la musique de Rayman et les impacts puissants sur le clavier pour lancer le poing volant au bon moment.",
      "youtube": "https://music.youtube.com/watch?v=4KnkO1vB2jM&si=GMg6aSuinbxJZ_4N&drli=1",
      "cover": "https://i.ytimg.com/vi/4KnkO1vB2jM/hqdefault.jpg",
      "photos": []
    },
    {
      "title": "La tribu de Dana",
      "artist": "Manau",
      "album": "Panique celtique",
      "year": 1998,
      "memoryYear": 1998,
      "place": "Lampertheim",
      "headline": "Les deux frères",
      "text": "Dans leur chambre à Lampertheim, les deux frères hochent la tête au rythme de leur première musique rap : l'un est un pré-ado un peu cool, l'autre imite le premier - devinez qui est qui ? En tout cas, les deux connaissent les paroles PAR-COEUR (et leurs soeurs un peu aussi du coup).",
      "youtube": "https://music.youtube.com/watch?v=80hMEKlLVgQ",
      "cover": "assets/covers/06.jpg",
      "photos": []
    },
    {
      "title": "Petit frère",
      "artist": "IAM",
      "album": "L'école du micro d'argent",
      "year": 1997,
      "memoryYear": 1997,
      "place": "Lampertheim",
      "headline": "Le Walkman jaune",
      "text": "Dans les années 90, Romain sème la terreur avec son gang de copains à la Place Rouge et dans les rues de Lampertheim. Quand ses amis prennent des cours de danse Hip Hop, lui découvre le rap sur son Walkman jaune.",
      "youtube": "https://music.youtube.com/watch?v=INuD2D7R8bk",
      "cover": "assets/covers/04.jpg",
      "photos": []
    },
    {
      "title": "Around the World",
      "artist": "Daft Punk",
      "album": "Homework",
      "year": 1997,
      "memoryYear": 1997,
      "place": "Lampertheim",
      "headline": "Le spectacle improvisé",
      "text": "A contre-pied du rap des années 90, Romain s'initie également à la musique électronique : Benji la Malice, Manu le Malin et autres artistes aux noms douteux tournent dans le lecteur cassette de la grande chambre double de Lampertheim. C'est surtout Daft Punk qui traversera les âges, depuis ce fameux spectacle improvisé aux parents sur Around the World.",
      "youtube": "https://music.youtube.com/watch?v=dwDns8x3Jb4",
      "cover": "assets/covers/05.jpg",
      "photos": []
    },
    {
      "title": "Tubthumping",
      "artist": "Chumbawamba",
      "album": "Tubthumper",
      "year": 1997,
      "memoryYear": 1998,
      "place": "Lampertheim",
      "headline": "111 à 0",
      "text": "Après une magnifique victoire 3-0 de l'équipe de France le 12 juillet 1998, Romain et Louis rejouent les plus beaux matchs de la Coupe du Monde sur Coupe du Monde 98. Avec Footix courant dans les rues de France, on se souvient surtout de cette partie de 90 minutes avec le jus d'orange et les biscuits qui finira sur un beau 111 à 0.",
      "youtube": "https://music.youtube.com/watch?v=2H5uWRjFsGc",
      "cover": "assets/covers/07-tubthumping-ryabfb.jpg",
      "photos": []
    },
    {
      "title": "Je danse le Mia",
      "artist": "IAM",
      "album": "Ombre est lumière",
      "year": 1993,
      "memoryYear": 1998,
      "place": "Lampertheim",
      "headline": "Les sessions cassette",
      "text": "Sous la table ronde en bois, nappe verte à motif, le radio cassette chauffe. Entre deux sons enregistrés de techno et du mia, Romain et Louis enregistrent leurs délires du moment. C'est sans queue ni tête, mais c'est une belle session de fous rires ! Puis ils retourneront jouer au foot avec un globe terrestre gonflable sur tout l'étage de la maison…",
      "youtube": "https://music.youtube.com/watch?v=7ceNf9qJjgc",
      "cover": "assets/covers/08.jpg",
      "photos": []
    },
    {
      "title": "Money for Nothing",
      "artist": "Dire Straits",
      "album": "Brothers in Arms",
      "year": 1985,
      "memoryYear": 1998,
      "place": "Lampertheim",
      "headline": "Les classiques de Papa",
      "text": "Puis Romain découvre les classiques de rock des parents. Dans un premier temps, Money for Nothing accompagne Romain dans les devoirs ou la lecture de La Quête de l'Oiseau du Temps. Plus tard, le morceau sera remixé dans tous les sens et avec goût en son techno grâce à Ejay, une pépite.",
      "youtube": "https://music.youtube.com/watch?v=wTP2RUD_cL0",
      "cover": "assets/covers/09.jpg",
      "photos": []
    },
    {
      "title": "Chanter pour ceux qui sont loin de chez eux",
      "artist": "Lââm",
      "album": "Persévérance",
      "year": 1998,
      "memoryYear": 1998,
      "place": "Lampertheim",
      "headline": "Les fusées à eau",
      "text": "Est-ce l'intérêt de Romain pour la physique quantique qui se fait déjà sentir? Ou bien a-t-il envie d'impressionner sa bande de copains à rollers? En tout cas le voilà qui se met à lancer des fusées à eau dans la rue à Lampertheim. Sauve qui peut!",
      "youtube": "https://music.youtube.com/watch?v=-_Pouyjr1Wk",
      "cover": "assets/covers/10.jpg",
      "photos": []
    },
    {
      "title": "Freestyler",
      "artist": "Bomfunk MC's",
      "album": "In Stereo",
      "year": 1999,
      "memoryYear": 1999,
      "place": "Lampertheim",
      "headline": "La boum du 21 rue du Limousin",
      "text": "En 1999, quelques mois avant le départ à Barcelone, Romain devient le centre d'intérêt du 21 rue du Limousin en organisant une boom digne de ce nom. Interdit aux parents, la place nette est faite pour les copains et, bien sûr, les copines. Surtout que Matti Sarantola a ramené le tube du moment : Freestyler. Romain revêt sa veste réversible en velours bleu et imper noir. La classe.",
      "youtube": "https://music.youtube.com/watch?v=ymNFyxvIdaM",
      "cover": "assets/covers/11.jpg",
      "photos": []
    },
    {
      "title": "On the Move",
      "artist": "Barthezz",
      "album": "On the Move",
      "year": 2001,
      "memoryYear": 2001,
      "place": "Barcelone",
      "headline": "Napster & compilations",
      "text": "A la croisée d'une passion pour l'informatique grandissante et de la musique, Romain se fait une discographie de compilations éclectiques grâce à Napster, ou Emule.",
      "youtube": "https://music.youtube.com/watch?v=WKdAt8uwSg0",
      "cover": "assets/covers/12.jpg",
      "photos": []
    },
    {
      "title": "Porcelain",
      "artist": "Moby",
      "album": "Play",
      "year": 1999,
      "memoryYear": 2002,
      "place": "Barcelone",
      "headline": "Moby à toutes les fêtes",
      "text": "Dans les années 2000, toutes les occasions sont bonnes pour écouter Moby : les anniversaires, les amis à la maison, Noël, les anniversaires, les amis à la maison. On se rappelle particulièrement l'anniversaire surprise pour les 40 ans de maman, avec une escapade secrète en ville pour faire les courses et préparer à manger en toute discrétion.",
      "youtube": "https://music.youtube.com/watch?v=13EifDb4GYs",
      "cover": "assets/covers/13.jpg",
      "photos": []
    },
    {
      "title": "Darkness",
      "artist": "Peter Gabriel",
      "album": "Up",
      "year": 2002,
      "memoryYear": 2002,
      "place": "Barcelone",
      "headline": "Le premier concert",
      "text": "En septembre 2002, Peter Gabriel donne un concert à Barcelone, et Romain fête ses 16 ans. Papa saute sur l'occasion pour l'emmener à son premier concert avec un copain. Un souvenir mémorable, surtout le démarrage du concert par \"Darkness\" qui secoue le public.",
      "youtube": "https://music.youtube.com/watch?v=r1JPO91IpV4",
      "cover": "assets/covers/14.jpg",
      "photos": []
    },
    {
      "title": "A Kind of Magic",
      "artist": "Queen",
      "album": "A Kind of Magic",
      "year": 1986,
      "memoryYear": 2010,
      "place": "Sur la route du chalet",
      "headline": "Les vacances au ski",
      "text": "Pendant de nombreuses années, la famille Vermeulen prend le grand air de la montagne et profite d'une semaine aux sports d'hiver. La route est longue et sinueuse pour rejoindre le châlet là-haut et le froid devient saisissant. Heureusement, Romain nous met les Greatest Hits de Queen au radio-CD de la voiture pour réchauffer l'ambiance et motiver toute la troupe !",
      "youtube": "https://music.youtube.com/watch?v=0p_1QSUsbsM",
      "cover": "assets/covers/15.jpg",
      "photos": []
    },
    {
      "title": "Quand l'appétit va, tout va !",
      "artist": "Astérix et Obélix",
      "album": "Astérix et Cléopâtre",
      "year": 1968,
      "memoryYear": 2003,
      "place": "À table !",
      "headline": "La petite case dessert",
      "text": "Romain est un gourmand, alors forcément cette musique allait lui parler ! On le revoit nous faire rire en imitant Obélix et son gros ventre quand il se régalait d'avance du repas qui allait suivre. Le refrain de cette musique est vite devenu son slogan pour justifier la \"petite case dessert\" toujours disponible même après un restaurant bien copieux ;)",
      "youtube": "https://music.youtube.com/watch?v=3v9U3MBljdQ",
      "cover": "assets/covers/16.jpg",
      "photos": []
    },
    {
      "title": "Learning to Fly",
      "artist": "Pink Floyd",
      "album": "A Momentary Lapse of Reason",
      "year": 1987,
      "memoryYear": 2003,
      "place": "Nice",
      "headline": "Le panda en 3D",
      "text": "A Nice, fini la rigolade. Romain entre en Terminale et les choses sérieuses commencent. Il récupère le vieil ordi familial dans sa chambre (\"pour les devoirs\") et découvre la programmation. S'ensuivent d'improbables tests de moteurs 3D ou un panda tourne en rond sur la musique \"Learning to Fly\" de Pink Floyd, mythique !",
      "youtube": "https://music.youtube.com/watch?v=nVhNCTH8pDs",
      "cover": "assets/covers/17.jpg",
      "photos": []
    },
    {
      "title": "Tarkus",
      "artist": "Emerson, Lake & Palmer",
      "album": "Tarkus",
      "year": 1971,
      "memoryYear": 2003,
      "place": "États-Unis",
      "headline": "Summer Camp 2003",
      "text": "En juillet 2003, Romain entame un grand voyage : 3 semaines de Summer Camp aux Etats-Unis avec des jeunes americains en totale immersion, à faire de la rando, du cheval, du rafting et autres baignades à travers l'Arizona, le Colorado, le New Mexico et l'Utah. Bercés par les récits et les photos de son voyage, ses frère et soeurs suivront sa trace quelques années plus tard pour vivre leur propre aventure nord-américaine.",
      "youtube": "https://music.youtube.com/watch?v=QQ1Zo6faTQY&si=fcSxcOdQlEKTuIj6&drli=1",
      "cover": "https://i.ytimg.com/vi/QQ1Zo6faTQY/hqdefault.jpg",
      "photos": []
    },
    {
      "title": "Seventeen Years",
      "artist": "Ratatat",
      "album": "Ratatat",
      "year": 2004,
      "memoryYear": 2004,
      "place": "Toscane",
      "headline": "La batterie à la bouche",
      "text": "Parmi les musiques qui mettaient tout le monde d'accord dans la famille, il y avait bien sûr cet album de BETC1. Un CD écouté en boucle tout l'été, pendant nos vadrouilles en voiture à travers les collines de la Toscane. Pas de paroles dans la chanson ? Pas de soucis, Romain était là pour mettre l'ambiance en imitant les batteries avec sa bouche et ses gestes !",
      "youtube": "https://music.youtube.com/watch?v=y8Vr53on5hs",
      "cover": "assets/covers/19.jpg",
      "photos": []
    },
    {
      "title": "Le Gorille",
      "artist": "Georges Brassens",
      "album": "La Mauvaise Réputation",
      "year": 1952,
      "memoryYear": 2004,
      "place": "Sur la route",
      "headline": "Le quatuor à l'arrière",
      "text": "Pendant les trajets en voiture, Maman est ravie d'écouter et de faire découvrir à ses enfants les classiques de la chanson française. Eux sont un peu moins ravis...sauf quand il s'agit de Georges Brassens : Romain trouve ses chansons tellement cocasses qu'il fera vite rire toute la famille avec ses imitations et ses fous rires contagieux. Bientôt, c'est le quatuor à l'arrière de la voiture qui réclamera du Georges Brassens !",
      "youtube": "https://music.youtube.com/watch?v=y5Hb5I67Qpc",
      "cover": "assets/covers/20.jpg",
      "photos": []
    },
    {
      "title": "Stumblin' In",
      "artist": "CYRIL",
      "album": "Single",
      "year": 2023,
      "memoryYear": 2006,
      "place": "Paris · Centrale",
      "headline": "Les week-ends à Centrale",
      "text": "2006. Après les khôlles de la semaine et la Pâle du samedi après-midi, Julia quitte de temps en temps sa piaule de Ginette pour aller rejoindre Romain à Centrale. Le tapis de sol est moelleux, la cuisine d'étage où l'on mange avec les copains de Romain d'une propreté irréprochable, les dimanches studieux et un peu sportifs au parc de Sceaux et l'heure de reprendre le RER arrive toujours trop vite.",
      "youtube": "https://music.youtube.com/watch?v=57VMB1IzLKY",
      "cover": "assets/covers/21.jpg",
      "photos": []
    },
    {
      "title": "Love Today",
      "artist": "Mika",
      "album": "Life in Cartoon Motion",
      "year": 2007,
      "memoryYear": 2007,
      "place": "Paris",
      "headline": "Le premier iPhone",
      "text": "Romain, étudiant, gère son budget. On avait compté de quoi renouveler ses vêtements et devinez quoi, Romain préfère garder son jean troué et s'acheter le 1er iPhone dès qu'il sort! Rien n'y fait, y'a toujours un truc informatique à acheter !",
      "youtube": "https://music.youtube.com/watch?v=AWiccrTB4LM",
      "cover": "assets/covers/22.jpg",
      "photos": []
    },
    {
      "title": "Peace & Tranquility to Earth",
      "artist": "Roudoudou",
      "album": "Listener's Digest",
      "year": 1998,
      "memoryYear": 2007,
      "place": "Seillans",
      "headline": "Les tricks de Seillans",
      "text": "Parmi les passions de Romain, on ne peut pas ne pas parler du football, qu'il pratique avec succès depuis ses 6 ans à travers la France, l'Europe et le monde. Les vacances sont souvent l'occasion de s'exercer pendant des heures aux \"tricks\" avec le ballon et de développer ses talents de vidéo-monteur. A quand la prochaine vidéo ?",
      "youtube": "https://music.youtube.com/watch?v=lb5g0Wx-8ds",
      "cover": "assets/covers/23.jpg",
      "photos": []
    },
    {
      "title": "橄欖樹 · The Olive Tree",
      "artist": "齊豫 · Chyi Yu",
      "album": "橄欖樹",
      "year": 1979,
      "memoryYear": 2007,
      "place": "",
      "headline": "One of your first Chinese songs",
      "text": "One of your first Chinese songs - your Chinese teacher introduced it to you, and when she saw us riding bikes together, it reminded her of her own youth.",
      "youtube": "https://music.youtube.com/watch?v=YbVxjj9cnHM",
      "cover": "assets/covers/24.jpg",
      "photos": []
    },
    {
      "title": "Cachito",
      "artist": "Lisa Ono",
      "album": "",
      "year": 2005,
      "memoryYear": 2007,
      "place": "",
      "headline": "Cachito",
      "text": "Where your nickname came from. I've called you that ever since, sometimes we even forget the real meaning behind: little boy, but now you are no longer?",
      "youtube": "https://music.youtube.com/watch?v=cBRdTgEOh0U",
      "cover": "assets/covers/25.jpg",
      "photos": []
    },
    {
      "title": "Memories",
      "artist": "David Guetta feat. Kid Cudi",
      "album": "One More Love",
      "year": 2010,
      "memoryYear": 2009,
      "place": "Bruxelles",
      "headline": "Le nouvel an à Bruxelles",
      "text": "De retour de Chine pour la fin d'année 2009, Romain retrouve le reste de la famille à Bruxelles et la fête peut commencer. Au menu, un nouvel an dansant dans le salon rythmé par les douces mélodies de David Guetta. Those will be amongst the best memories.",
      "youtube": "https://music.youtube.com/watch?v=NUVCQXMUVnI",
      "cover": "assets/covers/26.jpg",
      "photos": []
    },
    {
      "title": "Por una cabeza",
      "artist": "Carlos Gardel · Scent of a Woman",
      "album": "Scent of a Woman (B.O.)",
      "year": 1992,
      "memoryYear": 2010,
      "place": "",
      "headline": "Our wedding tango",
      "text": "The tango we danced to. Still remember practicing with that Shanghai lady - quick, quick, slow. The performance went beautifully, even with missing steps and all :)",
      "youtube": "https://music.youtube.com/watch?v=7uA3mwfadAM",
      "cover": "assets/covers/27.jpg",
      "photos": []
    },
    {
      "title": "I Gotta Feeling",
      "artist": "Black Eyed Peas",
      "album": "The E.N.D.",
      "year": 2009,
      "memoryYear": 2010,
      "place": "",
      "headline": "Le sens profond des paroles",
      "text": "2010 c’est les Black Eyed Peas. Les fêtes en famille à cette époque sont toujours l’occasion d’écouter les tubes du groupe, que même Papa finit par chanter. Romain se délecte de la profondeur des paroles et de la maîtrise technique qui émane de ces morceaux.",
      "youtube": "https://music.youtube.com/watch?v=uSD4vsh1zDA",
      "cover": "assets/covers/28.jpg",
      "photos": []
    },
    {
      "title": "Outro",
      "artist": "M83",
      "album": "Hurry Up, We're Dreaming",
      "year": 2011,
      "memoryYear": 2011,
      "place": "Paris",
      "headline": "M83 à Paris",
      "text": "30 novembre 2011 à Paris. Louis a rejoint Romain à Paris après les cours, ce soir c'est concert de M83. Un moment épique dans une ambiance envoûtante sur les musiques de Hurry Up We're Dreaming, découvertes dans le documentaire inspirant The Art of Flight, et (très) largement réécoutées par la suite. Incroyable. Le lendemain, Romain reconduit Louis à la gare en scooter 3 roues, il faut qu'il arrive à l'heure pour son contrôle d'anglais à Compiègne.",
      "youtube": "https://music.youtube.com/watch?v=1cEy4UyYHI0",
      "cover": "assets/covers/29.jpg",
      "photos": []
    },
    {
      "title": "Think of Me",
      "artist": "The Phantom of the Opera",
      "album": "The Phantom of the Opera (2004)",
      "year": 2004,
      "memoryYear": 2012,
      "place": "London",
      "headline": "The interval",
      "text": "The first musical we watched together, and still one of our favourites. I still remember us in London, almost leaving during the interval because we thought it was over - then sneaking back in and pretending nothing had happened. So silly, and still hilarious.",
      "youtube": "https://music.youtube.com/watch?v=wOyUNQ6bM3U",
      "cover": "assets/covers/30.jpg",
      "photos": []
    },
    {
      "title": "Sky and Sand",
      "artist": "Paul & Fritz Kalkbrenner",
      "album": "Berlin Calling",
      "year": 2008,
      "memoryYear": 2013,
      "place": "Au bord de la piscine",
      "headline": "Retrouvailles d'été",
      "text": "Avec l'âge et la distance, les souvenirs se font moins au quotidien mais plus intensément pendant les périodes de retrouvailles. Et quoi de mieux que de s'ambiancer en famille sur Paul Kalkbrenner l'été, autour de la piscine ?",
      "youtube": "https://music.youtube.com/watch?v=8ybFb_wKlvQ",
      "cover": "assets/covers/31.jpg",
      "photos": []
    },
    {
      "title": "She's Gone",
      "artist": "Steelheart",
      "album": "Steelheart",
      "year": 1990,
      "memoryYear": 2013,
      "place": "",
      "headline": "Voice of China",
      "text": "One of the few songs we both loved - which is rare in itself. The man who sang it on Voice of China was amazing.",
      "youtube": "https://music.youtube.com/watch?v=jzz16mRP2V8",
      "cover": "assets/covers/32.jpg",
      "photos": []
    },
    {
      "title": "This Girl",
      "artist": "Kungs vs Cookin' on 3 Burners",
      "album": "Layers",
      "year": 2016,
      "memoryYear": 2016,
      "place": "Seillans",
      "headline": "Ça va être massif !",
      "text": "Le DJ du mariage de Julia et Nathan l'avait assuré: ça va être massif! Souvenir d'un été 2016 bien rempli à Seillans",
      "youtube": "https://music.youtube.com/watch?v=kNtk-CnpL-Y&si=hGM4usv1N-6MDirY&drli=1",
      "cover": "https://i.ytimg.com/vi/kNtk-CnpL-Y/hqdefault.jpg",
      "photos": []
    },
    {
      "title": "Marea (We've Lost Dancing)",
      "artist": "Fred again.. & The Blessed Madonna",
      "album": "Actual Life",
      "year": 2021,
      "memoryYear": 2021,
      "place": "À distance",
      "headline": "Danser à distance",
      "text": "En 2021 c'est la crise, le monde est à l'arrêt suite à la pandémie du COVID-19, quelle période ! Romain est privé de vacances en France cette année. Malgré tout, on reste connecté virtuellement et on continue d'échanger, de se partager de la musique et de danser à distance dans cette ambiance étrange ! \"We haven't lost dancing !\"",
      "youtube": "https://music.youtube.com/watch?v=l4UkYBr1NnA",
      "cover": "assets/covers/35.jpg",
      "photos": []
    },
    {
      "title": "Highest Building",
      "artist": "Flume",
      "album": "Palaces",
      "year": 2022,
      "memoryYear": 2022,
      "place": "Toulouse - Singapour",
      "headline": "Le rêve au clavier ",
      "text": "Depuis la Chine ou Singapour, les récits rapportés de Romain font état de son goût pour le code et son rêve de monter sa propre boite IT. Depuis la France ou la Suisse, on s'imagine un Romain poursuivre son rêve au clavier de son ordinateur sur des sons enjaillés comme ceux de Flume, un incontournable des playlists pour se motiver.",
      "youtube": "https://music.youtube.com/watch?v=drwD1qFZDrU&si=OnlTZiwk8dEWssq7&drli=1",
      "cover": "https://i.ytimg.com/vi/drwD1qFZDrU/hqdefault.jpg",
      "photos": []
    },
    {
      "title": "不要怕 · A Je Lu",
      "artist": "吉克隽逸 · Jike Junyi",
      "album": "",
      "year": 2012,
      "memoryYear": 2024,
      "place": "Dali, Yunnan",
      "headline": "A night in Dali",
      "text": "You loved it the first time you heard it. That evening in Dali, with the singer who sat with us and sang it - one of the best nights we've had.",
      "youtube": "https://music.youtube.com/watch?v=m7GKeTyCZb4",
      "cover": "assets/covers/36.jpg",
      "photos": []
    },
    {
      "title": "Pinky Up",
      "artist": "KATSEYE",
      "album": "",
      "year": 2026,
      "memoryYear": 2026,
      "place": "Singapore",
      "headline": "Dinner with the girls",
      "text": "Can't believe our girls' childhood memories consist of songs like this - and even you can dance with your pinky up!",
      "youtube": "https://music.youtube.com/watch?v=tcUdXrMbTJs",
      "cover": "assets/covers/37.jpg",
      "photos": []
    },
    {
      "title": "Siren Head Funk (slowed)",
      "artist": "DJ VTTT77, MC Delux & DJ VYZ",
      "album": "",
      "year": 2025,
      "memoryYear": 2026,
      "place": "Singapore",
      "headline": "Your musical influence",
      "text": "This song demonstrates your musical influence on the girls :)",
      "youtube": "https://music.youtube.com/watch?v=DVQiOHJIE5A",
      "cover": "assets/covers/38.jpg",
      "photos": []
    },
    {
      "title": "Inuit",
      "artist": "Terra Nuna",
      "album": "",
      "year": null,
      "memoryYear": 2026,
      "place": "Singapour",
      "headline": "Invasion au 35 Jalan Rendang",
      "text": "Invasion au 35, Jalan Rendang, Singapour. 5 suisses débarquent chez Romain, Yuting, Yoyo et Feifei en ce mois d'avril 2026. Après un délicieux repas, on s'attarde à table et Romain réussit enfin à retrouver cette musique dont l'air lui trottait dans la tête depuis des jours. À plus de 30 degrés et humidité ressentie 100%, entre l'esplanade de Marina Bay et les piscines du Shangri-La, les inuits n'ont qu'à bien se tenir!",
      "youtube": "https://music.youtube.com/watch?v=ODiRtQl7xns",
      "cover": "assets/covers/39.jpg",
      "photos": []
    },
    {
      "title": "La chanson de tes 40 ans",
      "artist": "Gemini",
      "album": "Compilation RV40",
      "year": 2026,
      "memoryYear": 2026,
      "place": "Singapour",
      "headline": "New Generation",
      "text": "Parce qu’on ne pouvait pas concluure cette compilation sans suivre la trend du moment, cette musique a été conçue par un petit artiste local pour célébrer 40 ans de souvenirs et de styles musicaux. Joyeux anniversaire Romain !",
      "youtube": "",
      "cover": "assets/covers/40-la-chanson-de-tes-40-ans-aiway0.jpg",
      "photos": [],
      "todo": "Déposer le fichier de la chanson IA : music/40-chanson-ia.mp3 (ou via l'éditeur, bouton « Choisir un fichier audio… »). Donner un vrai titre au morceau.",
      "audio": "music/40-chanson-ia.mp3",
      "download": true
    }
  ]
};
