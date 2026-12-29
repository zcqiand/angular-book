import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

// 截至 Angular v22.x：zoneless 为新项目默认，无额外 provider；
// 依赖清单不含 zone.js，即 zoneless 运行时的盘上证据（沿 lab/ch16/ch31/ch32 工程惯例）。
// 对照工程不发真实请求：数据与筛选全在本地静态档，无需 HttpClient（33.2 两条链的
// 真后端语义归案例仓 CI 真链路探针，见 33.5 节与 README 替代口径说明）。
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
