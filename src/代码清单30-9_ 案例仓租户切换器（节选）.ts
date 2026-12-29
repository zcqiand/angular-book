function defaultReload(): void {
  window.location.reload();
}

// ……（组件声明与模板：mat-menu 触发器，候选来自 AuthStoreService）……

  /** 切换成功回调（AppShell 用默认整页刷新；测试注桩覆盖此字段） */
  onSwitched: () => void = defaultReload;

  async onSwitch(tenantId: string): Promise<void> {
    if (this.pending()) return;
    const current = this.current();
    if (current && tenantId === current.tenantId) return;
    this.pending.set(true);
    this.error.set("");
    const resp = await this.store.switchTenant({ tenantId });
    this.pending.set(false);
    if (isErrorResponse(resp)) {
      this.error.set(
        resp.message.includes("404")
          ? "该租户不存在或你不是其成员"
          : `切换失败：${resp.message}`,
      );
      return;
    }
    this.onSwitched();
  }