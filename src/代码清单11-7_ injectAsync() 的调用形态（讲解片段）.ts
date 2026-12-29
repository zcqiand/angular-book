import { injectAsync } from '@angular/core';

// 报表导出服务：导出器资源较重，不必在服务创建时就绪
export class ReportExportService {
  // 调用形态已经 lab/ch11 实测；签名以 angular.dev 当期文档为准
  // loader 返回 Promise 包裹的令牌（类），「稍后才就绪」标注在字段声明处
  private readonly exporter = injectAsync(async () => {
    const module = await import('./heavy-exporter');
    return module.HeavyExporter;
  });
}