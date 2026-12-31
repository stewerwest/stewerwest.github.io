# stewerwest.github.io

Le site de Younès Dakiche, en deux côtés : les applications (`index.html`) et le parcours (`parcours.html`).

## Ajouter une application

Copier un fichier de `applis/`, lui donner le numéro suivant, changer les textes, les couleurs et les magasins. La page se refait toute seule à chaque envoi sur `main`.

- `appareil` : `telephone`, `paysage`, `portable` ou `borne`. L'appareil en 3D affiche les images de `ecrans`.
- `etape` : 1 conception, 2 développement, 3 essais. L'étape 4, en ligne, vient toute seule des magasins.
- `chantier` : une phrase sur le travail en cours, pour le tableau d'avancement.

## Ce qui est automatique

Chaque jour, `outils/maj.py` interroge le Microsoft Store, Google Play et l'App Store. Une appli passe à « En ligne » dès qu'elle est en ligne, avec son lien, sa version et sa date quand le magasin les donne.

## Travailler en local

```sh
python3 outils/maj.py --local
```

`index.html` est fabriqué : modifier `modele/page.html`. `parcours.html` se modifie directement. Après un changement dans `js/source/trois.js`, lancer `outils/compiler-3d.sh`. Après un changement dans `cv.html`, refaire `cv.pdf` depuis un navigateur.

Polices Archivo et Instrument Sans, licence OFL (dossier `polices/`). Les illustrations et les textes ne sont pas libres de droits.
