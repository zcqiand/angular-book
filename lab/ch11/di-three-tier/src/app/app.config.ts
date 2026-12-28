import { ApplicationConfig } from '@angular/core';
import { provideRouter, withAutoCleanupInjectors } from '@angular/router';
import { reportRoutes } from './features/report/report.routes';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider；
// 功能级路由 providers 经 reportRoutes 的 report 路由挂载 ReportStore；
// withAutoCleanupInjectors()（opt-in，@publicApi 22.2）：离开路由时销毁路由注入器，
// ReportStore 随路由建立/销毁（lab/ch11 实测：默认不启用时重进路由复用同一实例）。
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(reportRoutes, withAutoCleanupInjectors())],
};
