// 模拟后端（教学用，本书补齐项）：拦截 /api/** 短路返回，模拟案例仓后端契约
// （POST /api/auth/login、GET /api/auth/menus、POST /api/auth/switch-tenant、
// GET /api/contracts）。非身份源本身——SSO 跳转目标由真实后端提供（30.3 交底口径）。
// 口径：两租户返回同一菜单目录，租户差异走 permissions（清单 30-12 客户端过滤消费）。
// token 形态 mock-token.<tenantId>.<随机段>，无效 token 访问 /api/contracts 返回 401，
// 用于实测 unauthorizedInterceptor 清会话分支。
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from "@angular/common/http";
import { of, throwError } from "rxjs";

interface TenantConfig {
  tenantId: string;
  name: string;
  permissions: string[];
}

const TENANTS: TenantConfig[] = [
  {
    tenantId: "acme",
    name: "acme 制药",
    permissions: ["contract:read", "contract:delete", "audit:read"],
  },
  {
    tenantId: "beta-lab",
    name: "beta 检测实验室",
    permissions: ["contract:read"],
  },
];

interface MenuNode {
  id: string;
  code: string;
  name: string;
  path: string | null;
  permission: string | null;
}

const MENUS: MenuNode[] = [
  { id: "m-contracts", code: "contracts", name: "合同管理", path: "/contracts", permission: "contract:read" },
  { id: "m-audit", code: "audit", name: "审计日志", path: null, permission: "audit:read" },
];

const CONTRACTS = [
  { id: "c-001", contractCode: "HT-2026-001", projectName: "无菌车间验证项目", clientUnit: "acme 制药" },
  { id: "c-002", contractCode: "HT-2026-002", projectName: "洁净区环境监测", clientUnit: "acme 制药" },
];

function tenantFromAuthHeader(req: { headers: { get(name: string): string | null } }): TenantConfig | null {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const tenantId = token.startsWith("mock-token.") ? token.split(".")[1] : "";
  return TENANTS.find((t) => t.tenantId === tenantId) ?? null;
}

function sessionFor(tenant: TenantConfig, userId: string, displayName: string) {
  return {
    user: { userId, displayName },
    token: `mock-token.${tenant.tenantId}.${Math.random().toString(36).slice(2, 10)}`,
    tenantId: tenant.tenantId,
    permissions: [...tenant.permissions],
  };
}

function unauthorized(url: string) {
  return throwError(
    () =>
      new HttpErrorResponse({
        status: 401,
        url,
        error: { message: "未认证或 token 失效" },
      }),
  );
}

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith("/api/")) return next(req);

  // 登录：任意非空凭据放行（教学 mock，无身份源）；用户名 ghost 模拟凭据错误 → 401
  if (req.method === "POST" && req.url === "/api/auth/login") {
    const body = req.body as { username?: string; password?: string };
    if (!body?.username || body.username === "ghost" || !body?.password) {
      return unauthorized(req.url);
    }
    // 身份平台预选语义：登录应答直接带初始租户（acme），对照案例仓口径
    const tenant = TENANTS[0];
    return of(new HttpResponse({ status: 200, body: sessionFor(tenant, "u-001", "质量管理员") }));
  }

  // 菜单目录：按 Authorization 头解析租户，两租户同目录，差异在 permissions
  if (req.method === "GET" && req.url === "/api/auth/menus") {
    const tenant = tenantFromAuthHeader(req);
    if (!tenant) return unauthorized(req.url);
    return of(new HttpResponse({ status: 200, body: MENUS.map((m) => ({ ...m })) }));
  }

  // 切换租户：换发带新租户上下文的 token；未知租户 404（触发「该租户不存在或你不是其成员」）
  if (req.method === "POST" && req.url === "/api/auth/switch-tenant") {
    const tenant = tenantFromAuthHeader(req);
    if (!tenant) return unauthorized(req.url);
    const body = req.body as { tenantId?: string };
    const target = TENANTS.find((t) => t.tenantId === body?.tenantId);
    if (!target) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            url: req.url,
            error: { message: "Http failure response ... 404" },
          }),
      );
    }
    return of(
      new HttpResponse({
        status: 200,
        body: sessionFor(target, "u-001", "质量管理员"),
      }),
    );
  }

  // 合同列表：要求有效 Bearer token，无效/缺失 → 401（实测 401 清会话分支）
  if (req.method === "GET" && req.url === "/api/contracts") {
    const tenant = tenantFromAuthHeader(req);
    if (!tenant) return unauthorized(req.url);
    return of(new HttpResponse({ status: 200, body: CONTRACTS.map((c) => ({ ...c })) }));
  }

  return throwError(
    () =>
      new HttpErrorResponse({
        status: 404,
        url: req.url,
        error: { message: "mock 后端未实现该端点" },
      }),
  );
};
