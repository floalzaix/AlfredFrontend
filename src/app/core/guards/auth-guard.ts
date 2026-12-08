import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { catchError, defer, map, of } from "rxjs";
import { AuthService } from "../../features/auth/auth.service";

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return defer(() => authService.getUser()).pipe(
    map(() => true),
    catchError(() => of(router.parseUrl("/auth"))),
  );
};
