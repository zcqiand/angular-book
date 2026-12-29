// 清单 30-8 复刻原件：双守卫。以下 import 行为工程装配行，清单从
// export const authGuard 起摘录。
import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

import { AuthStoreService } from "./auth-store.service";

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
