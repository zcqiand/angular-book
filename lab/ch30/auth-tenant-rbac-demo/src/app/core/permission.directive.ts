// 清单 30-13 复刻原件（本书补齐项：案例仓 tag 无按钮级权限指令实码）。
// 以下 import 行为工程装配行，清单从 @Directive 起摘录。
import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from "@angular/core";

import { AuthStoreService } from "./auth-store.service";

@Directive({ selector: "[canPermission]" })
export class CanPermissionDirective {
  private readonly store = inject(AuthStoreService);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly template = inject(TemplateRef<unknown>);
  readonly canPermission = input.required<string>();

  // 权限变化或权限点变化时重算：有权限创建视图，无权限清空视图容器
  constructor() {
    effect(() => {
      this.viewContainer.clear();
      if (this.store.permissions().includes(this.canPermission())) {
        this.viewContainer.createEmbeddedView(this.template);
      }
    });
  }
}
