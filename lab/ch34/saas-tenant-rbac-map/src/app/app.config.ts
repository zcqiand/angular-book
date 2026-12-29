import { ApplicationConfig, provideBrowserGlobalErrorListeners } from "@angular/core";
import { provideTanStackQuery, QueryClient } from "@tanstack/angular-query";

// 截至 Angular v22.x：zoneless 为新项目默认，无额外 zone provider（沿 lab/ch16、ch31 工程惯例）。
// 复刻工程不发真实请求：成员关系/角色查询均为静态数据档（tenant-switch-min.ts 内置），
// QueryClient 供 injectQuery 与复刻层失效机制使用。provideTanStackQuery 只收工厂形态
// （实测 @tanstack/angular-query 5.109.0 传实例报 TS2345，正文 34.3「只收工厂形态」口径实锤）。
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideTanStackQuery(() => new QueryClient())],
};
