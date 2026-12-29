import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

// 截至 Angular v22.x：zoneless 为新项目默认，无额外 provider；
// 依赖清单不含 zone.js，即 zoneless 运行时的盘上证据（沿 lab/ch16/ch31 工程惯例）。
// 对照工程不发真实请求：状态机守卫全在本地，无需 HttpClient。
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
