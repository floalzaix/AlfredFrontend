import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth-guard";
import { AuthPage } from "./shared/pages/auth/auth";
import { HouseholdsPage } from "./shared/pages/households/households";

// Entry pages (auth, households) stay in the initial bundle; the
// other pages are lazy-loaded to keep it under the production budget.
export const routes: Routes = [
  { path: "auth", component: AuthPage },
  { path: "households", component: HouseholdsPage, canActivate: [authGuard] },
  {
    path: "households/:householdId",
    loadComponent: () =>
      import("./shared/pages/household-detail/household-detail").then(
        (page) => page.HouseholdDetailPage,
      ),
    canActivate: [authGuard],
  },
  {
    path: "households/:householdId/rooms/:roomId",
    loadComponent: () =>
      import("./shared/pages/room-detail/room-detail").then((page) => page.RoomDetailPage),
    canActivate: [authGuard],
  },
  {
    path: "profile",
    loadComponent: () => import("./shared/pages/profile/profile").then((page) => page.ProfilePage),
    canActivate: [authGuard],
  },
  {
    path: "homes",
    loadComponent: () =>
      import("./shared/pages/home-members/home-members").then((page) => page.HomeMembersPage),
    canActivate: [authGuard],
  },
  { path: "", pathMatch: "full", redirectTo: "households" },
  { path: "**", redirectTo: "auth" },
];
