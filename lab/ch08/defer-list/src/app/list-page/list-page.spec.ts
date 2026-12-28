import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ListPage } from './list-page';

// jsdom 没有 IntersectionObserver：装一个可手动触发的桩，
// on viewport 触发条件的行为实测即由此桩驱动（占位 → 触发 → 渲染全流程）。
let latestCallback: IntersectionObserverCallback | null = null;
let observedTargets: Element[] = [];

class IntersectionObserverStub {
  constructor(callback: IntersectionObserverCallback) {
    latestCallback = callback;
  }
  observe(target: Element): void {
    observedTargets.push(target);
  }
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

function fireViewport(target: Element): void {
  const entry = { isIntersecting: true, target } as unknown as IntersectionObserverEntry;
  latestCallback?.([entry], {} as IntersectionObserver);
}

// 每个用例先装桩：jsdom 缺 IntersectionObserver，桩让 on viewport 可手动触发
function installStub(): void {
  (globalThis as Record<string, unknown>)['IntersectionObserver'] = IntersectionObserverStub;
}

describe('ListPage（四步验收：占位 → 滚动触发 → 图表渲染）', () => {
  it('第 1 步：ready 态列表按序号渲染 18 行，状态徽标显示就绪', () => {
    installStub();
    const fixture = TestBed.createComponent(ListPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    // 列表行按「序号. 」前缀识别：@placeholder 的占位 <p> 图表区待加载 也在 DOM 里，需排除
    const rows = [...el.querySelectorAll('p')].filter((p) => /^\d+\. /.test(p.textContent ?? ''));
    expect(rows.length).toBe(18);
    expect(rows[0].textContent).toContain('1. 光谱仪 A（光学）');
    expect(rows[17].textContent).toContain('18. 荧光镜 R（显微）');
    expect(el.querySelector('.badge-ready')?.textContent).toContain('就绪');
  });

  it('第 2 步：滚动前图表区显示占位文案，图表组件未渲染', () => {
    installStub();
    const fixture = TestBed.createComponent(ListPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('图表区待加载');
    expect(el.querySelector('app-chart-panel')).toBeNull();
    expect(observedTargets.length).toBeGreaterThan(0);
  });

  it('第 3 步：滚动到图表位置后图表加载，渲染 3 根柱状条，占位消失', async () => {
    installStub();
    const fixture = TestBed.createComponent(ListPage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const placeholder = observedTargets[observedTargets.length - 1];

    fireViewport(placeholder);
    // @loading (minimum 200ms)：加载提示至少停留 200ms，等待其过后再断言
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 300));
    fixture.detectChanges();

    expect(el.querySelector('app-chart-panel')).not.toBeNull();
    expect(el.querySelectorAll('app-chart-panel .bar-row').length).toBe(3);
    expect(el.textContent).toContain('光学');
    expect(el.textContent).not.toContain('图表区待加载');
  });
});
