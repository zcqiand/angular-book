export const authGuard: CanActivateFn = async (_route, state) => {
  const store = inject(AuthStoreService);
  const router = inject(Router);
  const phase = await store.ensureHydrated();
  if (phase === "authenticated") return true;
  return router.createUrlTree(["/login"], { queryParams: { from: state.url } });
};

export const tenantGuard: CanActivateFn = async () => {
  const store = inject(AuthStoreService);
  const router = inject(Router);
  await store.ensureHydrated();
  if (store.hasTenant()) return true;
  return router.createUrlTree(["/select-tenant"]);
};