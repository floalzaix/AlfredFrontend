import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../features/auth/auth.service';
import { inject } from '@angular/core';
import { catchError, defer, map, of } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  //
  //   Interfaces
  //
  
  const authService = inject(AuthService);

  //
  //   Validating authentication
  //
  
  const login = inject(Router).createUrlTree(["/auth"]);
  return defer(() => authService.getUser()).pipe(
    map(() => true),
    catchError(() => {
      return of(login);
    })
  );
};
