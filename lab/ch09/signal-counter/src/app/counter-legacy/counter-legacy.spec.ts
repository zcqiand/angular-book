import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { CounterLegacy } from './counter-legacy';

// 验收第 1 步（正文 9.8 节）：改造前页面连点 5 次「加 1」，
// 确认 getDouble 与 getTotalScore 在每次点击后的变更检查中都被调用。
describe('CounterLegacy（改造前：派生靠模板方法现算）', () => {
  let getDoubleSpy: ReturnType<typeof vi.spyOn>;
  let getTotalScoreSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    getDoubleSpy = vi.spyOn(CounterLegacy.prototype, 'getDouble');
    getTotalScoreSpy = vi.spyOn(CounterLegacy.prototype, 'getTotalScore');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('第 1 步：连点 5 次「加 1」，getDouble 与 getTotalScore 每次点击均被调用', () => {
    const fixture = TestBed.createComponent(CounterLegacy);
    fixture.detectChanges(); // 初始渲染：两个方法各被调用 1 次
    const el: HTMLElement = fixture.nativeElement;
    const buttons = el.querySelectorAll('button');
    const incrementBtn = buttons[0] as HTMLButtonElement;

    getDoubleSpy.mockClear();
    getTotalScoreSpy.mockClear();

    // 连点 5 次，每次点击后执行一次变更检查
    for (let i = 1; i <= 5; i++) {
      incrementBtn.click();
      fixture.detectChanges();
      expect(getDoubleSpy).toHaveBeenCalledTimes(i);
      expect(getTotalScoreSpy).toHaveBeenCalledTimes(i);
    }

    // 点击过程中模板方法每轮现算：第 5 次点击后计数 5、倍数 10
    expect(el.textContent).toContain('计数：5，倍数：10');
  });

  it('「重置」把普通字段 count 归零，派生方法随之现算出 0', () => {
    const fixture = TestBed.createComponent(CounterLegacy);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const buttons = el.querySelectorAll('button');

    (buttons[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    (buttons[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('计数：2');

    (buttons[1] as HTMLButtonElement).click(); // 重置
    fixture.detectChanges();
    expect(el.textContent).toContain('计数：0，倍数：0');
  });

  it('初始 3 轮数据与合计 36 分由 getTotalScore 现算渲染', () => {
    const fixture = TestBed.createComponent(CounterLegacy);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('合计得分：36');
    expect(el.textContent).toContain('第 1 轮：12 分');
    expect(el.textContent).toContain('第 3 轮：15 分');
  });
});
