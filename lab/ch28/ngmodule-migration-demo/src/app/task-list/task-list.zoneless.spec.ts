import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TaskListComponent } from './task-list.component';

/**
 * 28.7 zoneless 试点失败用例：TaskService 的 setInterval 直接改普通字段 lastRefreshed。
 * 注意：TestBed 不读 app.config.ts，试点口径需在 TestBed 里显式挂 provideZonelessChangeDetection()。
 * autoDetectChanges() 之后不再手动 detectChanges——后续 UI 更新只能靠变更检测调度。
 * zone 路线（迁移前态）：setInterval 回调在 zone 内结束 -> onUnstable -> 自动 CD -> DOM 更新 -> 用例过。
 * zoneless 试点（provideZonelessChangeDetection）：无显式触发源 -> CD 不被调度 -> DOM 停在旧值 -> 用例失败。
 */
describe('TaskListComponent zoneless pilot (28.7)', () => {
  beforeEach(async () => {
    // interval 每 5 秒触发一次，等待需跨过 5s——jasmine 默认异步超时 5000ms 不够用
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 12000;
    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  it('修复后（状态改信号）：setInterval 经信号更新后 UI 随 zoneless 调度自动刷新（28.7 失败用例回归）', async () => {
    const fixture = TestBed.createComponent(TaskListComponent);
    fixture.detectChanges();
    fixture.autoDetectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const refreshEl = compiled.querySelector('.refresh') as HTMLElement;
    const before = refreshEl.textContent;

    // 等 TaskService 的 interval 真实触发（每 5 秒一次），期间不调用 detectChanges
    await new Promise((resolve) => setTimeout(resolve, 5300));

    const after = refreshEl.textContent;
    expect(after).not.toBe(before);
  });
});
