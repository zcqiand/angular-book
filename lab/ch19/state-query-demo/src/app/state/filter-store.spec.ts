import { TestBed } from '@angular/core/testing';
import { FilterStore } from './filter.store';

describe('FilterStore（清单 19-8 逐字）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({});
  });

  it('setKeyword 写入收敛：trim 后落信号', () => {
    const store = TestBed.inject(FilterStore);
    store.setKeyword('  合同甲  ');
    expect(store.keyword()).toBe('合同甲');
  });

  it('hasKeyword 派生：非空真、空白假', () => {
    const store = TestBed.inject(FilterStore);
    expect(store.hasKeyword()).toBe(false);
    store.setKeyword('   ');
    expect(store.hasKeyword()).toBe(false);
    store.setKeyword('甲');
    expect(store.hasKeyword()).toBe(true);
  });

  it('只读面（运行时）：keyword 信号上不存在 set 写入方法', () => {
    const store = TestBed.inject(FilterStore);
    const keyword = store.keyword as unknown as Record<string, unknown>;
    expect(keyword['set']).toBeUndefined();
  });
});
