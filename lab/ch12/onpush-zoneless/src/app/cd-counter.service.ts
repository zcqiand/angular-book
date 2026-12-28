import { Injectable, signal } from '@angular/core';

// 两版列表组件共用这一个服务：把「组件的工作被触发了几次」变成可读的数字，
// 改造前后读数的差距就是抖动消除的量化证据
@Injectable({ providedIn: 'root' })
export class CdCounterService {
  // 用 signal 而非普通字段：面板模板读 count()，计数变化时读数自行更新
  readonly count = signal(0);

  bump(): void {
    this.count.update((n) => n + 1);
  }

  reset(): void {
    this.count.set(0);
  }
}
