import { Injectable, injectAsync } from '@angular/core';
import { HeavyExporter } from './heavy-exporter';

// 实验件：清单 11-7 形态的实测载体——loader 返回动态导入的目标类
@Injectable({ providedIn: 'root' })
export class ReportExportService {
  readonly exporter = injectAsync(async () => {
    const module = await import('./heavy-exporter');
    return module.HeavyExporter;
  });
}
