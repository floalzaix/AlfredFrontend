import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, ValidationError } from '../models/error';

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error) => {
      const body = error?.error ?? {};
      if (error.status === 400 && body.errors && typeof body.errors === 'object') {
        return throwError(() => new ValidationError(body.errors));
      }

      const title = typeof body.title === 'string' ? body.title : undefined;
      const detail = typeof body.detail === 'string'
        ? body.detail
        : typeof body.message === 'string'
          ? body.message
          : error.status === 0
            ? 'Impossible de joindre le serveur. Vérifiez que le backend est démarré et que son URL est correcte.'
            : `La requête a échoué (HTTP ${error.status}).`;

      if (error.status === 401 || error.status === 403 || error.status === 409 ||
          error.status === 400 || error.status === 0 || error.status >= 500) {
        return throwError(() => new ApiError(title ?? 'Erreur de connexion', detail));
      }

      console.error('Erreur HTTP non gérée :', error);
      return throwError(() => new ApiError(title ?? 'Erreur inattendue', detail));
    })
  );
