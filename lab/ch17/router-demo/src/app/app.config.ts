import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider（依赖清单不含 zone.js）。
// 清单 17-5 的 withComponentInputBinding() 在此装配，路由参数绑成组件 input() 信号。
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes, withComponentInputBinding())],
};
