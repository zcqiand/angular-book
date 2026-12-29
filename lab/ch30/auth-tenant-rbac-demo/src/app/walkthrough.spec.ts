// 30.9 四步走查 + 401 分支的实测载体：真实路由 + 真实守卫 + 真实拦截器链，
// /api/** 由 mock 后端（教学用）短路应答。每条 it 对应 README 实测记录的一项。
import { provideZonelessChangeDetection } from "@angular/core";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { TestBed } from "@angular/core/testing";
import { provideRouter, Router } from "@angular/router";
import { provideTanStackQuery, QueryClient } from "@tanstack/angular-query";

import { AppComponent } from "./app.component";
import { routes } from "./app.routes";
import { AuthStoreService } from "./core/auth-store.service";
import { authInterceptor, unauthorizedInterceptor } from "./core/interceptors";
import { mockBackendInterceptor } from "./core/mock-backend";
import { AppShell } from "./shell/app-shell";

const SESSION_KEY = "auth-tenant-rbac.session";

function setup() {
  return TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter(routes),
      provideHttpClient(
        withInterceptors([authInterceptor, unauthorizedInterceptor, mockBackendInterceptor]),
      ),
      provideTanStackQuery(new QueryClient()),
    ],
  }).createComponent(AppComponent);
}

async function settle(fixture: ReturnType<typeof setup>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

function menuNames(fixture: ReturnType<typeof setup>): string[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll("aside nav button"),
  ).map((b) => b.textContent!.trim());
}

function deleteButtons(fixture: ReturnType<typeof setup>): number {
  return (fixture.nativeElement as HTMLElement).querySelectorAll("table button").length;
}

describe("30.9 四步走查（真实路由 + 守卫 + 拦截器链 + mock 后端）", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it("步骤 2 前半：未登录访问 /contracts 被 authGuard 导 /login?from=%2Fcontracts", async () => {
    const fixture = setup();
    const router = TestBed.inject(Router);
    await router.navigateByUrl("/contracts");
    await settle(fixture);
    expect(router.url).toBe("/login?from=%2Fcontracts");
  });

  it("步骤 1+2 后半：登录后按 from 回原地址，/contracts 放行且行级 data-fn 渲染", async () => {
    const fixture = setup();
    const router = TestBed.inject(Router);
    const store = TestBed.inject(AuthStoreService);
    await router.navigateByUrl("/contracts");
    await settle(fixture);
    // 登录页 submit() 的回跳语义：from 取自 authGuard 写入的查询参数。
    // jsdom 下地址栏 location.search 不随路由 pushState 同步更新（真实浏览器一致），
    // 测试按路由快照读取同一参数，见 README 走查口径注。
    const from = router.routerState.snapshot.root.queryParamMap.get("from") ?? "/";
    expect(from).toBe("/contracts");
    await store.login("admin", "admin123");
    await router.navigateByUrl(from);
    await settle(fixture);
    expect(router.url).toBe("/contracts");
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tr[data-fn="M02.F01.I01"]');
    expect(rows.length).toBe(2);
    // acme 租户权限含 contract:delete：第三层防线放行删除按钮
    expect(deleteButtons(fixture)).toBe(2);
  });

  it("步骤 3：切换租户后菜单重算（2 条→1 条）且按钮级权限收紧、404 租户就地提示", async () => {
    const fixture = setup();
    const router = TestBed.inject(Router);
    const store = TestBed.inject(AuthStoreService);
    await store.login("admin", "admin123");
    await router.navigateByUrl("/");
    await settle(fixture);
    expect(menuNames(fixture).sort()).toEqual(["合同管理", "审计日志"].sort());
    // 壳层切换（不清整页：store.switchTenant 清查询缓存 + menusVersion 自增重拉菜单）
    const shell = fixture.debugElement.query((el) => el.componentInstance instanceof AppShell)
      .componentInstance as AppShell;
    await shell.onSwitch("ghost-tenant");
    expect(shell.switchError()).toBe("该租户不存在或你不是其成员");
    await shell.onSwitch("beta-lab");
    await settle(fixture);
    expect(menuNames(fixture)).toEqual(["合同管理"]);
    expect(deleteButtons(fixture)).toBe(0);
  });

  it("步骤 4：登出后会话存储无残留，再访 /contracts 拦回登录页", async () => {
    const fixture = setup();
    const router = TestBed.inject(Router);
    const store = TestBed.inject(AuthStoreService);
    await store.login("admin", "admin123");
    await router.navigateByUrl("/");
    await settle(fixture);
    const shell = fixture.debugElement.query((el) => el.componentInstance instanceof AppShell)
      .componentInstance as AppShell;
    await shell.onLogout();
    expect(router.url).toBe("/login");
    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    await router.navigateByUrl("/contracts");
    await settle(fixture);
    expect(router.url).toBe("/login?from=%2Fcontracts");
  });

  it("401 分支：token 失效请求触发清会话并导回 /login（清单 30-7）", async () => {
    const fixture = setup();
    const router = TestBed.inject(Router);
    const store = TestBed.inject(AuthStoreService);
    await store.login("admin", "admin123");
    await router.navigateByUrl("/");
    await settle(fixture);
    expect(store.isAuthenticated()).toBe(true);
    // 模拟 token 失效：清内存态后向会话存储写入坏 token，再经 ensureHydrated 恢复
    store.clearSession();
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        user: { userId: "u-001", displayName: "质量管理员" },
        token: "garbage-token",
        tenantId: "acme",
        permissions: ["contract:read"],
      }),
    );
    expect(await store.ensureHydrated()).toBe("authenticated");
    await router.navigateByUrl("/contracts");
    await settle(fixture);
    // 401 已由 unauthorizedInterceptor 清会话并导回 /login
    expect(store.isAuthenticated()).toBe(false);
    expect(router.url).toBe("/login");
    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
