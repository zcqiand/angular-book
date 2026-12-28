import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-page',
  template: `
    <h2>普通用户页</h2>
    @if (denied(); as d) {
      <p data-testid="denied">denied：{{ d }}</p>
    } @else {
      <p>欢迎回来</p>
    }
  `,
})
export class UserPage {
  // roleGuard 重定向携带的 denied=1 查询参数按名绑定成输入
  denied = input<string>();
}
