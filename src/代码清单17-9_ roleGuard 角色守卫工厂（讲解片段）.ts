export function roleGuard(role: Role): CanActivateFn {
  return (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.hasRole(role)
      ? true
      : router.createUrlTree(['/user'], { queryParams: { denied: '1' } });
  };
}