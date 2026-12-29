import { Routes } from "@angular/router";

import { authGuard, tenantGuard } from "./core/guards";
import { ContractsPage } from "./features/contracts/contracts-page";
import { LoginPage } from "./login/login-page";
import { SelectTenantPage } from "./select-tenant/select-tenant-page";
import { AppShell } from "./shell/app-shell";

export const routes: Routes = [
  // 登录页：独立布局，不带壳层（对照案例仓 tag 形态）
  { path: "login", component: LoginPage },
  // 选租户页（本书补齐项）：tenantGuard 导回目标，案例仓由身份平台预选无此页
  { path: "select-tenant", component: SelectTenantPage },
  // 业务页全部包壳层，双守卫按顺序挂在壳层 canActivate（清单 30-8 装配）
  {
    path: "",
    canActivate: [authGuard, tenantGuard],
    component: AppShell,
    children: [
      { path: "", component: ContractsPage, pathMatch: "full" },
      { path: "contracts", component: ContractsPage },
    ],
  },
  { path: "**", redirectTo: "" },
];
