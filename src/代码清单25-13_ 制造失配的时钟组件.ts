import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: '<p>页面生成时间戳：{{ now() }}</p>',
})
export class Clock {
  readonly now = signal(Date.now());
}