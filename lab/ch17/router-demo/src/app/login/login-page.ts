import { Component, inject, input } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login-page',
  template: `
    <h2>登录页</h2>
    <p data-testid="return-url">returnUrl：{{ returnUrl() ?? '（无）' }}</p>
    <button type="button" (click)="loginAs('admin')">以管理员登录</button>
    <button type="button" (click)="loginAs('reviewer')">以审核员登录</button>
    <button type="button" (click)="loginAs('user')">以普通用户登录</button>
  `,
})
export class LoginPage {
  // withComponentInputBinding 下查询参数按名绑定：authGuard 重定向带来的 returnUrl 直达组件输入
  returnUrl = input<string>();
  private auth = inject(AuthService);

  loginAs(role: 'admin' | 'reviewer' | 'user'): void {
    this.auth.login(role);
  }
}
