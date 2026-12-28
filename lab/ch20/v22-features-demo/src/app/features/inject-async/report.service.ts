import { Service, injectAsync } from '@angular/core';
import { ExporterService } from './exporter.service';

// 清单 20-3 形态：loader 返回 Promise 包裹令牌，字段为取件函数，调用后才取得实例。
// 补齐说明：20-3 为讲解片段（无装饰器）；injectAsync() 只能在注入上下文里调用，
// 工程件加 @Service() 让 ReportService 经 DI 构造，字段初始化才处于注入上下文。
@Service()
export class ReportService {
  private readonly exporter = injectAsync(async () => ExporterService);

  async generate(): Promise<string> {
    const exporter = await this.exporter();
    return exporter.export();
  }
}
