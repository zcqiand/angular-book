import { Service } from '@angular/core';

// injectAsync() 前提核对项：被注入服务须为自动提供形态（无参 @Service()）
@Service()
export class ExporterService {
  export(): string {
    return 'exported-report';
  }
}
