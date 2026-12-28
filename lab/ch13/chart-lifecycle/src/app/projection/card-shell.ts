import { Component, contentChild } from '@angular/core';
import { ChildCardComponent } from './child-card';

// 清单 13-3 形态（讲解片段省略的 ChildCardComponent 导入行已补全，见 child-card.ts）
@Component({
  selector: 'app-card-shell',
  template: '<ng-content />',
})
export class CardShell {
  // 查询投影内容：写组件类型而不是字符串名字
  readonly card = contentChild.required<ChildCardComponent>(ChildCardComponent);
}
