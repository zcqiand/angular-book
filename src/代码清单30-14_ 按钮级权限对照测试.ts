describe("CanPermissionDirective", () => {
  function renderWith(permissions: string[]) {
    const stub = { permissions: signal(permissions) } as unknown as AuthStoreService;
    return TestBed.overrideProvider(AuthStoreService, { useValue: stub }).createComponent(Host);
  }

  it("admin 角色可见删除按钮", () => {
    const fixture = renderWith(["contract:delete"]);
    fixture.detectChanges();
    expect(fixture.debugElement.queryAll(By.css("button")).length).toBe(1);
  });

  it("audit 角色不可见删除按钮", () => {
    const fixture = renderWith(["contract:read"]);
    fixture.detectChanges();
    expect(fixture.debugElement.queryAll(By.css("button")).length).toBe(0);
  });
});