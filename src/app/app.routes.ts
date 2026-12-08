import { Routes } from "@angular/router";
import { authGuard } from "./core/guards/auth-guard";
import { AuthPage } from "./shared/pages/auth/auth";
import { HomeMembersPage } from "./shared/pages/home-members/home-members";

export const routes: Routes = [
  {
    path: "auth",
    component: AuthPage,
  },
  {
    path: "homes",
    component: HomeMembersPage,
    canActivate: [authGuard],
  },
  {
    path: "**",
    redirectTo: "auth",
  },
];
