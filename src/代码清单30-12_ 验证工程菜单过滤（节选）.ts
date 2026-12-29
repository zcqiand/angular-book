export class SidebarNav {
  private readonly store = inject(AuthStoreService);
  private readonly http = inject(HttpClient);

  private readonly allMenus = signal<MenuNode[]>([]);
  readonly visibleMenus = computed(() => {
    const needed = new Set(this.store.permissions());
    return this.allMenus().filter(
      (node) => !node.permission || needed.has(node.permission),
    );
  });

  // 切租户后 menusVersion 自增，effect 据此重拉菜单
  constructor() {
    effect(() => {
      this.store.menusVersion();
      void this.reloadMenus();
    });
  }

  private async reloadMenus(): Promise<void> {
    const menus = await firstValueFrom(
      this.http.get<MenuNode[]>("/api/auth/menus"),
    );
    this.allMenus.set(menus);
  }
}