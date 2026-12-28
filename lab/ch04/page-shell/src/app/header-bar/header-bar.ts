import { Component } from '@angular/core';

@Component({
  selector: 'app-header-bar',
  imports: [],
  templateUrl: './header-bar.html',
})
export class HeaderBar {
  // 顶栏标题由组件字段提供，模板用插值渲染
  readonly title = '实验室仪器预约';
}
