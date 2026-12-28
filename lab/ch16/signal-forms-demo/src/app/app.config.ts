import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { mockApiInterceptor } from './register-form/mock-api.interceptor';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider；
// 依赖清单不含 zone.js，即 zoneless 运行时的盘上证据（沿 lab/ch13/ch14 工程惯例）。
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // 用户名检查请求由 mock 拦截器接住，npm start 离网可跑（拦截器机制系统展开见第 18 章）
    provideHttpClient(withInterceptors([mockApiInterceptor])),
    // 路由占位：本章无跨页导航，路由系统第 17 章接手
    provideRouter(routes),
  ],
};
