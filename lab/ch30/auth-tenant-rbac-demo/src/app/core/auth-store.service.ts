// 说明：本文件为正文清单 30-6 / 30-10 的复刻原件。以下 import 行为工程装配行，
// 清单 30-6 从 interface SessionPayload 起摘录。
import { computed, inject, Service, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { QueryClient } from "@tanstack/angular-query";

interface SessionPayload {
  user: { userId: string; displayName: string };
  token: string;
  tenantId: string | null;
  permissions: string[];
}

const SESSION_KEY = "auth-tenant-rbac.session";

@Service()
export class AuthStoreService {
  private readonly http = inject(HttpClient);

  // 状态真相：一份 signal 承载会话四要素
  private readonly session = signal<SessionPayload | null>(null);
  readonly user = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly currentTenantId = computed(() => this.session()?.tenantId ?? null);
  readonly permissions = computed(() => this.session()?.permissions ?? []);

  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly hasTenant = computed(() => this.currentTenantId() !== null);
  private readonly queryClient = inject(QueryClient);
  // 菜单重算信号：切租户后自增，sidebar-nav 的 effect 据此重拉菜单
  readonly menusVersion = signal(0);

  /** 刷新页面后从会话存储恢复；字段校验失败按匿名处理 */
  async ensureHydrated(): Promise<"authenticated" | "anonymous"> {
    if (this.session() !== null) return "authenticated";
    try {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return "anonymous";
      const parsed = JSON.parse(raw) as SessionPayload;
      if (!parsed.token || !parsed.user) return "anonymous";
      this.session.set(parsed);
      return "authenticated";
    } catch {
      return "anonymous";
    }
  }

  /** 登录：POST /api/auth/login，成功后会话写入 signal 与会话存储（本书补齐项，对照案例仓 SSO 入口） */
  async login(username: string, password: string): Promise<void> {
    const resp = await firstValueFrom(
      this.http.post<SessionPayload>("/api/auth/login", { username, password }),
    );
    this.setSession(resp);
  }

  /** 切换租户：POST /api/auth/switch-tenant 换发 token，成功后清缓存重算菜单 */
  async switchTenant(tenantId: string): Promise<void> {
    const resp = await firstValueFrom(
      this.http.post<SessionPayload>("/api/auth/switch-tenant", { tenantId }),
    );
    this.setSession(resp);
    this.queryClient.clear();
    this.menusVersion.update((v) => v + 1);
  }

  /** 登出：清会话存储与内存状态 */
  logout(): void {
    this.clearSession();
    this.queryClient.clear();
  }

  /** 会话唯一写入口：signal 与会话存储同写（清单 30-6 读法「写入口只有内部的 setSession」） */
  private setSession(payload: SessionPayload): void {
    this.session.set(payload);
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  }

  /** 清场路径：登出与 401 分支（清单 30-7）共用 */
  clearSession(): void {
    this.session.set(null);
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}
