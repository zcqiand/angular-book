import { TestBed } from "@angular/core/testing";
import { QueryClient } from "@tanstack/angular-query";
import { TenantSwitchMinService } from "./tenant-switch-min";

describe("TenantSwitchMinService", () => {
  let service: TenantSwitchMinService;
  let qc: QueryClient;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [QueryClient] });
    qc = TestBed.inject(QueryClient);
    service = TestBed.inject(TenantSwitchMinService);
  });

  it("切换租户后租户级查询键随当前租户变化", async () => {
    service.switchTo("t-001");
    await vi.waitFor(() => {
      expect(qc.getQueryData(["minRoles", "t-001"])).toBeDefined();
    });
    service.switchTo("t-002");
    await vi.waitFor(() => {
      expect(qc.getQueryData(["minRoles", "t-002"])).toBeDefined();
    });
  });

  it("授权保存后按精确键失效重取", async () => {
    service.switchTo("t-001");
    await vi.waitFor(() => {
      expect(qc.getQueryData(["minRoles", "t-001"])).toBeDefined();
    });
    const before = qc.getQueryState(["minRoles", "t-001"])?.dataUpdatedAt ?? 0;
    service.granted.set(new Set(["role-t-001-admin"]));
    await service.saveGrant();
    await vi.waitFor(() => {
      const after = qc.getQueryState(["minRoles", "t-001"])?.dataUpdatedAt ?? 0;
      expect(after).toBeGreaterThan(before);
    });
  });
});
