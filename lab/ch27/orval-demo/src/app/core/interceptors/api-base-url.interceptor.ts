import { HttpInterceptorFn } from '@angular/common/http';

export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const url =
    req.url.startsWith('http') || req.url.startsWith('/api')
      ? req.url
      : `/api${req.url}`;
  return next(req.clone({ url }));
};
