You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices, **and the project architecture described below**.

Human-oriented docs live in `documentation/`. Prefer those for onboarding; this file is the source of truth for AI agents.

---

## Project architecture (mandatory)

```
src/app/
  core/                 # App-wide infrastructure only
    guards/             # Route guards (e.g. authGuard)
    interceptors/       # HTTP interceptors (token, errors)
    models/             # Shared domain models + Zod schemas (User, ApiError, …)
    services/           # Cross-cutting services (AsyncHttpClient, …)
  features/<name>/      # Business feature: service, DTOs, feature components
  shared/
    pages/<name>/       # Route-level pages (composition only)
    components/         # Reusable UI components shared across features
  app.routes.ts         # Routes point to shared/pages only
  app.config.ts         # Providers, interceptors, PrimeNG, ErrorHandler
```

### Layer responsibilities

| Layer | Role | Must NOT |
| --- | --- | --- |
| `core/` | Guards, interceptors, shared models, HTTP client, global error handling | Feature UI, feature-specific business screens |
| `features/<name>/` | Feature service, DTOs/Zod schemas, feature components | Be registered directly as route `component` |
| `shared/pages/` | Thin page shells that compose feature and/or shared components | Contain business logic, HTTP calls, or form submit logic |
| `shared/components/` | Reusable presentational / interactive UI used by several features or pages | Own feature-specific API calls (prefer feature services) |

### Pages vs components (critical)

- **Every routable screen is a page** under `shared/pages/<page-name>/`.
- Pages **compose** components from `features/<name>/` and/or `shared/components/`.
- Routes in `app.routes.ts` must import **pages**, never feature components directly.
- Feature components hold UI + interaction for that domain; pages only assemble layout.

Example (existing auth flow):

- Route → `shared/pages/auth/AuthPage`
- Page template → `<app-auth-component />`
- Feature → `features/auth/auth.component/` + `features/auth/auth.service.ts`

### HTTP & environments

- Always call the API through `AsyncHttpClient` (`core/services/async-http-client.ts`), never raw `HttpClient` in features.
- Use `environment.apiBaseUrl` via `AsyncHttpClient` (already wired).
- Validate API payloads with **Zod** schemas (`.parse(...)`) before using data.

---

## Coding style (project conventions)

Follow existing file structure and comment sections:

```ts
//
//   Interfaces
//

//
//   State
//

//
//   Methods
//
```

Use the same section titles when they fit (`Enums`, `Forms`, `Constructors`, `Fields`, etc.). Keep blank lines around section headers as in the existing codebase.

### TypeScript

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain
- Use **double quotes** (`"`) for string literals (escape with `'` outer only if needed)
- Prefer named types / Zod-inferred types over ad-hoc inline shapes when reused
- Keep methods focused; avoid god services

### Angular

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators (default in Angular v20+)
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly (`OnPush` is default in Angular v22+)
- Use signals for local state (`signal`, `computed`, `linkedSignal`)
- Implement lazy loading for feature routes when the feature grows beyond a single page
- Do NOT use `@HostBinding` / `@HostListener`; use the `host` object on `@Component` / `@Directive`
- Use `NgOptimizedImage` for static images (not for inline base64)
- Prefer `@Service()` for new singleton services (Angular v22+); use `inject()` instead of constructor injection
- Prefer Signal Forms (`@angular/forms/signals`) for new forms; otherwise Reactive forms (never Template-driven)
- Do NOT use `ngClass` / `ngStyle`; use `class` / `style` bindings
- Do NOT import `CommonModule`; import only the directives/pipes used
- Use native control flow: `@if`, `@for`, `@switch` (not `*ngIf` / `*ngFor` / `*ngSwitch`)

### UI components — PrimeNG (mandatory)

- **Must use [PrimeNG](https://primeng.org/) for UI components** (buttons, inputs, labels, toasts, tables, dialogs, menus, etc.).
- Do not reinvent equivalent controls with raw HTML/CSS when a PrimeNG component exists.
- Import only the PrimeNG modules/components you need (same pattern as auth: `ToastModule`, `ButtonModule`, `FloatLabelModule`, …).
- Theme is already configured via `providePrimeNG` in `app.config.ts` (Aura) — do not add a second UI kit (Material, Bootstrap, etc.).
- Documentation: https://primeng.org/ — check the component API before inventing props or markup.
- Prefer components already used in the project when several options fit (Toast, Button, FloatLabel, …).

### Components

- Keep components small and single-responsibility
- Use `input()`, `output()`, `model()` (not decorator-based inputs/outputs)
- Prefer inline templates only for very small components; otherwise external `.html` / `.css` next to the TS file
- Feature component selectors follow existing pattern (e.g. `app-auth-component`); page selectors use `app-<name>-page`
- Build feature/shared UI on top of PrimeNG primitives; custom CSS is for layout/branding only

### State

- Signals for local component state
- `computed()` for derived state
- Do NOT use `mutate` on signals; use `update` or `set`
- Keep transformations pure and predictable

### Accessibility

- Must pass AXE checks
- Must meet WCAG AA (focus, contrast, ARIA)

---

## Authentication, current user, errors, routing & guards

### Retrieving the current user

- **Only** via `AuthService.getUser()` (`features/auth/auth.service.ts`).
- Flow already implemented:
  1. Require `access_token` in `localStorage` (throws if missing)
  2. `GET /auth/me` through `AsyncHttpClient`
  3. Validate with `UserSchema.parse(...)` and return `Observable<User>`
- Token is attached automatically by `tokenInterceptor`.
- Do **not** duplicate `/auth/me` calls, parse logic, or token reads in components/pages.
- Login/register store the token via `AuthService` (`setAccessToken` + `LoginDtoSchema`).

### Error handling (mandatory pattern)

Pipeline:

1. `errorInterceptor` maps HTTP failures to `ApiError` / `ValidationError` (`core/models/error.ts`)
2. Feature components catch in `subscribe({ error })` and show a PrimeNG toast via `MessageService`
3. Unexpected client errors go to `GlobalErrorHandler`

Rules for agents:

- Do **not** re-implement HTTP status mapping in components
- Type subscribe errors as `ApiError` (or handle `ValidationError` when field-level UX is needed)
- Toast pattern (already used in auth):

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

- Domain/business failures that are not HTTP can `throwError(() => new ApiError(title, detail))` from the feature service (see password mismatch in `register`)
- Do not swallow errors silently; do not `alert()` / raw `console.error` as user-facing UX

### Routing

- Declare routes in `app.routes.ts`
- `path` → **page** component from `shared/pages/...`
- Public pages (e.g. auth): **no** `authGuard`
- Protected pages: add `canActivate: [authGuard]`
- Prefer a wildcard redirect consistent with app entry (currently `**` → `auth`)
- When adding a protected area, also plan redirects for unauthenticated users (guard currently returns `false`; extend carefully if navigation UX must change)

### Guards — when to use / when not

Use `authGuard` (`core/guards/auth-guard.ts`) when:

- The page requires a logged-in user
- The page should not render without a valid session (`getUser()` success)

Do **not** use `authGuard` when:

- The page is public (login/register, landing, legal, …)
- Protection is only needed for a child action already enforced by the API (still prefer a guard for whole private shells)

`authGuard` must keep using `AuthService.getUser()`:

```ts
return authService.getUser().pipe(
  map(() => true),
  catchError(() => of(false)),
);
```

Do not invent a parallel “isLoggedIn” flag that bypasses `getUser()` / token + `/auth/me`.

---

## Adding code (checklist for agents)

1. Feature logic/UI → `features/<feature>/`
2. Reusable UI → `shared/components/`
3. New screen → `shared/pages/<page>/` composing the above
4. Register the **page** in `app.routes.ts` (+ `authGuard` only if private)
5. HTTP → `AsyncHttpClient` + Zod parse in the feature service
6. User-facing errors → `ApiError` / toast pattern
7. Current user → `AuthService.getUser()` only
8. Match section comments and double-quoted strings
9. UI controls via PrimeNG — https://primeng.org/

Do not invent parallel folders (`pages/` at feature root, `views/`, `containers/`, etc.) unless the user explicitly requests a migration.
Do not add another UI component library alongside PrimeNG.
