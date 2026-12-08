import { ApplicationConfig, ErrorHandler, provideBrowserGlobalErrorListeners } from "@angular/core";
import { provideRouter, withComponentInputBinding } from "@angular/router";
import { routes } from "./app.routes";
import { providePrimeNG } from "primeng/config";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { MessageService } from "primeng/api";
import { GlobalErrorHandler } from "./core/global-error-handler";
import { tokenInterceptor } from "./core/interceptors/token-interceptor";
import { errorInterceptor } from "./core/interceptors/error-interceptor";
import { AlfredPreset } from "./core/theme/alfred.preset";
import { APP_DARK_CLASS } from "./core/services/theme.service";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      withInterceptors(
        [tokenInterceptor, errorInterceptor]
      ),
    ),
    providePrimeNG({
      theme: {
        preset: AlfredPreset,
        options: {
          darkModeSelector: `.${APP_DARK_CLASS}`,
          cssLayer: {
            name: "primeng",
            order: "app-reset, primeng, app",
          },
        },
      },
      // Versionné car version gratuite et dépôt
      // privé plus simple pour le projet pour le moment ; en vrai prod à mettre en secret.
      license: "eyJpZCI6ImFjZTUwMmYxLTM0NDktNDU0NS1iMDViLWU3ODA5ZDRiYWFiZSIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3OTUxNjQ0OTMsImV4cCI6MTgyNjcwMDQ5M30.yvymJUu_JMNhQBDxCNPbQSUU24znWuyeMvy9pY4ei9mvMkNUwFv6NCCM67k_wt1Od9vzM9DtU27ETaGOVZZFAw",
    }),
    { provide: MessageService, useValue: new MessageService() },
  ],
};
