import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CounterService {
  count = 0;

  increment(): void {
    // 状态变更集中在服务里，组件只消费逻辑，保证可复用
    this.count += 1;
  }
}
