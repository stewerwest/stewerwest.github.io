# stewerwest.github.io

Le site de Younès Dakiche, en deux côtés : les applications (`index.html`) et le parcours (`parcours.html`).

## Ajouter une application

Copier un fichier de `applis/`, lui donner le numéro suivant, changer les textes, les couleurs et les magasins. La page se refait toute seule à chaque envoi sur `main`.

- `scene` : l'image plein écran de l'accueil. `img/nom.webp` (1920 × 1080, sujet à droite) et `img/nom-m.webp` (900 × 1050, téléphone).
- `visuel` : le grand panneau. `ecrans` (piloté par `fonctions`), `telephones` (trois écrans), `duel` (deux images), `relief` (sept points de vue) ou `images`.
- `etape` : 1 conception, 2 développement, 3 essais. L'étape 4, en ligne, vient toute seule des magasins.
- `chantier` : une phrase sur le travail en cours, pour le tableau d'avancement.

## Ce qui est automatique

Chaque jour, `outils/maj.py` interroge le Microsoft Store, Google Play et l'App Store. Une appli passe à « En ligne » dès qu'elle est en ligne, avec son lien, sa version et sa date quand le magasin les donne.

- `logiciel` (facultatif) : écrans du logiciel sous le panneau, `image` et `texte`.

## Les animations

Elles n'utilisent ni WebGL ni vidéo : Chrome, Edge, Firefox et Safari les affichent toutes. Si l'appareil demande moins de mouvement, la page passe en fondus et propose un bouton pour tout activer.

## Travailler en local

```sh
python3 outils/maj.py --local
```

`index.html` est fabriqué : modifier `modele/page.html`. `parcours.html` se modifie directement. Après un changement dans `cv.html`, refaire `cv.pdf` depuis un navigateur.

Police Schibsted Grotesk, licence OFL (dossier `polices/`). Les illustrations et les textes ne sont pas libres de droits.
