export const routes: Routes = [
  // Login: 独立布局（SSO orchestrator，不带 AppShell）
  { path: "login", component: LoginPageComponent },

  // 业务页全部包 AppShell（sidebar + header + content），守卫在壳层
  {
    path: "",
    canActivate: [authGuard],
    component: AppShell,
    children: [
      { path: "", component: DashboardPageComponent, pathMatch: "full" },
      // ……（其余业务页略）……
      { path: "contracts", component: ContractsPageComponent },
      // ……（其余业务页略）……
    ],
  },

  // 兜底 404 / bad-path：react 的 `*` 在顶层（不带 AppShell）——/undefined 等
  { path: "**", component: BadPathRedirectComponent },
];