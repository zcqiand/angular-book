export const RULES_DOMAIN_PREFIXES: readonly string[] = [
  "/api/calculation-methods",
  "/api/technical-requirements",
  "/api/param-interfaces",
  "/api/report-name-interfaces",
  "/api/report-names",
  "/api/catalog/",
  "/api/calc/",
  "/api/inspection/standards",
  "/api/inspection/parameters",
  "/api/inspection/links/standard-parameter",
  // REQ-2026-044 批②：M06 全域收敛 rules（字典专项/项目两组 + links 三组）
  "/api/inspection/specialties",
  "/api/inspection/objects",
  "/api/inspection/links/object-parameter",
  "/api/inspection/links/object-standard",
  "/api/inspection/links/specialty-object",
];

/** path 命中 rules 域返回 true（调用方把 baseURL 换成 getRulesApiUrl()）。 */
export function isRulesDomain(path: string): boolean {
  return RULES_DOMAIN_PREFIXES.some((p) => path.startsWith(p));
}

/**
 * interceptor 层分流：命中 rules 域返回 rules base，其余返回 null（保持现行
 * getApiBaseUrl 链路不变——调用方只在非 null 时覆写前缀）。
 */
export function resolveRulesBase(path: string): string | null {
  return isRulesDomain(path) ? getRulesApiUrl() : null;
}