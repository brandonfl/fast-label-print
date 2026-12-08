# fast-label-print

Petit site statique pour créer et imprimer des étiquettes sur planches A4 autocollantes (imprimante laser ou jet d’encre).

Tout se passe dans le navigateur : aucune donnée n’est envoyée à un serveur, aucune dépendance externe n’est chargée (la Content Security Policy bloque d’ailleurs toute requête sortante). Le projet en cours est sauvegardé dans le `localStorage` du navigateur et peut être exporté/importé en JSON.

## Fonctionnalités

- **Planches prédécoupées** : 15 formats A4 courants (65, 24, 21, 18, 16, 14, 10, 8, 6, 4, 2, 1 étiquettes…, références type Avery/Herma).
- **Planche personnalisée** : colonnes, lignes, dimensions, marges et pas au dixième de mm.
- **Planche pleine** (feuille non prédécoupée) : taille d’étiquette, marge, espacement, contours pointillés ou repères de coupe dans la marge.
- **Position de départ** pour réutiliser une planche déjà entamée (clic sur une case de l’aperçu).
- **Calibration** de l’imprimante (décalage X/Y) et **page de test** avec trait de contrôle de 100 mm.
- **Liste multi-étiquettes** : plusieurs modèles sur la même planche, quantités, « remplir la page », édition, duplication.
- **Import CSV** (fichier ou copier-coller depuis un tableur, séparateur `;`, `,` ou tabulation détecté automatiquement) et CSV modèle téléchargeable pour chaque template.
- **Taille du texte ajustée automatiquement** à chaque étiquette, avec signalement en rouge si le texte ne tient pas.

## Modèles

| Catégorie | Modèle | Contenu |
|---|---|---|
| Courrier | Destinataire | Adresse au format La Poste, ligne expéditeur optionnelle |
| Courrier | Expéditeur (retour) | Petite adresse de retour, idéale en planche de 65 |
| Courrier | Colis | Expéditeur, destinataire, mention FRAGILE / HAUT…, référence |
| Matériel IT | Inventaire matériel | Nom de machine, modèle, n° de série, n° d’inventaire, QR code |
| Matériel IT | Si trouvé, contacter | Coordonnées, QR `tel:` / `mailto:` |
| Matériel IT | Câble (drapeau) | Texte répété de part et d’autre de la pliure, lisible des deux côtés |
| Matériel IT | Carte Wi-Fi | SSID, mot de passe et QR code de connexion |
| Rangement / maison | Boîte de rangement | Bandeau de catégorie coloré, titre, liste du contenu |
| Rangement / maison | Bocal / congélation | Produit, date de préparation, date limite calculée |
| Rangement / maison | Prénom | Nom en très grand, sous-titre, cadre |
| Texte libre | Texte libre | Texte multiligne, police, alignements, bordure, QR optionnel |

## Imprimer correctement

Dans la fenêtre d’impression du navigateur :

1. **Échelle 100 %** / « Taille réelle » (jamais « Ajuster à la page »).
2. **Marges : aucune** (ou « Minimum »).
3. **En-têtes et pieds de page désactivés.**
4. Papier **A4**, orientation **portrait**.

Avec une nouvelle imprimante, imprimez d’abord la **page de test** sur une feuille normale, superposez-la à une planche à contre-jour, puis reportez l’écart mesuré dans *Planche → Calibration de l’imprimante*.

## Lancer en local

Les modules ES ne fonctionnent pas en `file://`, il faut un petit serveur HTTP :

```sh
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000>.

## Déployer sur GitHub Pages

Aucun build : dans *Settings → Pages* du dépôt, choisir **Deploy from a branch**, branche `master`, dossier `/ (root)`. Le fichier `.nojekyll` évite le traitement Jekyll.

## Structure

```
index.html            page unique
css/                  interface (app.css), étiquettes (label.css), impression (print.css)
js/main.js            état de l’application et branchements
js/sheets.js          formats de planches
js/layout.js          calcul de la grille et de la pagination
js/render.js          génération des pages A4 et de la page de test
js/fit.js             ajustement automatique de la taille du texte
js/csv.js             import / export CSV
js/templates/         un fichier par modèle d’étiquette
js/ui/                panneaux de l’interface
js/vendor/qrcode.mjs  qrcode-generator 2.0.4 (Kazuhiko Arase, licence MIT)
```

### Ajouter un modèle

Créer un fichier dans `js/templates/` qui exporte `{ id, name, category, description, recommended, fields, sample, fit, render }` (voir `libre.js` pour un exemple simple), puis l’ajouter à la liste dans `js/templates/index.js`. Les tailles de texte internes s’expriment en `em` : la taille de base est ajustée automatiquement à l’étiquette.
