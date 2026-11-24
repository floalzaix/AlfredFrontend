import { Routes } from '@angular/router';
import { authGuard } from "./core/guards/auth-guard";

export const routes: Routes = [
    {
        path: "foyers",
        canActivate: [authGuard],
        loadComponent: () => import("./shared/pages/households/households").then(m => m.HouseholdsPage),
    },
    { path: "", pathMatch: "full", redirectTo: "foyers" },
    {
        path: 'auth',
        loadComponent: () => import("./shared/pages/auth/auth").then(m => m.AuthPage)
    },
    {
        path: '**',
        redirectTo: 'auth'
    }
];
