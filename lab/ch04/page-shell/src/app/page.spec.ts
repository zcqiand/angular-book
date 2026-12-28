import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { App } from './app';

// 表 4-1 页面验收 3 项 + 刷新按钮禁用态附验（spec 侧）；
// 真实浏览器侧的 zoneless 事件驱动视图更新以 _work/verify-render.mjs 的 CDP 回执为准。
describe('表 4-1 页面验收（lab/ch04/page-shell）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('核对项 1：顶栏显示「实验室仪器预约」', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1')?.textContent?.trim()).toBe(
      '实验室仪器预约',
    );
  });

  it('核对项 2：按顺序显示光谱仪 A、离心机 B、显微镜 C 共 3 张卡片', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const cards = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.card',
      ) as NodeListOf<HTMLElement>,
    ).map((c) => c.textContent?.trim());
    expect(cards).toEqual(['光谱仪 A', '离心机 B', '显微镜 C']);
  });

  it('核对项 3：状态条显示「3 台设备在线」', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const text = fixture.nativeElement.querySelector('app-status-bar p')?.textContent?.trim();
    expect(text).toBe('3 台设备在线');
  });

  it('附验：点击刷新按钮后进入禁用态（zoneless 下事件绑定驱动视图更新）', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    btn.click();
    fixture.detectChanges();
    expect(btn.disabled).toBe(true);
  });
});
