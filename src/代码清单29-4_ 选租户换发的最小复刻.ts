// 教学复刻：选租户换发的最小流程（非案例仓文件）。
// 需求：已登录用户从一个租户换到另一个租户，会话不中断。
// 接口：POST /api/auth/switch-tenant，成功时后端换发新令牌。
export async function switchTenantMinimal(
  post: (url: string, body: { tenantId: string }) => Promise<{ ok: boolean; message?: string }>,
  tenantId: string,
  showError: (message: string) => void,
): Promise<void> {
  const resp = await post("/api/auth/switch-tenant", { tenantId });
  if (!resp.ok) {
    showError(resp.message ?? "切换失败");
    return;
  }
  // 换发拿到新令牌，但已取回的服务端缓存仍按旧租户组织，整页刷新对齐
  window.location.reload();
}