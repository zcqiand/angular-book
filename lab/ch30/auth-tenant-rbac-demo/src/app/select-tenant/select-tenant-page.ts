// 选租户页（本书补齐项）：案例仓 tag 由身份平台预选租户、无独立选租户页，
// 验证工程为 tenantGuard 的导回目标补一份对照实现（30.5 节口径）。
import { Component, inject, signal } from "@angular/core";
import { Router } from "@angular/router";

import { AuthStoreService } from "../core/auth-store.service";

const TENANT_OPTIONS = [
  { tenantId: "acme", name: "acme 制药" },
  { tenantId: "beta-lab", name: "beta 检测实验室" },
];

@Component({
  selector: "app-select-tenant-page",
  template: `
    <h2>选择租户</h2>
    @for (t of options; track t.tenantId) {
      <button type="button" (click)="choose(t.tenantId)">{{ t.name }}</button>
    }
    @if (error()) { <p class="error">{{ error() }}</p> }
  `,
})
export class SelectTenantPage {
  private readonly store = inject(AuthStoreService);
  private readonly router = inject(Router);
  readonly options = TENANT_OPTIONS;
  readonly error = signal("");

  async choose(tenantId: string): Promise<void> {
    try {
      await this.store.switchTenant(tenantId);
      await this.router.navigateByUrl("/");
    } catch {
      this.error.set("该租户不存在或你不是其成员");
    }
  }
}
