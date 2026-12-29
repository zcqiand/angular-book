// 清单 30-5 复刻原件（账号密码登录入口，本书补齐项，对照案例仓 SSO 页）。
// 以下 import 行为工程装配行，清单从 @Component 起摘录。
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";

import { AuthStoreService } from "../core/auth-store.service";

@Component({
  selector: "app-login-page",
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="submit()">
      <input name="username" [(ngModel)]="username" placeholder="账号" />
      <input name="password" [(ngModel)]="password" type="password" placeholder="密码" />
      @if (error()) { <p>{{ error() }}</p> }
      <button type="submit">登录</button>
    </form>
    <button type="button" (click)="startSso()">SSO 登录</button>
    @if (ssoNote()) { <p>{{ ssoNote() }}</p> }
  `,
})
export class LoginPage {
  private readonly store = inject(AuthStoreService);
  private readonly router = inject(Router);
  readonly username = signal("");
  readonly password = signal("");
  readonly error = signal("");

  async submit(): Promise<void> {
    if (!this.username() || !this.password()) {
      this.error.set("请输入账号与密码");
      return;
    }
    try {
      await this.store.login(this.username(), this.password());
      const from = new URLSearchParams(window.location.search).get("from") ?? "/";
      await this.router.navigateByUrl(from);
    } catch {
      this.error.set("登录失败：账号或密码不正确");
    }
  }

  /** SSO 入口（对照清单 30-4）：参数形态与案例仓逐项一致；跳转目标由后端提供，
   * 验证工程不实现身份源本身，只展示参数构造结果。 */
  readonly ssoNote = signal("");
  startSso(): void {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const state = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem("auth-tenant-rbac.sso.state", state);
    this.ssoNote.set(
      "SSO 授权码参数已按案例仓形态构造：response_type=code、client_id=验证工程示意、" +
        `redirect_uri=${window.location.origin}/login（裸 /login，不带 query）、state=已存会话存储。` +
        "跳转目标由后端提供，验证工程不实现身份源本身。",
    );
  }
}
