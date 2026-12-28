import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface ReportEntry {
  time: string;
  source: 'global-error-handler';
  error: unknown;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);

  // 上报台账：本地留档供测试断言与 README 请求日志对照
  readonly reports = signal<ReportEntry[]>([]);

  report(error: unknown): void {
    const entry: ReportEntry = {
      time: new Date().toISOString(),
      source: 'global-error-handler',
      error,
    };
    this.reports.update((list) => [...list, entry]);
    // 演示工程的上报接口走本地 mock：POST /api/report 由 mock 拦截器按 200 回执
    this.http.post('/api/report', entry).subscribe();
  }
}
