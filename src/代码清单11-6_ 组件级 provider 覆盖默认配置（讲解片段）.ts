import { Component, inject } from '@angular/core';
import { APP_CONFIG, AppConfig } from './app.config';

@Component({
  selector: 'app-config-panel',
  imports: [],
  templateUrl: './config-panel.html',
  // 组件级 provider：覆盖范围限于本组件及其子树，其他组件仍读默认配置
  providers: [
    {
      provide: APP_CONFIG,
      // useValue 直接给实例：satisfies 保证覆盖值符合 AppConfig 的字段约束
      useValue: { apiBaseUrl: 'https://staging.example.com', pageSize: 20 } satisfies AppConfig,
    },
  ],
})
export class ConfigPanel {
  // 组件内读取：拿到的是上方 useValue 的覆盖值，而不是全局默认配置
  private readonly config = inject(APP_CONFIG);
}