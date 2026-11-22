import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { GlobalErrorHandler } from './core/global-error-handler';
import { tokenInterceptor } from './core/interceptors/token-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    provideRouter(routes),
    provideHttpClient(
      withInterceptors(
        [tokenInterceptor, errorInterceptor]
      ),
    ),
    providePrimeNG({
        theme: {
            preset: Aura,
        },
        // Versionné car version grauite et dépot
        // privé plus simple pour le projet pour le moment en vrai prod à mettre en secret.
        license: "eyJpZCI6ImFjZTUwMmYxLTM0NDktNDU0NS1iMDViLWU3ODA5ZDRiYWFiZSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTUxNjQ0OTMsImV4cCI6MTgyNjcwMDQ5M30.yvymJUu_JMNhQBDxCNPbQSUU24znWuyeMvy9pY4ei9mvMkNUwFv6NCCM67k_wt1Od9vzM9DtU27ETaGOVZZFAw"
    }),
    { provide: MessageService, useValue: new MessageService() }
  ],
};
