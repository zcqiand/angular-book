import { inject, InjectionToken } from '@angular/core';

// 应用配置的形态：令牌携带类型参数，读取端由此获得完整类型推导
export interface AppConfig {
  apiBaseUrl: string;
  pageSize: number;
}

// 注入令牌：类型本身不能作查找键，令牌以类型安全对象补上查找入口
export const APP_CONFIG = new InjectionToken<AppConfig>('app.config');

export class ReportViewer {
  // optional: true 让缺失的依赖返回 null 而不是中断启动（截至 Angular v22.x）
  private readonly config = inject(APP_CONFIG, { optional: true });

  pageSize(): number {
    // 无人提供配置时取缺省页大小 10：有默认行为、可被覆盖的配置走这条读取路径
    return this.config?.pageSize ?? 10;
  }
}