// 清单 30-14 复刻原件。以下 import 与 Host 组件为测试装配件，
// 清单 30-14 从 describe("CanPermissionDirective" 起摘录。
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";

import { AuthStoreService } from "./auth-store.service";
import { CanPermissionDirective } from "./permission.directive";

@Component({
  selector: "app-host",
  imports: [CanPermissionDirective],
  template: `<ng-container *canPermission="'contract:delete'"><button type="button">删除</button></ng-container>`,
})
class Host {}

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
