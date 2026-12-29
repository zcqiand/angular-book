  /** 已认证（accessToken 非空） */
  readonly isAuthenticated = computed(() =>
    Boolean(this._session().accessToken && this._session().user),
  );

  /** 用 /auth/login 响应填全字段（access + refresh + user + currentTenant） */
  login(payload: LoginPayload): void {
    this.persist({
      currentTenantId: payload.currentTenantId,
      tenantCode: payload.tenantCode ?? null,
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      user: {
        id: payload.userId,
        username: payload.username,
        email: payload.email,
      },
    });
  }

  /** 直接覆盖 tenant（不调后端），用于跨租户切换 */
  setTenant(id: string | null, code: string | null, token: string | null): void {
    // 仅切换租户上下文，保留 user + refreshToken + accessToken 除非显式给 token
    this.persist({
      ...this._session(),
      currentTenantId: id,
      tenantCode: code,
      accessToken: token ?? this._session().accessToken,
    });
  }