# SUP-01 — Platform device catalog

Open **Catalogue** from the household dashboard while signed in as a
platform administrator, or navigate to `/admin/device-catalog`.

- List active and inactive entries, with pagination.
- Add and edit name, manufacturer, device type and protocol.
- Confirm deactivation; existing connected devices are preserved.
- Reactivate an inactive entry when it becomes available again.

The route guard and dashboard link use the global `role` returned by
`AuthService.getUser()`. The existing global `Admin` role corresponds
to the story's superadmin. A household's `Admin` membership is unrelated
and does not grant access. The backend remains authoritative (403).

The backend SUP-01 change is required: `GET /auth/me` includes `role`,
and `/api/admin/device-catalog` provides GET, POST, PUT and PATCH.
Older API profile responses default to the unprivileged `User` role.

The screen follows the existing Device feature, AsyncHttpClient, Zod,
PrimeNG, theme variables and thin page shell. API failures use toasts;
failed loads can be retried and failed saves leave the form open.
The connection dialog refreshes the active catalog each time it opens.

Manual review: check a platform administrator can add, edit and disable;
check a household administrator cannot open the management screen and
receives 403 when calling its API; verify inactive models disappear
from connection choices while connected devices remain usable. Check
keyboard focus, dialog labels, light/dark contrast and AXE before release.
