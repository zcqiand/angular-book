export const routes: Routes = [
  // Login: no sidebar
  { path: "login", component: LoginPageComponent },

  // All other pages wrapped by AppShell (sidebar + header + content)
  {
    path: "",
    canActivate: [authGuard],
    component: AppShell,
    children: [
      { path: "admin/users", component: AdminUsersPageComponent },
      { path: "tenants", component: TenantListPageComponent },
      { path: "tenants/:tenantId/members", component: UserListPageComponent },
      { path: "tenants/:tenantId/roles", component: RoleListPageComponent },
      {
        path: "tenants/:tenantId/roles/:roleId/menus",
        component: RoleMenuGrantPageComponent,
      },
      {
        path: "tenants/:tenantId/applications",
        component: TenantApplicationsListPageComponent,
      },
      { path: "admin/clients", component: AppListPageComponent },
      { path: "admin/clients/:clientId/menus", component: MenuTreePageComponent },
      { path: "", pathMatch: "full", redirectTo: "tenants" },
      { path: "**", redirectTo: "tenants" },
    ],
  },
];