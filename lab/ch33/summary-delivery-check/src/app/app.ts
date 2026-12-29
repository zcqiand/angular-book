import { ChangeDetectionStrategy, Component } from "@angular/core";

import { SummaryTableComponent } from "./summary-table";

// 装配页只负责把汇总表组件渲染出来：复刻组件收在 summary-table（清单 33-2），
// 纯函数收在 summary-metrics（清单 33-4 的被测对象），本页给 ng build 一个真实消费方。
@Component({
  selector: "app-root",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SummaryTableComponent],
  template: `
    <main class="container">
      <h1>报告汇总——类别与状态筛选（教学复刻）</h1>
      <app-summary-table />
    </main>
  `,
})
export class App {}
