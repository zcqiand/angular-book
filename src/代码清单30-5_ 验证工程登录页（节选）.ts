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
}