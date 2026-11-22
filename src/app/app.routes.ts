import { Routes } from '@angular/router';
import { AuthPage } from './shared/pages/auth/auth';

export const routes: Routes = [
    {
        path: 'auth',
        component: AuthPage
    },
    {
        path: '**',
        redirectTo: 'auth'
    }
];
