import { HttpResponse, HttpInterceptorFn } from '@angular/common/http';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { takenUsernames } from './mock-users';

// 本地 mock：把 api/mock-users 的检查请求接住并返回假回执（拦截器机制的系统展开见第 18 章）
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('api/mock-users/check')) {
    return next(req);
  }
  const raw = new URL(req.url, 'http://localhost').searchParams.get('username') ?? '';
  const body = { taken: takenUsernames.includes(raw.toLowerCase()) };
  // of(body) 的元素类型不是 HttpEvent，须包成 HttpResponse 才满足 HttpInterceptorFn 返回类型
  return of(new HttpResponse({ body })).pipe(delay(600));
};
