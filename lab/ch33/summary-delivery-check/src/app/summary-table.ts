import { ChangeDetectionStrategy, Component, computed, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";

import { EmptyStateComponent } from "../ui/empty-state.component";

// 教学复刻：报告汇总表的类别与状态筛选（非案例仓文件）。
// 数据形状对齐冻结 tag v0.1.2-20261215 的 SummaryData，列由常量穿透渲染。
export interface SummaryColumn {
  key: string;
  label: string;
}

const COLUMNS: SummaryColumn[] = [
  { key: "commissionCode", label: "委托编号" },
  { key: "categoryCode", label: "报告类别" },
  { key: "projectName", label: "工程名称" },
  { key: "flowStatus", label: "流程状态" },
  { key: "result", label: "结论" },
  { key: "reportCode", label: "报告编号" },
];

const ROWS: Array<Record<string, string>> = [
  {
    commissionCode: "WS-2026-F0001",
    categoryCode: "RC",
    projectName: "城南安置房二标段",
    flowStatus: "review",
    result: "",
    reportCode: "",
  },
  {
    commissionCode: "WS-2026-F0002",
    categoryCode: "ST",
    projectName: "滨江产业园展厅",
    flowStatus: "completed",
    result: "qualified",
    reportCode: "RPT-2026-0117",
  },
];

@Component({
  selector: "app-summary-table",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyStateComponent, FormsModule],
  template: `
    <div class="filter-row">
      <label for="cat">报告类别</label>
      <select id="cat" [ngModel]="categoryCode()" (ngModelChange)="categoryCode.set($event)">
        <option value="ALL">全部</option>
        <option value="RC">建材检测（RC）</option>
        <option value="ST">主体结构（ST）</option>
        <option value="MT">钢结构（MT）</option>
        <option value="AD">建筑节能（AD）</option>
        <option value="ID">室内环境（ID）</option>
      </select>
      <label for="st">流程状态</label>
      <select id="st" [ngModel]="flowStatus()" (ngModelChange)="flowStatus.set($event)">
        <option value="ALL">全部</option>
        <option value="receiving">接样</option>
        <option value="task_assignment">任务分配</option>
        <option value="data_entry">数据录入</option>
        <option value="review">审核</option>
        <option value="approval">批准</option>
        <option value="issuance">发放</option>
        <option value="archived">归档</option>
        <option value="completed">已完成</option>
      </select>
    </div>
    <table>
      <thead>
        <tr>
          @for (c of columns; track c.key) {
            <th>{{ c.label }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @if (rows().length === 0) {
          <tr>
            <td colspan="6">
              <app-empty-state title="暂无报告" descriptionText="该类别下还没有接样单" />
            </td>
          </tr>
        }
        @for (row of rows(); track row.commissionCode) {
          <tr>
            @for (c of columns; track c.key) {
              <td>{{ row[c.key] || "-" }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class SummaryTableComponent {
  readonly categoryCode = signal("ALL");
  readonly flowStatus = signal("ALL");
  readonly columns = COLUMNS;
  readonly rows = computed(() =>
    ROWS.filter(
      (r) =>
        (this.categoryCode() === "ALL" || r["categoryCode"] === this.categoryCode()) &&
        (this.flowStatus() === "ALL" || r["flowStatus"] === this.flowStatus()),
    ),
  );
}
