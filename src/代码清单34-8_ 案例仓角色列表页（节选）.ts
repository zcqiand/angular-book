const LIST_KEY = "tenantRolesListSysRoles";

const FIELDS: FieldDef[] = [
  { name: "roleCode", label: "代码", required: true, placeholder: "admin" },
  { name: "roleName", label: "名称", required: true, placeholder: "管理员" },
];

const EDIT_FIELDS: FieldDef[] = FIELDS.filter((f) => f.name !== "roleCode");

  readonly list = injectQuery(() => ({
    queryKey: [LIST_KEY, this.tenantId()],
    queryFn: async () => {
      const res = await firstValueFrom(
        this.rolesApi.tenantRolesListSysRoles(this.tenantId(), { clientId: "" }),
      );
      return res.items;
    },
    enabled: this.tenantId() !== "",
  }));

  private async invalidate(): Promise<void> {
    await this.qc.invalidateQueries({ queryKey: [LIST_KEY, this.tenantId()] });
  }