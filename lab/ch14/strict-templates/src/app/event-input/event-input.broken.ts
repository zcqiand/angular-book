import { Component } from '@angular/core';

@Component({
  selector: 'app-event-input',
  templateUrl: './event-input.broken.html',
})
export class EventInput {
  // 模板绑定写作 <input (input)="onInput($event.target.value)" />
  // 问题出在绑定表达式：$event.target 的静态类型是 EventTarget | null，
  // 其上没有 value 成员，strictDomEventTypes 在编译期拦截这次绑定
  onInput(value: string): void {
    console.log('输入值', value);
  }
}
