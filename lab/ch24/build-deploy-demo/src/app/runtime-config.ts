import { Injectable, signal } from '@angular/core';

export interface RuntimeConfigData {
  apiBaseUrl: string;
  featureFlags: Record<string, boolean>;
}

@Injectable({ providedIn: 'root' })
export class RuntimeConfig {
  readonly apiBaseUrl = signal('');
  readonly featureFlags = signal<Record<string, boolean>>({});

  // 启动时一次性写入：配置装满之后运行期间只读
  load(data: RuntimeConfigData): void {
    this.apiBaseUrl.set(data.apiBaseUrl);
    this.featureFlags.set(data.featureFlags);
  }
}
