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