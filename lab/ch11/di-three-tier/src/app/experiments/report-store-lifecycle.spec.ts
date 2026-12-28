import { describe, expect, it } from 'vitest';
import { Component } from '@angular/core';
import { provideRouter, withAutoCleanupInjectors } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { reportRoutes } from '../features/report/report.routes';
import { ReportPage } from '../features/report/report-page';

@Component({
  selector: 'app-empty-page',
  template: '',
})
class EmptyPage {}

// 实验件：README 验收第 2 步——ReportStore 随 report 路由建立/销毁时机的实测载体。
// 双模式对照：默认 provideRouter vs provideRouter + withAutoCleanupInjectors()。
function expectLifecycle(harness: RouterTestingHarness, first: ReportPage, second: ReportPage, storeReused: boolean): void {
  expect(second.destroyed()).toBe(false);
  if (storeReused) {
    expect(second.store).toBe(first.store);
    expect(second.store.rows().length).toBe(1);
  } else {
    expect(second.store).not.toBe(first.store);
    expect(second.store.rows().length).toBe(0);
  }
}

describe('ReportStore 功能级生命周期实测（实验件）', () => {
  it('默认 provideRouter：离开路由组件销毁，但路由注入器不销毁，重进复用同一 ReportStore', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '', component: EmptyPage }, ...reportRoutes])],
    });
    const harness = await RouterTestingHarness.create();

    const first = await harness.navigateByUrl('/report', ReportPage);
    expect(first.destroyed()).toBe(false);
    first.store.addRow('a', 1);
    expect(first.store.rows().length).toBe(1);

    await harness.navigateByUrl('/');
    expect(first.destroyed()).toBe(true);

    const second = await harness.navigateByUrl('/report', ReportPage);
    expectLifecycle(harness, first, second, true);
  });

  it('provideRouter + withAutoCleanupInjectors()：离开路由销毁路由注入器，重进重建新 ReportStore', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '', component: EmptyPage }, ...reportRoutes], withAutoCleanupInjectors()),
      ],
    });
    const harness = await RouterTestingHarness.create();

    const first = await harness.navigateByUrl('/report', ReportPage);
    expect(first.destroyed()).toBe(false);
    first.store.addRow('a', 1);
    expect(first.store.rows().length).toBe(1);

    await harness.navigateByUrl('/');
    expect(first.destroyed()).toBe(true);

    const second = await harness.navigateByUrl('/report', ReportPage);
    expectLifecycle(harness, first, second, false);
  });
});
