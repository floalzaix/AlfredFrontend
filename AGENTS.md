You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices, **and the project architecture described below**.

Human-oriented docs live in `documentation/`. Prefer those for onboarding; this file is the source of truth for AI agents.

**UI style is mandatory** for any frontend change: follow *Visual design & theming* below and [documentation/UI.md](./documentation/UI.md). Prefer a sober pro product UI over marketing / “AI-generated” chrome.

---

## Project architecture (mandatory)

```
src/app/
  core/                 # App-wide infrastructure only
    guards/             # Route guards (e.g. authGuard)
    interceptors/       # HTTP interceptors (token, errors)
    models/             # Shared domain models + Zod schemas (User, ApiError, …)
    services/           # Cross-cutting services (AsyncHttpClient, ThemeService, …)
    theme/              # PrimeNG preset (AlfredPreset) — design tokens only
  features/<name>/      # Business feature: service, DTOs, feature components
  shared/
    pages/<name>/       # Route-level pages (composition only)
    components/         # Reusable UI (theme-toggle, …)
  app.routes.ts         # Routes point to shared/pages only
  app.config.ts         # Providers, interceptors, PrimeNG, ErrorHandler
src/styles.css          # CSS variables --app-*, utilitaires, overrides PrimeNG
```

### Layer responsibilities

| Layer | Role | Must NOT |
| --- | --- | --- |
| `core/` | Guards, interceptors, shared models, HTTP client, theme preset/service, global error handling | Feature UI, feature-specific business screens |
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
- Import only the PrimeNG modules/components you need (same pattern as auth: `ToastModule`, `ButtonModule`, `FloatLabelModule`, `SelectButton`, `ToggleSwitch`, …).
- Theme is configured via `providePrimeNG` + **`AlfredPreset`** (`core/theme/alfred.preset.ts`, based on Aura) — do not add a second UI kit (Material, Bootstrap, etc.).
- Documentation: https://primeng.org/ — check the component API before inventing props or markup.
- Prefer components already used in the project when several options fit (Toast, Button, FloatLabel, SelectButton, ToggleSwitch, …).

### Visual design & theming (mandatory)

Direction: **logiciel pro sobre**, palette **bleu / navy**, angles **90°**. UI **simple et instinctive** pour un public non technique : peu de texte, **tips courts**, toutes les features restent accessibles.

Tone reference: screens like `household-list`, `household-detail` — dense headers, flat panels, contextual tips. Not a marketing landing page.

**Exception — auth page:** keep the branded login/register look (hero backdrop, letter-spaced Alfred wordmark, elevated card). Do **not** sobérize `shared/pages/auth/` or `features/auth/auth.component/` unless the user explicitly asks.

See also: [documentation/UI.md](./documentation/UI.md).

#### Product UX (mandatory)

- Prefer **short labels** and **one tip** over paragraphs of explanation.
- Prefer help via `.app-help` + `pTooltip` (info icon). Do not add new `.app-tip` banners.
- Page headers: `.app-page-header` + compact `h1` (utility in `styles.css`). Do **not** rebuild huge hero intros (`clamp(2rem…3rem)` marketing titles, tall padding).
- Section headers: `.app-section-heading` when a title + action row is needed.
- Empty / loading states: short copy, left-aligned or simple dashed box — no big icon hero blocks unless already present and useful.
- Keep **all features**; simplify presentation, do not hide capabilities behind “cute” empty marketing sections.

#### Anti-patterns (do NOT introduce — “AI look”)

- Eyebrows / kicker lines in small caps with wide letter-spacing (`ESPACE DOMOTIQUE`, `VOTRE ESPACE…`, `AMBIANCES`, etc.).
- Letter-spaced brand marks (one letter per flex cell with `space-between`) — **except** on the auth page (allowed there).
- Heavy decorative backgrounds: multi-layer gradients, grid overlays, clip-path shapes, radial glows — **except** on the auth page (allowed there).
- Card “visual” bands with large icons + gradient headers.
- Purple / indigo AI defaults, glassmorphism, soft multi-layer shadows, pill clusters, stat strips, floating badges.
- Rounded corners (any radius other than **0**).
- Inter / Roboto / system-ui as primary UI fonts on branded surfaces.

#### Geometry

- **No border-radius** — angles stricts à **90°** everywhere (cards, buttons, inputs, dialogs, toast, toggles, etc.).
- Enforce via design tokens in `AlfredPreset` (`primitive.borderRadius.* = "0"`) **and** global CSS overrides in `styles.css` (PrimeNG sometimes ignores tokens on nested parts).

#### Colors & surfaces

- Primary palette: **blue** (tokens `{blue.*}` in the preset). Keep existing navy / steel blue family — do not retheme.
- Light: surfaces slate/white ; Dark: navy (`#0b1628` / `#060d18` family).
- App CSS variables live in `src/styles.css` (`--app-bg`, `--app-surface`, `--app-text`, `--app-primary`, `--app-border`, `--app-hero-*`, …).
- Prefer these `--app-*` variables (and PrimeNG `var(--p-*)`) over hard-coded hex in feature CSS, except when fixing contrast on a known fragile component.
- Shadows stay **subtle** (`--app-shadow-sm` / `--app-shadow-md` in `styles.css`). Do not inflate to large soft drops.

#### Dark mode (PrimeNG official API)

- `darkModeSelector: ".app-dark"` in `app.config.ts`.
- Toggle class on `<html>` via `ThemeService` (`core/services/theme.service.ts`) — persist in `localStorage` (`alfred-theme`), fall back to `prefers-color-scheme`.
- UI control: `shared/components/theme-toggle` (`p-toggleswitch`), fixed **bottom-left**, mounted from `App`.
- Prefer `(onChange)` on `p-toggleswitch` over relying only on `ngModelChange` when syncing with signals.
- Do **not** invent a parallel dark-mode system (`usePreset` swap, duplicate CSS themes, etc.).

#### Styling PrimeNG correctly (order of preference)

1. **Design tokens** in `AlfredPreset` (`definePreset`) — primary, radius, component tokens.
2. **Global overrides** in `src/styles.css` (`@layer app`) when nested PrimeNG parts ignore tokens (common for `ToggleButton` content inside `SelectButton`, `ToggleSwitch` slider/handle, etc.).
3. **Component-scoped CSS** for layout only (spacing, page composition) — not for re-skinning the whole kit.

When a PrimeNG control looks wrong (radius, washed colors, invisible label):

- Inspect the **inner** DOM (e.g. `.p-togglebutton-content`, `.p-togglebutton-label`) — styles on the host alone often fail.
- Override host **and** inner parts; verify **light and dark**.
- Keep `border-radius: 0` on new overrides.

#### Reusable layout utilities (`styles.css`)

Use existing classes instead of reinventing:

| Class | Role |
| --- | --- |
| `.app-page` | Full-height page shell |
| `.app-page-header` | Compact page title block (+ optional tip) |
| `.app-section-heading` | Section title row + actions |
| `.app-panel` | Feature section (unified padding / border) |
| `.app-list` / `.app-list__row` | Row lists (prefer over heavy tables) |
| `.app-surface` / `.app-surface--elevated` | Sharp panels with border / light shadow |
| `.app-stack` / `.app-stack--tight` | Vertical flex gap |
| `.app-title` / `.app-subtitle` / `.app-muted` | Typography helpers |
| `.app-help` | Info icon + `pTooltip` for contextual help |

#### Typography

- UI body/titles: **Manrope** (loaded in `index.html`).
- Brand wordmark: **Syne** via `--app-font-brand` — simple uppercase word (e.g. `Alfred`), modest size. **Not** letter-by-letter spread layouts.
- Do not default to Inter / Roboto / system stacks for branded surfaces.

### Components

- Keep components small and single-responsibility
- Use `input()`, `output()`, `model()` (not decorator-based inputs/outputs)
- Prefer inline templates only for very small components; otherwise external `.html` / `.css` next to the TS file
- Feature component selectors follow existing pattern (e.g. `app-auth-component`); page selectors use `app-<name>-page`
- Build feature/shared UI on top of PrimeNG primitives; custom CSS is for layout/branding only — **respect zero radius and `--app-*` tokens**

### State

- Signals for local component state
- `computed()` for derived state
- Do NOT use `mutate` on signals; use `update` or `set`
- Keep transformations pure and predictable

### Accessibility

- Must pass AXE checks
- Must meet WCAG AA (focus, contrast, ARIA)
- **Contrast**: verify both themes. Checked `SelectButton` uses ice blue (`#d9e4f5`) + navy text (`#0b1f3a`) — not washed primary-on-white nor low-contrast white-on-light-blue.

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
- Never surface raw technical strings to users (`Failed to fetch`, CORS, `Http failure…`) | the interceptor already replaces them with FR copy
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
10. Visual: **pro / sober** (see Visual design + [documentation/UI.md](./documentation/UI.md)) | **0 radius**, blue palette, `--app-*` / `AlfredPreset`, `.app-help` / `.app-page-header`; check PrimeNG **inner** parts + **light/dark** contrast
11. Dark mode only via `ThemeService` + class `.app-dark` (do not fork theming)
12. Do **not** reintroduce AI-looking chrome (eyebrows, hero gradients, letter-spread logos, decorative card bands)

Do not invent parallel folders (`pages/` at feature root, `views/`, `containers/`, etc.) unless the user explicitly requests a migration.
Do not add another UI component library alongside PrimeNG.
Do not reintroduce rounded corners, purple/indigo default AI themes, marketing heroes, or a second dark-mode mechanism.
