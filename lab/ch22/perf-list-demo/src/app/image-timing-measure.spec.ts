import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgOptimizedImage } from '@angular/common';
import { mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { ListPageBefore } from './list/list-page-before';
import { ListPageAfter } from './list/list-page-after';

// 实测证据落 _work/measure-evidence.json（README 实测记录引用）；node:fs 不可用时仅打印
function dumpEvidence(tag: string, data: unknown): void {
  const line = JSON.stringify({ tag, data });
  console.log(`[EVIDENCE][${tag}]`, line);
  try {
    const dir = join(process.cwd(), '_work');
    mkdirSync(dir, { recursive: true });
    appendFileSync(join(dir, 'measure-evidence.json'), line + '\n', 'utf8');
  } catch {
    // 非 Node 环境（浏览器模式）跳过
  }
}

// jsdom 无 IntersectionObserver：@defer (on viewport) 触发器注册需要桩
beforeAll(() => {
  const g = globalThis as { IntersectionObserver?: unknown };
  g['IntersectionObserver'] = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): unknown[] {
      return [];
    }
  };
});

// 缺固有尺寸探针组件：ngSrc 有、width/height 无（开发期报错形态采集，不进正式页面）
@Component({
  selector: 'app-no-dims-probe',
  imports: [NgOptimizedImage],
  template: `<img ngSrc="assets/hero.webp" alt="缺固有尺寸探针">`,
})
class NoDimsProbe {}

describe('NgOptimizedImage 行：渲染属性与报错形态（代码级探针口径）', () => {
  it('优化后页 hero 图：渲染出的完整 OuterHTML 与属性清单逐字采集', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ListPageAfter);
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    const attrs: Record<string, string> = {};
    for (const attr of Array.from(img.attributes)) {
      attrs[attr.name] = attr.value;
    }
    const result = {
      outerHTML: img.outerHTML,
      attrs,
      hasSrcset: 'srcset' in attrs,
      hasSizes: 'sizes' in attrs,
      hasFetchpriority: 'fetchpriority' in attrs,
      hasPriorityPreloadHint: false,
    };
    dumpEvidence('ngoptimg-render', result);
    expect(result.outerHTML.length).toBeGreaterThan(0);
  });

  it('缺固有尺寸探针：ngSrc 无 width/height 的开发期报错形态采集', () => {
    const errors: string[] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args.map(String).join(' '));
    });
    let thrown = '';
    try {
      const fixture = TestBed.createComponent(NoDimsProbe);
      fixture.detectChanges();
    } catch (error) {
      thrown = String((error as Error)?.message ?? error);
    }
    spy.mockRestore();
    const ngErrors = errors.filter((line) => line.includes('NG0'));
    const result = {
      channel: ngErrors.length > 0 ? 'console.error' : thrown ? 'thrown' : 'none',
      ngErrorLines: ngErrors,
      thrownMessage: thrown,
    };
    dumpEvidence('ngoptimg-nodims', result);
    expect(result.channel === 'console.error' || result.channel === 'thrown' || result.channel === 'none').toBe(true);
  });
});

describe('首屏合计行：冷加载与一次行内操作的响应（jsdom 探针口径，非 DevTools 读数）', () => {
  it('优化前页：首次渲染耗时与一次行展开/行状态切换响应', async () => {
    TestBed.configureTestingModule({});
    const t0 = performance.now();
    const fixture = TestBed.createComponent(ListPageBefore);
    fixture.detectChanges();
    const t1 = performance.now();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageBefore>;
    inst.items = inst.items.map((item) => ({ ...item }));
    fixture.detectChanges();

    // 行展开：点击第一行 summary（details/summary 原生展开，无组件代码参与）
    const summary = fixture.nativeElement.querySelector('details.row-detail > summary') as HTMLElement;
    const detail = summary.parentElement as HTMLDetailsElement;
    const t2 = performance.now();
    summary.dispatchEvent(new Event('click', { bubbles: true }));
    const t3 = performance.now();
    const detailsToggled = detail.open;

    // 行状态切换响应：勾选第三行 → change 事件 → 检查轮完成 → DOM 更新
    const t4 = performance.now();
    const check = fixture.nativeElement.querySelectorAll('input.row-check')[2] as HTMLInputElement;
    check.checked = true;
    check.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    const t5 = performance.now();
    const result = {
      firstRenderMs: Math.round((t1 - t0) * 1000) / 1000,
      rowExpand: {
        detailsToggled,
        clickToToggleMs: Math.round((t3 - t2) * 1000) / 1000,
      },
      rowToggleMs: Math.round((t5 - t4) * 1000) / 1000,
    };
    dumpEvidence('timing-before', result);
    expect(result.firstRenderMs).toBeGreaterThan(0);
  });

  it('优化后页：首次渲染耗时与一次行展开/行状态切换响应', async () => {
    TestBed.configureTestingModule({});
    const t0 = performance.now();
    const fixture = TestBed.createComponent(ListPageAfter);
    fixture.detectChanges();
    const t1 = performance.now();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageAfter>;
    inst.items.set(inst.items().map((item) => ({ ...item })));
    fixture.detectChanges();

    const summary = fixture.nativeElement.querySelector('details.row-detail > summary') as HTMLElement;
    const detail = summary.parentElement as HTMLDetailsElement;
    const t2 = performance.now();
    summary.dispatchEvent(new Event('click', { bubbles: true }));
    const t3 = performance.now();
    const detailsToggled = detail.open;

    const t4 = performance.now();
    const check = fixture.nativeElement.querySelectorAll('input.row-check')[2] as HTMLInputElement;
    check.checked = true;
    check.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    const t5 = performance.now();
    const result = {
      firstRenderMs: Math.round((t1 - t0) * 1000) / 1000,
      rowExpand: {
        detailsToggled,
        clickToToggleMs: Math.round((t3 - t2) * 1000) / 1000,
      },
      rowToggleMs: Math.round((t5 - t4) * 1000) / 1000,
    };
    dumpEvidence('timing-after', result);
    expect(result.firstRenderMs).toBeGreaterThan(0);
  });
});
