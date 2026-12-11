# Les Ateliers de la Banquise

Un jeu de gestion isométrique en français, jouable sur ordinateur et téléphone. Choisis un monde dans l’Atlas pour pêcher sous la glace, distiller de l’eau de cactus ou polliniser les lianes de la jungle et vendre leur nectar.

## Jouer

Ouvre `index.html` dans un navigateur. Sur ordinateur, utilise les flèches, ZQSD ou WASD pour te déplacer et E pour agir. Sur téléphone, glisse le doigt pour te déplacer et touche le bouton d’action. La progression se sauvegarde dans le navigateur.

## Modifier le jeu

Les fichiers JavaScript et CSS à la racine contiennent les mécaniques, les décors, les personnages, les commandes et les fichiers de l’interface. Après modification, exécute la commande suivante avec Python 3.

```sh
python3 build.py
```

Le script rassemble le code et l’illustration dans un fichier autonome, `index.html`, qui peut être servi par un hébergeur statique.
