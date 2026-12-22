# One Piece Card Battle — démo solo

Version de démonstration du jeu : on affronte l'ordinateur, **sans compte ni connexion**.
Projet scolaire sans but commercial. Les visuels One Piece appartiennent à leurs ayants droit.

Le jeu complet à deux joueurs (Firebase, parties en ligne) est dans un autre dépôt.

## Règles
- 5 PV chacun, un deck de 10 cartes choisies parmi 20, 3 cartes sur le terrain.
- À tour de rôle, on attaque avec une carte. L'autre défend avec une carte ou encaisse (-1 PV).
- Si l'ATK est strictement supérieure à la DEF, le défenseur perd 1 PV.
- La partie s'arrête à 0 PV ou quand un joueur n'a plus de cartes.
- L'ordinateur joue au hasard : il attaque avec une carte tirée au hasard et, en défense, bloque avec une carte au hasard ou encaisse (une chance sur deux).

## Lancer en local
    npm install
    npm run dev

## Tests
    npm test

## Déploiement (Netlify)
Build : `npm run build`, dossier publié : `dist`.

## À savoir
- Les cartes viennent de l'API publique optcgapi.com (extension OP-01). Les stats ATK/DEF sont tirées au hasard à chaque visite. Si l'API ne répond pas, des cartes de remplacement inventées sont utilisées.
- Mettre l'image `one-piece-poster-grand-format-final-fight.jpg` dans `public/` (fond d'écran), comme dans le projet principal.
- Écran en paysage : sur téléphone en portrait, un message demande de tourner l'appareil.
