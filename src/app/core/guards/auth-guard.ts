import { CanActivateFn } from '@angular/router';
import { AuthService } from '../../features/auth/auth.service';
import { inject } from '@angular/core';
import { catchError, map, of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  //
  //   Interfaces
  //
  
  const authService = inject(AuthService);

  //
  //   Validating authentication
  //
  
  return authService.getUser().pipe(
    map(() => true),
    catchError(() => {
      return of(false);
    })
  );
};
