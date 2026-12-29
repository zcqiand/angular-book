// 清单 30-7 复刻原件：两条拦截器。以下 import 行为工程装配行，清单从
// export const authInterceptor 起摘录。
import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";

import { AuthStoreService } from "./auth-store.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStoreService).token();
  return next(
    token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req,
  );
};

export const unauthorizedInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AuthStoreService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        store.clearSession();
        void router.navigate(["/login"]);
      }
      return throwError(() => err);
    }),
  );
};
