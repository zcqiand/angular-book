import { provideZonelessChangeDetection } from '@angular/core';
import { Component, ErrorHandler, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { appConfig } from '../app.config';
import { GlobalErrorHandler } from './global-error-handler';
import { ReportService } from './services/report.service';
import { mockLog, resetMockState } from './interceptors/mock-backend.interceptor';

// GlobalErrorHandler 实测（MANIFEST 实测清单第 8 条）：令牌替换生效、
// 未捕获错误到达 handleError、report 收到错误、上报走本地 mock 接口
describe('GlobalErrorHandler 全局错误出口', () => {
  beforeEach(() => {
    resetMockState();
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideZonelessChangeDetection()],
    });
  });

  afterEach(() => {
    resetMockState();
  });

  it('令牌替换：injector 里的 ErrorHandler 已换成 GlobalErrorHandler', () => {
    const handler = TestBed.inject(ErrorHandler);
    expect(handler instanceof GlobalErrorHandler).toBe(true);
  });

  it('handleError 被调用且 report 收到错误，上报记录本地台账', () => {
    const handler = TestBed.inject(ErrorHandler);
    const svc = TestBed.inject(ReportService);
    const boom = new Error('boom-test-035-ch18');
    handler.handleError(boom);
    const reports = svc.reports();
    expect(reports.length).toBe(1);
    expect(reports[0].error).toBe(boom);
    expect(reports[0].source).toBe('global-error-handler');
    // 上报接口走本地 mock：POST /api/report 由 mock 拦截器按 200 回执
    const reportCall = mockLog.find((e) => e.method === 'POST' && e.url === '/api/report');
    expect(reportCall).toBeDefined();
  });

  it('未捕获错误路径：事件处理器抛错到达全局出口，report 收到该错误', async () => {
    const svc = TestBed.inject(ReportService);
    const fixture = TestBed.createComponent(ProbeThrow);
    fixture.detectChanges();
    // 实测现象：框架在调用 handleError 之后仍会把该错误异步重抛给宿主（不吞错），
    // preventDefault 拦下窗口 error 事件，避免 vitest 记成 unhandled error
    const swallow = (e: ErrorEvent): void => e.preventDefault();
    window.addEventListener('error', swallow);
    try {
      (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve, 50));
    } finally {
      window.removeEventListener('error', swallow);
    }
    const reports = svc.reports();
    expect(reports.length).toBe(1);
    expect((reports[0].error as Error).message).toBe('boom-lifecycle');
  });

  it('清单 18-6 原版写法探针：handleError 内直接 inject() 抛 NG0203（工程版改为字段注入）', () => {
    const probe = new ProbeInjectInHandle();
    let thrown: unknown;
    try {
      probe.handleError(new Error('probe'));
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeDefined();
    expect((thrown as Error).message).toMatch(/NG0203|injection context/);
  });
});

@Component({
  template: `<button type="button" (click)="boom()">fail</button>`,
  imports: [],
})
class ProbeThrow {
  boom(): void {
    throw new Error('boom-lifecycle');
  }
}

// 清单 18-6 的原版形态复刻：inject() 写在 handleError() 函数体内
class ProbeInjectInHandle implements ErrorHandler {
  handleError(error: unknown): void {
    inject(ReportService).report(error);
  }
}
