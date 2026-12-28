import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from '../services/auth.service';

export function roleGuard(role: Role): CanActivateFn {
  return (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.hasRole(role)
      ? true
      : router.createUrlTree(['/user'], { queryParams: { denied: '1' } });
  };
}
