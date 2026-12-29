  readonly list = injectQuery(() => ({
    queryKey: [
      LIST_KEY,
      this.tenantId(),
      this.page(),
      this.pageSize(),
      this.statusFilter(),
    ],
    queryFn: async () => {
      const sf = this.statusFilter();
      const res = await firstValueFrom(
        this.membersApi.tenantMembersListTenantUsers(this.tenantId(), {
          page: this.page(),
          pageSize: this.pageSize(),
          ...(sf ? { status: sf } : {}),
        }),
      );
      return { rows: res.items, total: res.total };
    },
    enabled: this.tenantId() !== "",
  }));