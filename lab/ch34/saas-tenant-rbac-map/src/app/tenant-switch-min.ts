import { Injectable, inject, signal } from "@angular/core";
import { QueryClient, injectQuery } from "@tanstack/angular-query";
import { firstValueFrom } from "rxjs";

interface TenantMember {
  tenantId: string;
  tenantName: string;
}

/** 最小复刻：租户上下文 = 当前租户 ID 信号 + 租户级查询键。 */
@Injectable({ providedIn: "root" })
export class TenantSwitchMinService {
  private readonly qc = inject(QueryClient);
  readonly currentTenantId = signal("");

  /** 成员关系（静态数据档，替代真后端）。 */
  readonly memberships = injectQuery(() => ({
    queryKey: ["minMemberships"],
    queryFn: async (): Promise<TenantMember[]> => [
      { tenantId: "t-001", tenantName: "演示租户一" },
      { tenantId: "t-002", tenantName: "演示租户二" },
    ],
  }));

  /** 租户级角色查询：键含当前租户，切换后键变化即重查。 */
  readonly rolesOfTenant = injectQuery(() => ({
    queryKey: ["minRoles", this.currentTenantId()],
    queryFn: async (): Promise<string[]> => {
      const id = this.currentTenantId();
      return id === "" ? [] : [`role-${id}-admin`, `role-${id}-viewer`];
    },
    enabled: this.currentTenantId() !== "",
  }));

  /** 授权态：勾选集合 + 保存（保存后按精确键失效重取）。 */
  readonly granted = signal<Set<string>>(new Set());

  async saveGrant(): Promise<void> {
    await this.qc.invalidateQueries({
      queryKey: ["minRoles", this.currentTenantId()],
    });
  }

  /** 切换租户：按前缀失效旧租户查询，再落当前租户。 */
  switchTo(tenantId: string): void {
    if (tenantId === this.currentTenantId()) return;
    this.qc.invalidateQueries({ queryKey: ["minRoles"] });
    this.currentTenantId.set(tenantId);
  }
}
