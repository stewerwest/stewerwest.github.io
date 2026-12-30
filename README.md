# stewerwest.github.io

Le CV en ligne de Younès Dakiche.

## Ajouter une application

Copier un fichier de `applis/`, lui donner le numéro suivant, changer les textes, les couleurs et les magasins. Sans `scene`, mettre une image dans `img/` et son chemin dans `image`. La page se refait toute seule à chaque envoi sur `main`.

## Ce qui est automatique

Chaque jour, `outils/maj.py` interroge le Microsoft Store, Google Play et l'App Store. Une appli marquée « Bientôt » passe à « Disponible » dès qu'elle est en ligne, avec son lien, sa version et sa date quand le magasin les donne.

## Travailler en local

```sh
python3 outils/maj.py --local
```

`index.html` est fabriqué : modifier `modele/page.html`. Après un changement dans `cv.html`, refaire `cv.pdf` depuis un navigateur.

Polices Anybody et Instrument Sans, licence OFL (dossier `polices/`). Les illustrations et les textes ne sont pas libres de droits.
