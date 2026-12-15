# Ajouter une feature

Guide pas à pas pour ajouter une nouvelle fonctionnalité tout en respectant l’architecture du projet.

Pour le détail des commandes CLI, voir [COMMANDS.md](./COMMANDS.md).  
Pour le style UI, voir [UI.md](./UI.md).  
Pour les règles destinées aux agents IA, voir [AGENTS.md](../AGENTS.md).

---

## Architecture à respecter

```
src/app/
  core/                      # Infrastructure transversale (ne pas y mettre la feature)
  features/<ma-feature>/     # Service, DTOs, composants métier
  shared/
    components/              # Composants réutilisables (plusieurs features / pages)
    pages/<ma-page>/         # Pages routables (composition uniquement)
  app.routes.ts              # Les routes pointent vers les pages, pas les features
```

Règles essentielles :

1. **Toute page affichée via le routeur** vit dans `shared/pages/`.
2. Une page **assemble** des composants de `features/...` et/ou `shared/components/`.
3. La **logique métier et les appels API** restent dans le service de la feature.
4. Les appels HTTP passent par `AsyncHttpClient`, avec validation Zod des réponses.
5. L’utilisateur courant se récupère uniquement via `AuthService.getUser()`.
6. L’UI utilise **PrimeNG** pour les composants (boutons, champs, toasts, tableaux, dialogs, etc.) — [documentation PrimeNG](https://primeng.org/).
7. Le style visuel est **pro / sobre** (bleu, angles 90°, tips) — [UI.md](./UI.md) et [AGENTS.md](../AGENTS.md).
8. Les erreurs HTTP sont déjà mappées en `ApiError` / `ValidationError` (messages FR, jamais de texte technique type « Failed to fetch ») : affichez-les avec un toast PrimeNG.
9. Ajoutez `authGuard` sur la route **uniquement** si la page est privée.

---

## Étapes recommandées

### 1. Créer le dossier feature

Exemple pour une feature `dashboard` :

```text
src/app/features/dashboard/
  dashboard.service.ts
  dashboard.dto.ts          # schémas Zod + types si besoin
  dashboard.component/      # composant(s) métier
```

Génération CLI (adapter le chemin) :

```bash
ng generate component features/dashboard/dashboard.component --flat=false
ng generate service features/dashboard/dashboard --skip-tests
```

Puis :

- Remplacer éventuellement `@Injectable({ providedIn: "root" })` par `@Service()` si vous suivez la convention Angular v22+ du projet.
- Injecter les dépendances avec `inject()`, pas le constructeur.
- Structurer le fichier avec les sections de commentaires du projet (`Interfaces`, `Methods`, etc.).

### 2. Implémenter le service

- Utiliser `AsyncHttpClient` (`core/services/async-http-client.ts`).
- Définir un schéma Zod pour chaque payload important, puis `Schema.parse(response)`.
- En cas d’erreur métier locale (ex. incohérence de formulaire), renvoyer `throwError(() => new ApiError(title, detail))`.

Ne pas appeler `HttpClient` directement depuis la feature.

### 3. Implémenter le(s) composant(s) feature

- **UI : PrimeNG obligatoire** — boutons (`pButton`), champs, labels flottants, toasts, etc. Consulter la [doc PrimeNG](https://primeng.org/) pour l’API de chaque composant. Ne pas introduire une autre lib UI.
- **Style visuel** : logiciel pro **sobre** (bleu / navy, angles 90°, tips courts). Suivre [UI.md](./UI.md) et la section *Visual design* de [AGENTS.md](../AGENTS.md). Utiliser `.app-page-header`, `.app-section-heading`, `.app-tip` ; pas d’eyebrows, pas de hero marketing, pas de dégradés décoratifs.
- Formulaires : Signal Forms si possible, sinon Reactive Forms.
- État local : `signal` / `computed`.
- Affichage des erreurs :

```ts
error: (error: ApiError) => {
  this.toastService.add({
    severity: "error",
    summary: error.title,
    detail: error.detail,
    life: 10000,
  });
}
```

- Succès : toast `severity: "success"` si pertinent.
- Templates : `@if` / `@for` / `@switch`, bindings `class` / `style` (pas de `ngClass` / `ngStyle`).

### 4. Créer la page (obligatoire pour le routage)

```bash
ng generate component shared/pages/dashboard --flat=false
```

La page doit rester mince :

- `imports` : composants feature et/ou `shared/components`
- template : composition layout + balises des composants
- **pas** d’appels HTTP, **pas** de logique métier lourde

Exemple de template :

```html
<div id="dashboard-page">
  <app-dashboard-component />
</div>
```

### 5. Enregistrer la route

Dans `src/app/app.routes.ts` :

```ts
import { DashboardPage } from "./shared/pages/dashboard/dashboard";
import { authGuard } from "./core/guards/auth-guard";

export const routes: Routes = [
  // ...
  {
    path: "dashboard",
    component: DashboardPage,
    canActivate: [authGuard], // uniquement si la page est privée
  },
];
```

| Type de page | Guard |
| --- | --- |
| Publique (login, register, …) | Aucun |
| Privée (espace connecté) | `canActivate: [authGuard]` |

Le guard s’appuie sur `AuthService.getUser()` : token + `GET /auth/me`. Ne pas inventer un autre mécanisme de session.

### 6. Composants partagés (si besoin)

Si un élément d’UI est réutilisé par plusieurs features ou pages :

```bash
ng generate component shared/components/mon-composant --flat=false
```

Sinon, gardez le composant dans la feature.

### 7. Vérifications finales

- [ ] Route → page dans `shared/pages/`
- [ ] Page = composition uniquement
- [ ] API via `AsyncHttpClient` + Zod
- [ ] Erreurs via `ApiError` + toast
- [ ] User courant via `AuthService.getUser()` si nécessaire
- [ ] Guard présent seulement si la page est privée
- [ ] Composants UI via PrimeNG ([doc](https://primeng.org/))
- [ ] Style sobre respecté ([UI.md](./UI.md) : 0 radius, tips, pas de look « IA »)
- [ ] Chaînes en double quotes (`"`)
- [ ] Accessibilité de base (labels, contraste, focus)

---

## Exemple de référence dans le dépôt

La feature `auth` illustre le modèle attendu :

| Élément | Emplacement |
| --- | --- |
| Service + login/register + `getUser()` | `features/auth/auth.service.ts` |
| Composant UI | `features/auth/auth.component/` |
| Page routable | `shared/pages/auth/` |
| Route publique | `app.routes.ts` → `path: "auth"` (sans guard) |
| Guard privé (à réutiliser) | `core/guards/auth-guard.ts` |
| Erreurs HTTP | `core/interceptors/error-interceptor.ts` + `core/models/error.ts` |

---

## Ce qu’il ne faut pas faire

- Pointer une route directement vers un composant de `features/`
- Mettre la logique métier dans `shared/pages/`
- Dupliquer `/auth/me` ou la lecture du token hors de `AuthService`
- Réintercepter les status HTTP dans chaque composant (déjà fait par `errorInterceptor`)
- Créer des dossiers parallèles (`views/`, `containers/`, pages dans la feature) sans décision d’équipe
- Remplacer ou doubler PrimeNG par une autre lib UI (Material, Bootstrap, etc.)
- Réintroduire un look « IA » / marketing (eyebrows, logo lettre par lettre, gros hero, bandes dégradées sur les cartes, coins arrondis, thème violet)
