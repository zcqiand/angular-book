import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';

// 工程为 zoneless 口径：无 Zone 运行；测试 spec 不继承本配置，
// HTTP 相关依赖在各 spec 的 providers 数组现场装配（第 23 章口径）
export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection()],
};
