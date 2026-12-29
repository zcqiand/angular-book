// 清单 30-12 复刻原件：菜单过滤 + menusVersion effect 重拉。
// 以下 decorator、import、onLeaf 为工程装配段，清单从 export class SidebarNav 起摘录。
import { Component, computed, effect, inject, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { firstValueFrom } from "rxjs";

import { AuthStoreService } from "../core/auth-store.service";

interface MenuNode {
  id: string;
  code: string;
  name: string;
  path: string | null;
  permission: string | null;
}

@Component({
  selector: "app-sidebar-nav",
  template: `
    <aside data-testid="sidebar-nav" aria-label="主导航">
      <nav aria-label="菜单树">
        @for (node of visibleMenus(); track node.id) {
          <button
            type="button"
            [disabled]="!node.path && node.path !== ''"
            (click)="onLeaf(node)"
          >
            {{ node.name }}
          </button>
        }
      </nav>
    </aside>
  `,
})
export class SidebarNav {
  private readonly store = inject(AuthStoreService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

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

  onLeaf(node: MenuNode): void {
    if (node.path) void this.router.navigateByUrl(node.path);
  }
}
