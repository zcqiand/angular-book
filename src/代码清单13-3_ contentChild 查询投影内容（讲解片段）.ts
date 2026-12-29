import { Component, contentChild } from '@angular/core';

@Component({
  selector: 'app-card-shell',
  templateUrl: './card-shell.html',
})
export class CardShell {
  // 查询投影内容：写组件类型而不是字符串名字
  readonly card = contentChild.required<ChildCardComponent>(ChildCardComponent);
}