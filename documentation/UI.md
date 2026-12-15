# UI — style Alfred (frontend)

Guide court pour humains et agents. Les règles obligatoires pour les IA sont aussi dans [AGENTS.md](../AGENTS.md) (section **Visual design & theming**).

## Intention

Logiciel **pro**, **sobre**, **lisible**. Palette **bleu acier / slate** (saturation basse, pas neon), angles **à 90°**. Interface **simple et instinctive** : peu de blabla, **tips** pour guider, **toutes les features** restent disponibles.

Ce n’est **pas** une landing marketing, ni un dashboard “AI-generated”.

## À faire

- Titres de page compacts (classe `.app-page-header`).
- Aide contextuelle : préférer un **tooltip** (`pTooltip` sur une icône info) ; `.app-tip` seulement si le tip doit rester visible en permanence.
- En-têtes de section via `.app-section-heading` (titre + actions).
- Sections métier dans `.app-panel` (même padding / bordure).
- Listes de lignes via `.app-list` / `.app-list__row` (pas de gros tableaux décoratifs).
- Thème clair = **couches gris bleuté** (comme le sombre), bleu seulement en accent.
- Flux serré : peu de vide entre sections, largeur contenu ~64rem.
- Topbars basses (~3 rem), liens sobres.
- Tokens / variables : `--app-*` dans `src/styles.css`, preset PrimeNG `AlfredPreset`.
- Composants UI : **PrimeNG** uniquement.

## À ne pas faire

- Eyebrows en capitales espacées (`ESPACE DOMOTIQUE`, `AMBIANCES`, …).
- Logo Alfred lettre par lettre (`A L F R E D` en flex `space-between`).
- Fonds décoratifs (grilles, multi-dégradés, clip-path, glow).
- Cartes avec “visual” gradient + grosse icône en bandeau.
- Gros hero (`clamp(2rem, 4vw, 3rem)` + padding énorme).
- Coins arrondis, pills, glassmorphism, ombres molles empilées.
- Thèmes violet / indigo par défaut, Inter / Roboto comme police principale.

## Utilitaires CSS (`src/styles.css`)

| Classe | Usage |
| --- | --- |
| `.app-page` | Coque de page |
| `.app-page-header` | Bloc titre compact |
| `.app-section-heading` | Titre de section + actions |
| `.app-tip` | Tip / note d’aide |
| `.app-panel` | Section métier (padding unifié) |
| `.app-list` / `.app-list__row` | Liste de lignes |
| `.app-surface` | Panneau bordé |
| `.app-title` / `.app-subtitle` / `.app-muted` | Typo |

## Scroll reveal (page foyers)

La page **Mes foyers** utilise `appReveal` sur le **contenu utile** (header, liste, créer / rejoindre) — pas une section marketing « features produit ». Respecte `prefers-reduced-motion`.

## Exception : page de connexion / inscription

La page **auth** (`shared/pages/auth/` + `features/auth/auth.component/`) garde son rendu **brandé** (fond hero, logo Alfred lettre par lettre, carte élevée). **Ne pas la « sobériser »** ni l’aligner sur le reste de l’app sans demande explicite.

## Références dans le code

- Auth (exception brandée) : `features/auth/auth.component/`, `shared/pages/auth/`
- Liste foyers : `features/households/household-list.component/`
- Détail foyer : `features/households/household-detail.component/`
- Tokens : `src/styles.css`, `core/theme/alfred.preset.ts`
