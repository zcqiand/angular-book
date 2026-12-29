import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider；
// 依赖清单不含 zone.js，即 zoneless 运行时的盘上证据（沿 lab/ch16 工程惯例）。
// 对照工程不发真实请求：Signal Forms 校验全在本地，无须 HttpClient。
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
