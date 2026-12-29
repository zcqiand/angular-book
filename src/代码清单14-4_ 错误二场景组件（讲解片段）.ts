import { Component } from '@angular/core';

@Component({
  selector: 'app-event-input',
  templateUrl: './event-input.html',
})
export class EventInput {
  // 模板绑定写作 <input (input)="onInput($event.target.value)" />
  // $event.target 的静态类型是 EventTarget | null，其上没有 value 成员；
  // 该绑定在 22.3 实测零诊断，strictTemplates 开与不开均静默（截至 Angular v22.x，
  // 证据记入 lab/ch14/strict-templates/README.md）
  onInput(value: string): void {
    console.log('输入值', value);
  }
}