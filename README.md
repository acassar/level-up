# Level up

Des quêtes choisies pour le mois, seul ou à deux, contre un boss. Une app pensée pour le téléphone,
installable, sans mot de passe.

## Les règles

| Élément          | Règle                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Quêtes           | Répétée (1 à 7 fois par semaine), unique, ou compteur. Une quête compteur vaut 4 réussites                              |
| Difficulté       | Facile 10, moyenne 25, épique 50 : dégâts et XP d'une réussite                                                          |
| Paliers du boss  | 50 % bronze, 70 % argent, 90 % or (moyenne de la part accomplie par chacun)                                             |
| Bonus de palier  | 100, 200 ou 300 XP à la fin du mois                                                                                     |
| Niveaux          | Un tous les 500 XP. Chacun ouvre une malle : 3 objets au hasard, on en garde un                                         |
| Combo            | Quête commune cochée par les deux le même jour : +50 % de dégâts et +10 XP chacun                                       |
| Série            | Un jour compte dès qu'une quête est cochée ; 2 jokers par mois                                                          |
| Alléger, retirer | Seuls les jours qui restent changent : les jours passés restent comptés                                                 |
| Métiers          | Chaque quête en nourrit un (6 en tout). 1 niveau = 200 XP ; un familier au niveau 2, un objet aux niveaux 3 et 6        |
| Boss à deux      | Moyenne de la part accomplie par chacun ; les quêtes communes sont partagées à égalité                                  |
| Familiers        | Cosmétiques : 7 par les métiers (deux pour Complice), les 9 autres dans les malles. Ni faim ni entretien, rien à perdre |
| Vacances         | Les jours de pause sortent des dégâts prévus et de la série                                                             |
| Coches           | Aujourd'hui ou hier seulement. Le dernier jour du mois reste donc ouvert jusqu'au 1er au soir                           |

Rien de gagné ne se perd : alléger ou retirer une quête ne supprime ni dégâts ni XP.
C'est un jeu de confiance : on déclare ce qu'on a fait.

## Démarrer

Node 22 et pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev          # API sur :3000, application sur :5173
pnpm test
```

## Architecture

```
apps/api         NestJS + Drizzle + SQLite. game.service (écritures), state.service (lecture)
apps/web         Vue 3 + Vite + Pinia, PWA
packages/shared  règles du jeu, catalogue (objets, boss, idées), contrat de l'API
```

Chaque écriture renvoie l'état complet (`State`), que l'application affiche tel quel. L'autre membre
du duo voit les changements au retour sur l'app, ou dans la minute.

Chaque personne a un jeton secret, gardé sur l'appareil. Le lien « Réglages → Mon lien personnel »
permet de retrouver son compte ailleurs.

## Mettre en ligne

Sur un serveur avec Docker et un nom de domaine :

```bash
cd deploy
cp .env.example .env    # y mettre le domaine
docker compose up -d --build
```

Derrière un proxy qui gère déjà HTTPS, mettre `SITE_ADDRESS=:80` et `HTTP_PORT` dans `.env`. Ce
proxy doit être sur une adresse privée pour que la limite d'essais distingue les visiteurs.

Les données sont dans le volume `data` (`/data/levelup.db`).

## Pas encore là

Notifications, mise à jour en direct du duo, défis et coups de pouce, badges, coches hors ligne.
