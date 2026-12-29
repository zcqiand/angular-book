import { ApplicationConfig, provideZonelessChangeDetection } from "@angular/core";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideRouter } from "@angular/router";
import { provideTanStackQuery, QueryClient } from "@tanstack/angular-query";

import { routes } from "./app.routes";
import { mockBackendInterceptor } from "./core/mock-backend";
import { authInterceptor, unauthorizedInterceptor } from "./core/interceptors";

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    // 顺序：Bearer → 401 处理 → 模拟后端（mock 顶替链末端的真实后端位；tag 的
    // apiBaseUrlInterceptor 在同源教学工程里无对应需求，见 README）。响应按反序
    // 折返，mock 的 401 错误先过 unauthorizedInterceptor 再回 authInterceptor。
    provideHttpClient(
      withInterceptors([authInterceptor, unauthorizedInterceptor, mockBackendInterceptor]),
    ),
    // 本工程锁 @tanstack/angular-query-experimental@5.107.2：该版 provideTanStackQuery
    // 收 QueryClient 实例（工厂形态为案例仓 tag rc.5 版 API，见 README 版本口径）
    provideTanStackQuery(new QueryClient()),
  ],
};
