import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { provideRouter, CanActivateFn } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

// 实测清单第 7 条：守卫执行时机早于组件构造；canActivate 多守卫按数组顺序执行、
// 一条不放行整条导航被拦（17.5 两项主张的独立实测，用日志数组记录执行序）。
describe('守卫执行序', () => {
  const log: string[] = [];

  @Component({ selector: 'app-order-target', template: '<p>order-target</p>' })
  class OrderTarget {
    constructor() {
      log.push('ctor');
    }
  }

  const guardA: CanActivateFn = () => {
    log.push('guardA');
    return true;
  };
  const guardB: CanActivateFn = () => {
    log.push('guardB');
    return true;
  };
  const guardBlock: CanActivateFn = () => {
    log.push('guardBlock');
    return false;
  };

  const testRoutes: Routes = [
    { path: 't', canActivate: [guardA, guardB], component: OrderTarget },
    { path: 'blocked', canActivate: [guardBlock, guardA], component: OrderTarget },
  ];

  let router: Router;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    log.length = 0;
    TestBed.configureTestingModule({
      providers: [provideRouter(testRoutes), provideZonelessChangeDetection()],
    });
    router = TestBed.inject(Router);
    harness = await RouterTestingHarness.create();
  });

  it('守卫先于组件构造执行，且 canActivate 按数组顺序执行', async () => {
    await harness.navigateByUrl('/t', OrderTarget);
    expect(log).toEqual(['guardA', 'guardB', 'ctor']);
  });

  it('一条守卫不放行则整条导航被拦，后续守卫与组件构造都不执行', async () => {
    // 实测口径：布尔 false 是「导航取消」——navigateByUrl 正常 resolve（无激活组件，返回 null），不抛导航错误
    const result = await harness.navigateByUrl('/blocked');
    expect(result).toBeNull();
    expect(log).toEqual(['guardBlock']);
    expect(router.url).not.toBe('/blocked');
  });
});
