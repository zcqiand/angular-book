import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { SearchPage } from './search-page';
import { SearchPageToSignal } from './search-page.to-signal';
import { SearchPageMergeMap } from './search-page.mergemap';
import {
  getSearchCancels,
  getSearchDeliveries,
  getSearchLog,
  mockSearchBackend,
  resetSearchMock,
  setSearchLatency,
} from '../testing/mock-search-backend.interceptor';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// 实测日志落 _work/measure-evidence.json（README 实测记录引用）；node:fs 不可用时仅打印
function dumpEvidence(tag: string, data: unknown): void {
  const line = JSON.stringify({ tag, data });
  console.log(`[${tag}]`, line);
  try {
    const dir = join(process.cwd(), '_work');
    mkdirSync(dir, { recursive: true });
    appendFileSync(join(dir, 'measure-evidence.json'), line + '\n', 'utf8');
  } catch {
    // 非 Node 环境（浏览器模式）跳过落文件
  }
}

function typeInput(fixture: ComponentFixture<SearchPage | SearchPageToSignal | SearchPageMergeMap>, value: string): void {
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input'));
}

// 对照第 12 章触发侧第 4 条的 OnPush 宿主（AsyncPipe 新值申请检查）
@Component({
  template: '<p>{{ value$ | async }}</p>',
  imports: [AsyncPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class AsyncPipeHost {
  readonly value$ = new BehaviorSubject<string>('空值');
}

describe('第 21 章流与管道实测（mock /api/search，请求日志带序号与时间戳）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockSearchBackend]))],
    }).compileComponents();
  });

  it('A. 防抖：逐键输入期间零请求，停顿后仅一次请求', async () => {
    const fixture = TestBed.createComponent(SearchPage);
    fixture.detectChanges();
    await wait(400);
    // 页面打开时订阅初始值 ''，防抖窗后发出一次空关键字请求（两方案同此行为）
    const initial = getSearchLog();
    expect(initial.length).toBe(1);
    expect(initial[0].q).toBe('');
    dumpEvidence('A-打开页面初始请求', initial);
    resetSearchMock();

    typeInput(fixture, 'a');
    await wait(60);
    typeInput(fixture, 'ab');
    await wait(60);
    typeInput(fixture, 'abc');
    expect(getSearchLog().length).toBe(0); // 连续敲键期间一个请求都不发
    await wait(450); // 停顿超过防抖窗 300ms
    const log = getSearchLog();
    expect(log.length).toBe(1);
    expect(log[0].q).toBe('abc');
    dumpEvidence('A-防抖实测请求日志', log);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('结果:abc#1');
  });

  it('B. switchMap：新请求发出时旧请求被取消，最终渲染新关键字结果', async () => {
    const fixture = TestBed.createComponent(SearchPage);
    fixture.detectChanges();
    await wait(400);
    resetSearchMock();
    setSearchLatency('a', 600);
    setSearchLatency('ab', 80);

    typeInput(fixture, 'a');
    await wait(400); // 防抖窗过后请求 1（q=a，慢 600ms）发出
    expect(getSearchLog().length).toBe(1);

    typeInput(fixture, 'ab');
    await wait(500); // 请求 2（q=ab，快 80ms）发出；switchMap 在此刻退订请求 1
    const log = getSearchLog();
    expect(log.length).toBe(2);
    expect(log[0].q).toBe('a');
    expect(log[1].q).toBe('ab');
    const cancels = getSearchCancels();
    expect(cancels.length).toBe(1);
    expect(cancels[0].q).toBe('a'); // 旧请求取消登记，慢回包未投递
    await fixture.whenStable();
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('结果:ab#1');
    expect(text).not.toContain('结果:a#');
    dumpEvidence('B-switchMap', { log, cancels, deliveries: getSearchDeliveries() });
  });

  it('C. mergeMap：旧请求不取消，慢回包晚到并成为最终渲染（乱序污染）', async () => {
    const fixture = TestBed.createComponent(SearchPageMergeMap);
    fixture.detectChanges();
    await wait(400);
    resetSearchMock();
    setSearchLatency('a', 600);
    setSearchLatency('ab', 80);

    typeInput(fixture, 'a');
    await wait(400);
    typeInput(fixture, 'ab');
    await wait(800); // 等两个请求都回包：快回包先到，慢回包（旧关键字）最后到
    const log = getSearchLog();
    expect(log.length).toBe(2);
    expect(getSearchCancels().length).toBe(0); // mergeMap 不退订旧请求
    await fixture.whenStable();
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('结果:a#1'); // 最终渲染被慢回包覆盖为旧关键字结果
    expect(text).not.toContain('结果:ab#');
    dumpEvidence('C-mergeMap', { log, cancels: getSearchCancels(), deliveries: getSearchDeliveries() });
  });

  it('D. takeUntilDestroyed：字段初始化处免参调用成立；销毁后无残留订阅', async () => {
    const fixture = TestBed.createComponent(SearchPage);
    fixture.detectChanges();
    await wait(400);
    resetSearchMock();
    typeInput(fixture, 'a');
    await wait(400);
    expect(getSearchLog().length).toBe(1); // 注入上下文内免参调用，流正常工作
    fixture.destroy();
    await wait(100);
    resetSearchMock();
    fixture.componentInstance.keyword.set('zzz'); // 销毁后再写信号
    await wait(500);
    expect(getSearchLog().length).toBe(0); // 组件销毁后整条流已退订，无新请求
  });

  it('E. toSignal：字段初始化立即订阅，首帧空关键字请求在防抖窗后发出', async () => {
    resetSearchMock();
    const fixture = TestBed.createComponent(SearchPageToSignal);
    fixture.detectChanges();
    expect(getSearchLog().length).toBe(0); // 订阅立即建立，请求经防抖窗才发
    await wait(450);
    const log = getSearchLog();
    expect(log.length).toBe(1);
    expect(log[0].q).toBe('');
    dumpEvidence('E-toSignal首帧空关键字请求', log);
    typeInput(fixture, 'rx');
    await wait(450);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('结果:rx#1'); // toSignal 方案渲染一次
  });

  it('F. AsyncPipe 新值申请检查：对照第 12 章触发侧第 4 条', () => {
    const fixture = TestBed.createComponent(AsyncPipeHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('空值');
    fixture.componentInstance.value$.next('新值');
    expect(fixture.nativeElement.textContent).toContain('空值'); // 尚无检查，视图不动
    fixture.detectChanges(); // 管道已申请检查，检查执行后刷新
    expect(fixture.nativeElement.textContent).toContain('新值');
  });
});
