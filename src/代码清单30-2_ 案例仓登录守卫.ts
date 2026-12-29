import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthStoreService } from "../state/auth-store.service";

export const authGuard: CanActivateFn = async (_route, state) => {
  const store = inject(AuthStoreService);
  const router = inject(Router);
  const s = await store.ensureHydrated();
  if (s.kind === "authenticated") return true;
  const from = state.url;
  if (s.kind === "anonymous" && from && from !== "/") {
    return router.createUrlTree(["/login"], {
      queryParams: { from },
    });
  }
  return router.createUrlTree(["/login"]);
};