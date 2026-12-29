const GRANT_KEY = "tenantRoleMenusListSysRoleMenus";

  /** 当前勾选集合（本地态；保存时整集 PUT）。 */
  readonly granted = signal<Set<string>>(new Set());
  private readonly dirty = signal(false);

  constructor() {
    effect(() => {
      const d = this.grantQ.data();
      if (d && !this.dirty()) this.granted.set(new Set(d.menuIds));
    });
  }

  toggle(id: string): void {
    const next = new Set(this.granted());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.granted.set(next);
    this.dirty.set(true);
  }

  clearAll(): void {
    this.granted.set(new Set());
    this.dirty.set(true);
  }

  async save(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      await firstValueFrom(
        this.roleMenusApi.tenantRoleMenusSetSysRoleMenus(
          this.tenantId(),
          this.roleId(),
          { menuIds: [...this.granted()] } as SetSysRoleMenusRequest,
          { clientId: "" },
        ),
      );
      await this.qc.invalidateQueries({
        queryKey: [GRANT_KEY, this.tenantId(), this.roleId()],
      });
      this.toast.success("菜单授权已保存");
    } catch (err) {
      this.toast.error(`保存失败：${toApiError(err).message}`);
    } finally {
      this.saving.set(false);
    }
  }