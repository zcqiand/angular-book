import { Service } from '@angular/core';

// 实验件：懒加载目标服务。injectAsync 要求被注入服务为 auto-provided
// （@Service() 或 @Injectable({ providedIn: 'root' })），此处用 @Service()。
@Service()
export class HeavyExporter {
  export(input: string): string {
    return `exported:${input}`;
  }
}
