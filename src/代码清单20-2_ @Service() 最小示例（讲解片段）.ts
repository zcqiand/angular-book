import { Service, inject, signal } from '@angular/core';

@Service()
export class CounterStore {
  readonly count = signal(0);
  increment(): void {
    this.count.update((n) => n + 1);
  }
}

// 组件内消费：inject() 按根级单例取件
export class ServiceDecoratorPage {
  private readonly store = inject(CounterStore);
}