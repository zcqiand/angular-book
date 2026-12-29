// 壳层（对照案例仓 AppShell 形态）：动态菜单 + 用户区 + 租户切换 + 登出。
// 租户切换为「不清整页」对照实现（本书补齐项，30.6 节口径）：切换成功后
// 清查询缓存并重算菜单，界面不闪烁；案例仓 tag 默认整页刷新。
import { Component, inject, signal } from "@angular/core";
import { Router, RouterOutlet } from "@angular/router";

import { AuthStoreService } from "../core/auth-store.service";
import { SidebarNav } from "./sidebar-nav";

const TENANT_OPTIONS = [
  { tenantId: "acme", name: "acme 制药" },
  { tenantId: "beta-lab", name: "beta 检测实验室" },
  { tenantId: "ghost-tenant", name: "ghost 租户（模拟 404）" },
];

@Component({
  selector: "app-app-shell",
  imports: [RouterOutlet, SidebarNav],
  template: `
    <main>
      <header>
        <span data-testid="appshell-user-name">{{ store.user()?.displayName }}</span>
        @if (store.isAuthenticated()) {
          <select #sel data-testid="tenant-switcher" (change)="onSwitch(sel.value)">
            @for (t of options; track t.tenantId) {
              <option [value]="t.tenantId" [selected]="t.tenantId === store.currentTenantId()">
                {{ t.name }}
              </option>
            }
          </select>
          <button type="button" data-testid="logout-button" (click)="onLogout()">登出</button>
        }
        @if (switchError()) { <p class="error">{{ switchError() }}</p> }
      </header>
      <app-sidebar-nav />
      <section><router-outlet /></section>
    </main>
  `,
})
export class AppShell {
  readonly store = inject(AuthStoreService);
  private readonly router = inject(Router);
  readonly options = TENANT_OPTIONS;
  readonly switchError = signal("");

  async onSwitch(tenantId: string): Promise<void> {
    if (tenantId === this.store.currentTenantId()) return;
    this.switchError.set("");
    try {
      await this.store.switchTenant(tenantId);
    } catch {
      // mock 后端对未知租户返回 404（对照案例仓「该租户不存在或你不是其成员」口径）
      this.switchError.set("该租户不存在或你不是其成员");
    }
  }

  async onLogout(): Promise<void> {
    this.store.logout();
    await this.router.navigate(["/login"]);
  }
}
