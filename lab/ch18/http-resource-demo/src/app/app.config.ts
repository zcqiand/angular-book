import { ApplicationConfig, ErrorHandler } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { mockBackendInterceptor } from './core/interceptors/mock-backend.interceptor';
import { GlobalErrorHandler } from './core/global-error-handler';

// 清单 18-1 装配 + 18.6 节 ErrorHandler 接入；第三条 mockBackendInterceptor
// 为工程免真实后端所加（工程不含真实后端，README 差异申报 D1 有说明）
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, mockBackendInterceptor])),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
  ],
};
