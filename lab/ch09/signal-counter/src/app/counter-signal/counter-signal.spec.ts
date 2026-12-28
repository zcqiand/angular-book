import { Component, computed, effect, signal, untracked } from '@angular/core';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { CounterSignal } from './counter-signal';

// 验收第 2~4 步（正文 9.8 节）与 9.6 节陷阱/untracked 对照。
// 陷阱复现与 untracked 对照按练习 2/3「临时加入、复现后移除」口径：
// 形态以内联宿主组件挂载，只在测试内存在，counter-signal 源码不含这两段。
@Component({ template: '', imports: [] })
class TrapHost {
  readonly count = signal(0);

  constructor() {
    // 清单 9-5 的最小形态：同步执行体零读取，读取全部发生在 setTimeout 回调里
    effect(() => {
      setTimeout(() => {
        console.log('count 变为', this.count());
      }, 0);
    });
  }

  increment(): void {
    this.count.update((v) => v + 1);
  }
}

@Component({ template: '', imports: [] })
class UntrackedHost {
  readonly count = signal(0);
  readonly limit = signal(100); // 阈值：很少变化的参考值
  reruns = 0;

  constructor() {
    // 清单 9-6 的对照形态：count 同步读取建立依赖，limit 被 untracked 包住
    effect(() => {
      this.reruns++;
      const current = this.count(); // 同步读取：建立依赖，count 变化即重跑
      const threshold = untracked(() => this.limit()); // 只取值，不进入追踪名单
      if (current > threshold) {
        console.log('超过阈值', threshold);
      }
    });
  }
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe('CounterSignal（改造后：signal/computed/effect 三原语）', () => {
  afterEach(() => {
    localStorage.removeItem('last-count');
    vi.restoreAllMocks();
  });

  it('第 2 步：signal 页连点 5 次，派生值 double 仅随 count 变化更新', async () => {
    const fixture = TestBed.createComponent(CounterSignal);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const incrementBtn = el.querySelectorAll('button')[0] as HTMLButtonElement;

    expect(el.textContent).toContain('计数：0，倍数：0');

    for (let i = 1; i <= 5; i++) {
      incrementBtn.click();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(el.textContent).toContain(`计数：${i}，倍数：${i * 2}`);
    }
    expect(el.textContent).toContain('计数：5，倍数：10');
    fixture.destroy();
  });

  it('computed 缓存实证：不重读不重算，依赖变化才重算一次', () => {
    let runs = 0;
    const count = signal(0);
    const double = computed(() => {
      runs++;
      return count() * 2;
    });

    expect(double()).toBe(0);
    expect(runs).toBe(1); // 首读触发计算
    expect(double()).toBe(0);
    expect(double()).toBe(0);
    expect(runs).toBe(1); // 缓存：依赖未变的重复读取不重算

    count.set(5);
    expect(double()).toBe(10);
    expect(runs).toBe(2); // 仅依赖变化的那一次重算
  });

  it('第 3 步：effect 同步写 localStorage；重置后刷新核对 last-count 与界面一致', async () => {
    const fixture = TestBed.createComponent(CounterSignal);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const incrementBtn = el.querySelectorAll('button')[0] as HTMLButtonElement;
    const resetBtn = el.querySelectorAll('button')[1] as HTMLButtonElement;

    for (let i = 0; i < 3; i++) {
      incrementBtn.click();
      fixture.detectChanges();
      await fixture.whenStable();
    }
    expect(el.textContent).toContain('计数：3');
    expect(localStorage.getItem('last-count')).toBe('3');

    resetBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.textContent).toContain('计数：0');
    expect(localStorage.getItem('last-count')).toBe('0'); // 与界面计数一致
    fixture.destroy();
  });

  it('追加 1 轮（10 分）后 totalScore 从 36 同步到 46，全程无模板方法', async () => {
    const fixture = TestBed.createComponent(CounterSignal);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.textContent).toContain('合计得分：36');
    const addBtn = el.querySelectorAll('button')[2] as HTMLButtonElement;
    addBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(el.textContent).toContain('合计得分：46');
    expect(el.textContent).toContain('第 4 轮：10 分');
    fixture.destroy();
  });

  it('effect 随组件销毁自动清理：销毁后改 count 不再写 localStorage', async () => {
    const fixture = TestBed.createComponent(CounterSignal);
    fixture.detectChanges();
    await fixture.whenStable();
    const comp = fixture.componentInstance;

    comp.increment();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(localStorage.getItem('last-count')).toBe('1');

    fixture.destroy();
    comp.count.set(99);
    await fixture.whenStable();
    expect(localStorage.getItem('last-count')).toBe('1'); // 销毁后的写入不再发生
  });

  it('陷阱复现：异步读取不建立追踪，连点 5 次仅启动 1 条日志且停在旧值', async () => {
    const logSpy = vi.spyOn(console, 'log');
    const fixture = TestBed.createComponent(TrapHost);
    const comp = fixture.componentInstance;
    fixture.detectChanges(); // 首轮 effect 执行：只调度一个 setTimeout
    await fixture.whenStable();
    await waitMs(20); // 让启动调度的 setTimeout 落地

    const logsAtStart = logSpy.mock.calls.filter((c) => c[0] === 'count 变为');
    expect(logsAtStart.length).toBe(1);
    expect(logsAtStart[0]).toEqual(['count 变为', 0]); // 调度时刻附近的旧值

    // 连点 5 次：同步体零读取 → 追踪名单为空 → effect 不再重跑
    for (let i = 0; i < 5; i++) {
      comp.increment();
      fixture.detectChanges();
      await fixture.whenStable();
    }
    await waitMs(20);

    const allLogs = logSpy.mock.calls.filter((c) => c[0] === 'count 变为');
    expect(allLogs.length).toBe(1); // 仍只有启动那 1 条
    expect(allLogs[0]).toEqual(['count 变为', 0]);
    expect(comp.count()).toBe(5); // 计数确已变化，日志却没跟上
    fixture.destroy();
  });

  it('untracked 对照：limit 改动不重跑 effect，count 过阈值才出现日志', async () => {
    const logSpy = vi.spyOn(console, 'log');
    const fixture = TestBed.createComponent(UntrackedHost);
    const comp = fixture.componentInstance;
    fixture.detectChanges(); // 首轮 effect 执行
    await fixture.whenStable();

    expect(comp.reruns).toBe(1);
    expect(logSpy).not.toHaveBeenCalledWith('超过阈值', 100);

    comp.limit.set(50);
    fixture.detectChanges();
    await fixture.whenStable();
    await waitMs(10);
    expect(comp.reruns).toBe(1); // limit 变化未触发重跑（不在追踪名单）
    expect(logSpy).not.toHaveBeenCalledWith('超过阈值', 50);

    comp.count.set(51); // 把 count 点过阈值
    fixture.detectChanges();
    await fixture.whenStable();
    expect(comp.reruns).toBe(2); // count 变化触发重跑
    expect(logSpy).toHaveBeenCalledWith('超过阈值', 50); // 日志出现
    fixture.destroy();
  });

  it('追加 1 轮数据与初始 3 轮共用 Round 形态：id/label/score 三字段齐备', async () => {
    const fixture = TestBed.createComponent(CounterSignal);
    fixture.detectChanges();
    await fixture.whenStable();
    const comp = fixture.componentInstance;

    expect(comp.items().length).toBe(3);
    comp.addItem(10);
    expect(comp.items()[3]).toEqual({ id: 4, label: '第 4 轮', score: 10 });
    fixture.destroy();
  });
});
