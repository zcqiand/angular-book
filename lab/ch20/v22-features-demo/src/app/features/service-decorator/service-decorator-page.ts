import { Component, Service, inject, signal } from '@angular/core';

@Service()
export class CounterStore {
  readonly count = signal(0);
  increment(): void {
    this.count.update((n) => n + 1);
  }
}

@Component({
  selector: 'app-service-decorator-page',
  imports: [],
  templateUrl: './service-decorator-page.html',
})
export class ServiceDecoratorPage {
  private readonly store = inject(CounterStore);
}
