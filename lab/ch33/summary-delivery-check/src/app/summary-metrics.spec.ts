import { describe, expect, it } from "vitest";

import { pct, funnelTotal, funnelWidth } from "./summary-metrics";

describe("汇总指标纯函数", () => {
  it("pct 把小数合格率折成百分数文本", () => {
    expect(pct(0.975)).toBe("97.5%");
  });

  it("funnelTotal 对六段计数求和", () => {
    const counts = {
      pending_collect: 2,
      received: 3,
      testing: 1,
      reporting: 0,
      reviewing: 4,
      issued: 5,
    };
    expect(funnelTotal(counts)).toBe(15);
  });

  it("funnelWidth 首段按占比满宽，段宽从 100% 到 50% 线性递减", () => {
    expect(funnelWidth(0, 4, 2)).toBe(50);
    expect(funnelWidth(5, 4, 2)).toBe(25);
  });
});
