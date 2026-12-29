@Directive({ selector: "[canPermission]" })
export class CanPermissionDirective {
  private readonly store = inject(AuthStoreService);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly template = inject(TemplateRef<unknown>);
  readonly canPermission = input.required<string>();

  // 权限变化或权限点变化时重算：有权限创建视图，无权限清空视图容器
  constructor() {
    effect(() => {
      this.viewContainer.clear();
      if (this.store.permissions().includes(this.canPermission())) {
        this.viewContainer.createEmbeddedView(this.template);
      }
    });
  }
}