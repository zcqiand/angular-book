import { ApplicationConfig } from '@angular/core';

// 截至 Angular v22.x：zoneless 为新项目默认，无须额外 provider；
// 依赖清单不含 zone.js，即 zoneless 运行时的盘上证据。
export const appConfig: ApplicationConfig = {
  providers: [],
};
