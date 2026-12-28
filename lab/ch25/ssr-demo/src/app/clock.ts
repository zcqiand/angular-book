import { Component, afterNextRender, signal } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: '<p>页面生成时间戳：{{ now() }}</p>',
})
export class Clock {
  readonly now = signal<number | string>('--');
  constructor() {
    afterNextRender(() => {
      this.now.set(Date.now());
    });
  }
}
