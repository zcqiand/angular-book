// 教学复刻：汇总页三个纯函数与漏斗段常量（非案例仓文件）。
// 公式与冻结 tag v0.1.2-20261215 的 summary-list.ts 同款：
// pct——合格率小数折百分数文本；funnelTotal——六段计数和；
// funnelWidth——段序 100%→50% 线性递减 × 该段占比。
export interface FunnelCounts {
  pending_collect: number;
  received: number;
  testing: number;
  reporting: number;
  reviewing: number;
  issued: number;
}

/** REQ-2026-017 I04：与 tag SummaryPage 同款常量（key 顺序即漏斗段序）。 */
export const FUNNEL_LABELS: Array<{ key: keyof FunnelCounts; label: string }> = [
  { key: "pending_collect", label: "待取样" },
  { key: "received", label: "已收样" },
  { key: "testing", label: "试验中" },
  { key: "reporting", label: "报告编制" },
  { key: "reviewing", label: "待审核" },
  { key: "issued", label: "已签发" },
];

/** 合格率小数 → "97.5%" 形状。 */
export function pct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

/** 漏斗合计（六段计数和）。 */
export function funnelTotal(counts: FunnelCounts): number {
  return FUNNEL_LABELS.reduce((acc, s) => acc + (counts[s.key] ?? 0), 0);
}

/** 漏斗条宽：段序 100%→50% 线性递减 × 该段占比（react 同款公式）。 */
export function funnelWidth(index: number, total: number, count: number): number {
  const stageCount = FUNNEL_LABELS.length;
  const widthPct = 100 - (index * 50) / (stageCount - 1);
  return Number(((count / total) * widthPct).toFixed(2));
}
