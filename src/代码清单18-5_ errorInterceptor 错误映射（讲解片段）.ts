import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export interface AppError {
  status: number;
  message: string;
  retryable: boolean;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const appError = mapError(err);
      return throwError(() => appError);
    }),
  );

function mapError(err: HttpErrorResponse): AppError {
  switch (err.status) {
    case 0: return { status: 0, message: '网络不可达，请检查连接后重试', retryable: true };
    case 401: return { status: 401, message: '登录已过期，请重新登录', retryable: false };
    case 403: return { status: 403, message: '无权访问该资源，请联系管理员', retryable: false };
    case 404: return { status: 404, message: '请求的资源不存在，请刷新后重试', retryable: true };
    case 500: return { status: 500, message: '服务暂不可用，请稍后重试', retryable: true };
    default: return { status: err.status, message: '请求失败，请稍后重试', retryable: true };
  }
}