# Commandes du projet

Référence des commandes utiles pour développer le frontend Angular (Alfred).  
Prérequis : Node.js, npm, et les dépendances installées (`npm install`).

Les scripts npm du `package.json` appellent le CLI Angular (`ng`).

---

## Démarrage et build

| Commande | Équivalent npm | Pourquoi l’utiliser |
| --- | --- | --- |
| `ng serve` | `npm start` | Lance le serveur de développement avec rechargement à chaud. Ouvrir `http://localhost:4200/`. |
| `ng build` | `npm run build` | Compile l’application pour la production dans `dist/`. |
| `ng build --watch --configuration development` | `npm run watch` | Rebuild automatique en configuration de développement. |
| `ng test` | `npm test` | Exécute les tests unitaires du projet. |
| `ng version` | — | Affiche la version du CLI et des paquets Angular. |

Alias courants de `ng serve` : `ng s`, `ng dev`.

---

## Génération de code : `ng generate`

```bash
ng generate --help
# alias
ng g --help
```

**Pourquoi l’utiliser :** le CLI crée la structure de fichiers, les imports de base et le nommage cohérents avec Angular. Préférez-le à la création manuelle des fichiers (surtout composants, services, guards, interceptors).

Après génération, **déplacez / adaptez** le code pour respecter l’architecture du projet (`features/`, `shared/pages/`, `shared/components/`, `core/`). Voir [HOW_TO_ADD_A_FEATURE.md](./HOW_TO_ADD_A_FEATURE.md).

### Schematics utiles

| Commande | Alias | Usage dans ce projet |
| --- | --- | --- |
| `ng generate component <chemin>` | `ng g c` | Composants feature, pages (`shared/pages/...`) ou UI partagée (`shared/components/...`). |
| `ng generate service <chemin>` | `ng g s` | Services de feature ou services `core/`. |
| `ng generate guard <chemin>` | `ng g g` | Guards de route (ex. dans `core/guards/`). |
| `ng generate interceptor <chemin>` | — | Interceptors HTTP (ex. dans `core/interceptors/`). |
| `ng generate class <chemin>` | `ng g cl` | Classes utilitaires / modèles simples. |
| `ng generate enum <chemin>` | `ng g e` | Énumérations. |
| `ng generate interface <chemin>` | `ng g i` | Interfaces TypeScript (souvent remplacées par des types Zod dans ce projet). |
| `ng generate pipe <chemin>` | `ng g p` | Pipes de transformation d’affichage. |
| `ng generate directive <chemin>` | `ng g d` | Directives. |
| `ng generate resolver <chemin>` | `ng g r` | Resolvers de route (préchargement de données). |
| `ng generate environments` | — | Fichiers d’environnement (déjà présents : `src/environments/`). |

### Options fréquentes

```bash
ng generate component shared/pages/dashboard --flat=false
ng generate service features/dashboard/dashboard --skip-tests
ng generate guard core/guards/role --functional
```

| Option | Intérêt |
| --- | --- |
| `--flat=false` | Place le composant dans son propre dossier (recommandé pour pages et composants non triviaux). |
| `--skip-tests` | Omet le fichier de test si vous n’en ajoutez pas tout de suite. |
| `--dry-run` / `-d` | Simule la génération sans écrire les fichiers. |
| `--defaults` | Évite les prompts interactifs (valeurs par défaut). |
| `--force` | Écrase les fichiers existants (à utiliser avec prudence). |

Liste complète :

```bash
ng generate <schematic> --help
# exemple
ng generate component --help
```

### Exemples alignés avec l’architecture

```bash
# Composant métier d’une feature
ng g c features/dashboard/dashboard.component --flat=false

# Service de la feature
ng g s features/dashboard/dashboard --skip-tests

# Page routable (composition)
ng g c shared/pages/dashboard --flat=false

# Composant UI réutilisable
ng g c shared/components/user-avatar --flat=false

# Guard dans core
ng g g core/guards/auth --functional --skip-tests
```

Ensuite : enregistrer la **page** dans `app.routes.ts`, et ajouter `canActivate: [authGuard]` uniquement si la page est privée.

---

## Autres commandes Angular CLI

| Commande | Pourquoi |
| --- | --- |
| `ng add <collection>` | Ajoute une librairie et configure le projet (ex. schémas Angular). |
| `ng update` | Met à jour Angular et les dépendances liées (`https://update.angular.dev/`). |
| `ng lint` | Lance le linter si un target lint est configuré. |
| `ng cache` | Gère le cache disque du CLI (stats, clean). |
| `ng config` | Lit / écrit des valeurs dans `angular.json`. |
| `ng completion` | Active l’autocomplétion shell pour `ng`. |

Aide générale :

```bash
ng --help
```

Documentation officielle : [Angular CLI](https://angular.dev/tools/cli).

---

## npm (scripts du dépôt)

```bash
npm install          # installer les dépendances
npm start            # ng serve
npm run build        # ng build
npm run watch        # build watch (dev)
npm test             # ng test
```

---

## API backend en local

En développement, l’URL API est définie dans `src/environments/environment.development.ts` (`apiBaseUrl`).  
Assurez-vous que le backend est démarré et joignable avant de tester login / `getUser()` / appels feature.
