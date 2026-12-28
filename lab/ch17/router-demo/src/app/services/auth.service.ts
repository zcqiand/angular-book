import { Injectable, signal } from '@angular/core';

export type Role = 'admin' | 'reviewer' | 'user';

// 登录态以信号存储（内存态，刷新即复位）；hasRole() 供 roleGuard 调用。
// 工程不含真实后端，login() 是本地 mock 入口，三种角色各一份。
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly isLoggedIn = signal(false);
  readonly role = signal<Role | null>(null);

  login(role: Role): void {
    this.isLoggedIn.set(true);
    this.role.set(role);
  }

  logout(): void {
    this.isLoggedIn.set(false);
    this.role.set(null);
  }

  hasRole(role: Role): boolean {
    return this.isLoggedIn() && this.role() === role;
  }
}
