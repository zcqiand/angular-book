import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfigService } from './core/config.service';
import { ReportToolbar } from './shared/report-toolbar/report-toolbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ReportToolbar],
  template: `
    <h1>{{ title }}</h1>
    <app-report-toolbar />
    <app-report-toolbar />
    <router-outlet />
  `,
})
export class App {
  // 标题读根级 ConfigService：两枚工具条读到的也是这同一份实例
  readonly title = inject(ConfigService).appName;
}
