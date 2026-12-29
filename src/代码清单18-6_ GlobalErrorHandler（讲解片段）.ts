import { ErrorHandler, Injectable, inject } from '@angular/core';
import { ReportService } from './services/report.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  // 注入在字段上完成：handleError() 由框架在注入上下文之外回调，
  // 出口内再调 inject() 会抛 NG0203
  private readonly reportService = inject(ReportService);

  handleError(error: unknown): void {
    // 统一记录与上报：控制台输出 + 上报服务，演示工程以上报接口 mock 代替
    console.error('未捕获错误:', error);
    this.reportService.report(error);
  }
}

// app.config.ts 接入
{ provide: ErrorHandler, useClass: GlobalErrorHandler },