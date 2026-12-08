import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth-guard";
import { AuthPage } from "./shared/pages/auth/auth";
import { HouseholdDetailPage } from "./shared/pages/household-detail/household-detail";
import { HouseholdsPage } from "./shared/pages/households/households";
import { ProfilePage } from "./shared/pages/profile/profile";
import { HomeMembersPage } from "./shared/pages/home-members/home-members";

export const routes: Routes = [
  { path: "auth", component: AuthPage },
  { path: "households", component: HouseholdsPage, canActivate: [authGuard] },
  {
    path: "households/:householdId",
    component: HouseholdDetailPage,
    canActivate: [authGuard],
  },
  { path: "profile", component: ProfilePage, canActivate: [authGuard] },
  { path: "homes", component: HomeMembersPage, canActivate: [authGuard] },
  { path: "", pathMatch: "full", redirectTo: "households" },
  { path: "**", redirectTo: "auth" },
];
