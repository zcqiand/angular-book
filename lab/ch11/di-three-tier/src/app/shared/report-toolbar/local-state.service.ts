import { Injectable, signal } from '@angular/core';

// 组件级私有服务：不写 providedIn，实例归属由挂载组件的 providers 决定（清单 11-9 同形）
@Injectable()
export class LocalStateService {
  readonly count = signal(0);

  bump(): void {
    this.count.update((current) => current + 1);
  }
}
