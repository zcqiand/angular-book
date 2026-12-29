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
}