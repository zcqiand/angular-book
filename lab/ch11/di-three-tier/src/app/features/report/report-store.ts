import { Injectable, signal } from '@angular/core';

export interface ReportRow {
  readonly label: string;
  readonly score: number;
}

// 不写 providedIn：实例归属由挂载处（清单 11-10 的路由 providers）决定，
// 离开 report 路由后实例随路由注入器销毁，这正是功能级生命周期的含义
@Injectable()
export class ReportStore {
  readonly rows = signal<ReportRow[]>([]);

  addRow(label: string, score: number): void {
    this.rows.update((current) => [...current, { label, score }]);
  }
}
