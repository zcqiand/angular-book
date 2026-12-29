  private readonly queryClient = inject(QueryClient);
  // 菜单重算信号：切租户后自增，sidebar-nav 的 effect 据此重拉菜单
  readonly menusVersion = signal(0);

  /** 切换租户：POST /api/auth/switch-tenant 换发 token，成功后清缓存重算菜单 */
  async switchTenant(tenantId: string): Promise<void> {
    const resp = await firstValueFrom(
      this.http.post<SessionPayload>("/api/auth/switch-tenant", { tenantId }),
    );
    this.setSession(resp);
    this.queryClient.clear();
    this.menusVersion.update((v) => v + 1);
  }

  /** 登出：清会话存储与内存状态 */
  logout(): void {
    this.clearSession();
    this.queryClient.clear();
  }