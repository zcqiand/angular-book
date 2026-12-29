import { Component, inject } from "@angular/core";
import { TenantSwitchMinService } from "./tenant-switch-min";

@Component({
  selector: "app-root",
  // 装配页：给 ng build 一个真实消费方——复刻服务挂到页面上（静态数据档，无后端）。
  template: `
    <h1>复刻层租户切换最小实现（清单 34-10）</h1>
    <p>当前租户：{{ svc.currentTenantId() || "（未选）" }}</p>
    <p>租户角色：{{ svc.rolesOfTenant.data()?.join("、") || "（无）" }}</p>
    <ul>
      @for (m of svc.memberships.data() ?? []; track m.tenantId) {
        <li>{{ m.tenantId }}：{{ m.tenantName }}</li>
      }
    </ul>
  `,
})
export class App {
  readonly svc = inject(TenantSwitchMinService);
}
