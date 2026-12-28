import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ReportStore } from './report-store';

@Component({
  selector: 'app-report-page',
  template: `<p>report 页：已录入 {{ store.rows().length }} 行</p>`,
})
export class ReportPage {
  // 清单 11-1 同形：inject() 字段初始化取用路由 providers 建立的 ReportStore 实例
  readonly store = inject(ReportStore);

  // lab 观测件：随路由销毁时置位，README 验收第 2 步以此读取销毁时机
  readonly destroyed = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroyed.set(true));
  }
}
