import { Component } from '@angular/core';

@Component({
  selector: 'app-event-input',
  templateUrl: './event-input.html',
})
export class EventInput {
  // 修复在模板与方法两侧（14.4 节修法二，与第 4 章标注口径一致）：
  // 模板传 $event，方法标注 Event 后在方法体内 instanceof 收窄再读 value
  onInput(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      console.log('输入值', event.target.value);
    }
  }
}
