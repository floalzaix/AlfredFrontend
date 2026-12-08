import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../features/auth/auth.service';

// Global account role; HouseholdMember.Role is intentionally unrelated.
export const platformAdminGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .getUser()
    .pipe(
      map((user) => (user.role === 'Admin' ? true : router.createUrlTree(['/households']))),
      catchError(() => of(router.createUrlTree(['/auth']))),
    );
};
