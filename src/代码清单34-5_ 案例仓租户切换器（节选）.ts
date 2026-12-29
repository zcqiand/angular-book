  private readonly membershipsQ = injectQuery(() => ({
    queryKey: ["meListMyTenants"],
    queryFn: () => firstValueFrom(this.meService.meListMyTenants({ clientId: "" })),
  }));

  async onSwitch(tenantId: string): Promise<void> {
    if (this.switching()) return;
    this.switching.set(true);
    try {
      const res = await firstValueFrom(
        this.meService.meSwitchTenant(tenantId, { clientId: "" }),
      );
      this.tenantStore.setTenant(tenantId, null, res.accessToken);
      await this.router.navigate(["/tenants", tenantId, "members"]);
    } catch (err) {
      const apiErr = toApiError(err);
      this.snackBar.open(
        apiErr.status === 404
          ? "该租户不存在或你不是其成员"
          : `切换失败：${apiErr.message}`,
        "关闭",
        { duration: 4000 },
      );
    } finally {
      this.switching.set(false);
    }
  }