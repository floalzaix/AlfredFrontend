import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../../features/auth/auth.service";
import { inject } from "@angular/core";
import { catchError, map, of } from "rxjs";

export const authGuard: CanActivateFn = () => {
  //
  // Interfaces
  //

  const authService = inject(AuthService);
  const router = inject(Router);

  //
  // Validating authentication
  //

  return authService.getUser().pipe(
    map(() => true),
    catchError(() => {
      localStorage.removeItem("access_token");
      return of(router.createUrlTree(["/auth"]));
    }),
  );
};
