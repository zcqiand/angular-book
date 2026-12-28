import { Injectable, InjectionToken, inject } from '@angular/core';

// 应用配置形状：令牌与 11.5 节讲解中的同名，配置形状以本文件为准
export interface AppConfig {
  readonly appName: string;
  readonly pageSize: number;
}

// 令牌单独导出：上层若要覆盖配置，provider 只需指向本令牌，不必改动服务类
export const APP_CONFIG = new InjectionToken<AppConfig>('app.config');

const DEFAULT_CONFIG: AppConfig = {
  appName: 'di-three-tier',
  pageSize: 10,
};

@Injectable({ providedIn: 'root' })
export class ConfigService {
  // optional: true 使令牌缺失时不抛错而交回 null；
  // 工程内没有覆盖该令牌的 provider，根级实例因此始终使用内置默认值
  private readonly config = inject(APP_CONFIG, { optional: true }) ?? DEFAULT_CONFIG;

  get appName(): string {
    return this.config.appName;
  }

  get pageSize(): number {
    return this.config.pageSize;
  }
}
