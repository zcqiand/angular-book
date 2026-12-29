// EmptyState——空态（教学复刻：title + descriptionText 两输入，非案例仓文件）。
// input 形态对齐冻结 tag v0.1.2-20261215 的 src/app/ui/empty-state.component.ts
//（tag 侧另有 icon 输入挂 Material 图标，复刻层不引 Material，省略该输入）。
// 列表无数据、筛选无命中统一走这里；禁止裸"暂无数据"文本。
import { ChangeDetectionStrategy, Component, input } from "@angular/core";

@Component({
  selector: "app-empty-state",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <div class="es-wrap">
    <div>
      <p class="es-title">{{ title() }}</p>
      @if (descriptionText()) {
        <p class="es-desc">{{ descriptionText() }}</p>
      }
    </div>
  </div>`,
  styles: [
    `
      .es-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        text-align: center;
        border: 1px dashed #cbd5e1;
        border-radius: 8px;
        padding: 2rem 1.5rem;
      }
      .es-title {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 500;
      }
      .es-desc {
        margin: 0.25rem 0 0;
        color: var(--app-muted, #64748b);
        font-size: 0.875rem;
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly descriptionText = input<string>("");
}
