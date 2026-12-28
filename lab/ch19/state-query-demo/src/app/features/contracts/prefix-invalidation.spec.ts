import { QueryClient } from '@tanstack/angular-query';

// 实测清单第 6 条：invalidateQueries 前缀匹配范围（f05/f09 主张）。
// 直接在 QueryClient 缓存层验证，不经过 HTTP。
describe('invalidateQueries 前缀匹配（f05/f09 主张）', () => {
  it("['contracts'] 前缀命中 ['contracts', 任意筛选词] 的全部查询", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(['contracts', ''], ['全部列表']);
    qc.setQueryData(['contracts', '甲'], ['筛选后']);
    qc.setQueryData(['users'], ['无关键']);

    qc.invalidateQueries({ queryKey: ['contracts'] });

    expect(qc.getQueryState(['contracts', ''])?.isInvalidated).toBe(true);
    expect(qc.getQueryState(['contracts', '甲'])?.isInvalidated).toBe(true);
    expect(qc.getQueryState(['users'])?.isInvalidated).toBe(false);
  });

  it("['contracts', '不存在的词'] 不命中任何实际查询键（练习 3 对照基线）", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(['contracts', ''], ['全部列表']);
    qc.setQueryData(['contracts', '甲'], ['筛选后']);

    qc.invalidateQueries({ queryKey: ['contracts', '不存在的词'] });

    expect(qc.getQueryState(['contracts', ''])?.isInvalidated).toBe(false);
    expect(qc.getQueryState(['contracts', '甲'])?.isInvalidated).toBe(false);
  });
});
