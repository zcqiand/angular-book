import { ErrorHandler, Injectable, inject } from '@angular/core';
import { ReportService } from './services/report.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  // 出口保持轻：重活交给 ReportService（清单 18-6 的工程版——注入在字段上完成，
  // handleError() 内不再调用 inject()，避免 NG0203，见 README 差异申报 D2）
  private readonly reportService = inject(ReportService);

  handleError(error: unknown): void {
    // 统一记录与上报：控制台输出 + 上报服务，演示工程以上报接口 mock 代替
    console.error('未捕获错误:', error);
    this.reportService.report(error);
  }
}
