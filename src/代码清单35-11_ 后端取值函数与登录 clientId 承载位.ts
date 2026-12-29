export function getApiBaseUrl(): string {
  // 运行时切换优先；1.C-4 后 getSelectedBackend 恒归一注册表内 key（浏览器档），
  // find 命中；末行保留为 SSR/防御回落。
  const selected = getSelectedBackend();
  const hit = SELECTABLE_BACKENDS.find((b) => b.key === selected);
  if (hit) return resolveBaseUrl(hit);
  return "http://localhost:5101";
}

……（略）……

/**
 * 登录页自身应用的 clientId（B 方案：?client_id= 优先，缺省回落本值）。
 * 与 react .env.example `VITE_LOGIN_CLIENT_ID=saas-console` 同值同语义；
 * angular 无构建期 env 注入点（见文件头），故以常量承载——不是 demo 字面量
 * 兜底：这是本应用（saas-console 控制台）的固定自标识，ADR-0019 禁的是
 * 租户/用户等业务身份缺失时猜值。
 */
export const LOGIN_CLIENT_ID = "saas-console";