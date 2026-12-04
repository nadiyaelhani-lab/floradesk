# FloraDesk V1

FloraDesk aide une pépinière à suivre son stock de plantes et à décider quand vérifier l’arrosage en fonction de la météo locale. La branche `develop` contient la version présentée au jury.

[Ouvrir la démonstration en ligne](https://nadiyaelhani-lab.github.io/floradesk/) · [Consulter le tableau des user stories](https://github.com/users/nadiyaelhani-lab/projects/13)

## Fonctionnalités

- Consulter le nombre de références, le total des unités et la valeur du stock en dirhams. Ces trois indicateurs se mettent à jour après chaque modification.
- Rechercher une plante par nom commun ou scientifique, filtrer par catégorie et trier par nom, prix ou quantité. Le bouton « Voir plus » affiche la suite de l’inventaire.
- Ajouter ou modifier une plante avec le formulaire et confirmer sa suppression. Un badge « Stock critique » signale les plantes dont il reste cinq unités ou moins.
- Rechercher une ville marocaine pour consulter sa température, le vent, les précipitations et un conseil d’arrosage.
- Retrouver l’inventaire et la dernière ville après rechargement grâce à `localStorage`. La sauvegarde est propre au navigateur et à l’adresse utilisée.

## Captures d’écran

### Inventaire

<img src="docs/captures/inventaire.png" alt="Inventaire de la pépinière avec le résumé du stock et les commandes de recherche" width="440">

### Ajout d’une plante

<img src="docs/captures/formulaire.png" alt="Formulaire d’ajout d’une plante avec ses noms commun et scientifique" width="440">

## Technologies utilisées

L’interface utilise HTML, CSS et JavaScript natif organisé en modules. Lors de la première visite, l’application charge les plantes depuis `plants.json` avec `fetch`. La météo provient de l’API Open-Meteo et nécessite une connexion Internet. GitHub Pages héberge la démonstration.

## Lancer le projet

Avec Git et Python 3 installés, exécuter les commandes suivantes dans un terminal.

```bash
git clone --branch develop https://github.com/nadiyaelhani-lab/floradesk.git
cd floradesk
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvrir [FloraDesk en local](http://127.0.0.1:8000/). Pour arrêter le serveur, appuyer sur `Ctrl+C`. Dans VS Code, on peut aussi ouvrir le dossier cloné et lancer `index.html` avec l’extension Live Server.

## Vérifier la sauvegarde locale

1. Ajouter une plante de test avec 12 unités à 25 DH. Le stock augmente d’une référence, de 12 unités et de 300 DH. Recharger la page et rechercher la plante.
2. Modifier sa quantité à 4 et recharger la page. La carte affiche 4 unités et le badge « Stock critique ».
3. Supprimer la plante, confirmer et recharger la page. La recherche ne renvoie plus cette plante.
4. Rechercher la météo de Safi et recharger la page. Le champ Ville contient encore Safi.
