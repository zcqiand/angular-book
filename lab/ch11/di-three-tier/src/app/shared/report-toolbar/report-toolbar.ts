import { Component, inject } from '@angular/core';
import { ConfigService } from '../../core/config.service';
import { LocalStateService } from './local-state.service';

@Component({
  selector: 'app-report-toolbar',
  // 组件级 provider：每个 <app-report-toolbar> 实例各得一份 LocalStateService，
  // 兄弟组件之间互不共享，这是与根级 providedIn 最关键的差别
  providers: [LocalStateService],
  template: `
    <span>{{ appName }}：计数 {{ state.count() }}</span>
    <button type="button" (click)="state.bump()">加 1</button>
  `,
})
export class ReportToolbar {
  // 根级服务：两枚工具条读到的 appName 来自同一份 ConfigService
  readonly appName = inject(ConfigService).appName;

  // 组件级私有服务：inject() 在字段初始化处取到本组件 providers 建立的实例
  readonly state = inject(LocalStateService);
}
