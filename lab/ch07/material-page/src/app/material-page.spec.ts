import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { App } from './app';
import { CdkExample } from './cdk-example/cdk-example';

// 7.8 节三步验收的 spec 回执件（视觉面以主题 token + 浏览器侧为准，见 README）：
// 第 2 步的 DOM 行数不随 200 条全量增长在本文件以元素计数实测。
describe('7.8 页面组装（lab/ch07/material-page）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  async function setup() {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el };
  }

  it('导航栏 mat-toolbar 渲染标题并挂 primary 色类', async () => {
    const { el } = await setup();
    const toolbar = el.querySelector('mat-toolbar')!;
    expect(toolbar.textContent).toContain('实验室仪器预约');
    expect(toolbar.classList.contains('mat-toolbar')).toBe(true);
    expect(toolbar.classList.contains('mat-primary')).toBe(true);
  });

  it('信息卡 mat-card 渲染标题与内容', async () => {
    const { el } = await setup();
    const card = el.querySelector('mat-card')!;
    expect(card.querySelector('mat-card-title')!.textContent).toContain('今日预约');
    expect(card.querySelector('mat-card-content')!.textContent).toContain('3 台设备待检，2 项任务进行中');
  });

  it('[dataSource] 直绑普通数组：表头 + 3 行数据按列渲染（实测清单 3）', async () => {
    const { el } = await setup();
    const headerCells = Array.from(el.querySelectorAll('th[mat-header-cell]'));
    expect(headerCells.map((c) => c.textContent!.trim())).toEqual(['设备名称', '类别', '状态']);
    const dataRows = el.querySelectorAll('tr[mat-row]');
    expect(dataRows.length).toBe(3);
    const firstRowCells = Array.from(dataRows[0].querySelectorAll('td[mat-cell]'));
    expect(firstRowCells.map((c) => c.textContent!.trim())).toEqual(['光谱仪 A', '光学', '在线']);
  });
});

// MANIFEST 实测清单第 4 项：虚拟滚动 DOM 行数封顶（jsdom 下以 clientHeight=240 模拟视口高度）
describe('CDK 虚拟滚动 DOM 行数（实测清单 4）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CdkExample] }).compileComponents();
  });

  async function setupViewport() {
    const fixture = TestBed.createComponent(CdkExample);
    const el = fixture.nativeElement as HTMLElement;
    const viewportEl = el.querySelector('cdk-virtual-scroll-viewport') as HTMLElement;
    // jsdom 无布局引擎：以实测口径把视口 clientHeight 定为 240（与 cdk-example.scss 高度一致）
    Object.defineProperty(viewportEl, 'clientHeight', { value: 240, configurable: true });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, el, viewportEl };
  }

  const rowEls = (el: HTMLElement) => Array.from(el.querySelectorAll('.row'));

  it('200 条数据下 DOM 行数封顶（240px 视口 + 默认缓冲区，远小于 200）', async () => {
    const { fixture, el, viewportEl } = await setupViewport();
    // jsdom 口径：首帧 range 已计算（[0,10)）但 DOM 渲染在首个事件周期后落地，
    // 派发一次 scroll 事件触发渲染管线（实测探针口径）
    viewportEl.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    fixture.detectChanges();
    const rows = rowEls(el);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(30);
    expect(rows.length).toBe(10); // 240px/48px=5 行可视 + 默认缓冲区
  });

  it('jsdom 下滚动不前进的实测口径：DOM 行数仍封顶（滚动替换由浏览器侧 CDP 回执承载）', async () => {
    const { fixture, el, viewportEl } = await setupViewport();
    viewportEl.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    fixture.detectChanges();
    Object.defineProperty(viewportEl, 'scrollHeight', { value: 9600, configurable: true });
    viewportEl.scrollTop = 9600;
    viewportEl.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    fixture.detectChanges();
    // jsdom 无 ResizeObserver/布局引擎：measureScrollOffset=9600 可读（探针实锤），
    // 但 contentSize 记账不走、渲染窗口不随 scrollTop 前进；行数仍封顶即本断言口径。
    // 「滚动到底替换到尾部行」的真浏览器实测见 _work/verify-render.mjs 回执。
    const ids = rowEls(el).map((r) => Number(r.textContent!.split('.')[0]));
    expect(ids.length).toBeLessThan(30);
    expect(ids.length).toBe(10);
  });
});
