import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ExporterService } from './exporter.service';
import { ReportService } from './report.service';

// 表 20-1 第三行复测：清单 11-7 口径——loader 返回 Promise 包裹令牌、字段为取件函数、调用后才取得实例
describe('ReportService injectAsync() 形态', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ReportService, provideZonelessChangeDetection()],
    });
  });

  it('exporter 字段为取件函数（调用前不是实例）', () => {
    const report = TestBed.inject(ReportService);
    const exporter = (report as unknown as { exporter: unknown }).exporter;
    expect(typeof exporter).toBe('function');
  });

  it('调用取件函数后取得 ExporterService 实例，与 DI 注入同例', async () => {
    const report = TestBed.inject(ReportService);
    const exporter = (report as unknown as { exporter: () => Promise<ExporterService> }).exporter;
    const instance = await exporter();
    expect(instance).toBeInstanceOf(ExporterService);
    expect(instance).toBe(TestBed.inject(ExporterService));
    expect(await report.generate()).toBe('exported-report');
  });
});
