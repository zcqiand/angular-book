import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { TenantStoreService } from "../state/tenant-store.service";

export const authGuard: CanActivateFn = () => {
  const store = inject(TenantStoreService);
  const router = inject(Router);
  return store.isAuthenticated() ? true : router.createUrlTree(["/login"]);
};