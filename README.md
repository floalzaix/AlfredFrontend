# Alfred Frontend

Application web Angular du projet Alfred. Interface utilisateur connectée à l’API backend, avec authentification, gestion d’erreurs centralisée et architecture par features.

Stack principale : **Angular 22**, **PrimeNG**, **RxJS**, **Zod**.

---

## Prérequis

- Node.js (version compatible avec Angular 22)
- npm
- Backend Alfred accessible (URL de développement : voir `src/environments/environment.development.ts`)

---

## Installation

```bash
npm install
```

---

## Démarrer le back et le front

Ouvrir deux terminaux dans le dossier parent `Si&Infra` et les laisser ouverts. Au premier lancement, suivre la configuration de PostgreSQL et de la clé JWT dans le README du backend.

**Terminal 1 — PostgreSQL et API**

```powershell
cd backend
docker start alfred-db
dotnet run --project Backend.API --launch-profile http
```

**Terminal 2 — interface Angular** (après l’installation des dépendances)

```powershell
cd frontend
npm start
```

Ouvrir [http://localhost:8080/](http://localhost:8080/). L’application se recharge à chaque modification des sources. Le port **8080** est fixé dans `angular.json` (aligné avec le CORS backend). L’API de développement pointe vers `http://localhost:5050/api`.

---

## Scripts disponibles

| Script | Description |
| --- | --- |
| `npm start` | Serveur de développement |
| `npm run build` | Build de production (`dist/`) |
| `npm run watch` | Build en mode watch (configuration development) |
| `npm test` | Tests unitaires |

Détail des commandes CLI (`ng generate`, guards, etc.) : [documentation/COMMANDS.md](./documentation/COMMANDS.md).

---

## Architecture

```
src/app/
  core/                 Infrastructure (guards, interceptors, modèles, HTTP)
  features/             Fonctionnalités métier (services, DTOs, composants)
  shared/
    pages/              Pages routables (composition de composants)
    components/         Composants UI réutilisables
  app.routes.ts         Déclaration des routes (vers les pages)
  app.config.ts         Providers globaux
```

Principes :

- Les **routes** ciblent des pages dans `shared/pages/`.
- Les pages **composent** des composants issus des features ou de `shared/components/`.
- L’UI s’appuie sur **[PrimeNG](https://primeng.org/)** (pas d’autre kit de composants).
- Style visuel : **pro / sobre** (bleu, angles 90°, tips courts) — voir [documentation/UI.md](./documentation/UI.md) et [AGENTS.md](./AGENTS.md).
- Les appels API passent par `AsyncHttpClient`, avec validation Zod.
- L’utilisateur courant est récupéré via `AuthService.getUser()`.
- Les erreurs HTTP sont transformées en `ApiError` / `ValidationError` et affichées via toasts PrimeNG.
- Les pages privées utilisent `authGuard` ; les pages publiques (ex. auth) n’en ont pas.

Guide pour ajouter une feature : [documentation/HOW_TO_ADD_A_FEATURE.md](./documentation/HOW_TO_ADD_A_FEATURE.md).

---

## Environnements

| Fichier | Usage |
| --- | --- |
| `src/environments/environment.development.ts` | Développement local |
| `src/environments/environment.ts` | Production |

Configurer `apiBaseUrl` selon l’environnement cible.

Développement actuel : `http://localhost:5050/api` (voir
`environment.development.ts`). Le backend doit autoriser l’origine
`http://localhost:8080` (CORS).

---

## Documentation

| Document | Public |
| --- | --- |
| [documentation/HOW_TO_ADD_A_FEATURE.md](./documentation/HOW_TO_ADD_A_FEATURE.md) | Développeurs — ajouter une feature |
| [documentation/UI.md](./documentation/UI.md) | Développeurs / IA — style UI sobre (obligatoire) |
| [documentation/COMMANDS.md](./documentation/COMMANDS.md) | Développeurs — commandes npm / Angular CLI |
| [AGENTS.md](./AGENTS.md) | Agents IA — conventions, architecture et design à respecter |

---

## Ressources

- [Angular CLI](https://angular.dev/tools/cli)
- [Angular](https://angular.dev/)
- [PrimeNG — documentation](https://primeng.org/)
- [Zod](https://zod.dev/)
