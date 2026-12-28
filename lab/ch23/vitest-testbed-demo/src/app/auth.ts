import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { tap } from 'rxjs';

export interface LoginDto {
  username: string;
  password: string;
}

@Service()
export class Auth {
  private readonly http = inject(HttpClient);

  // token 的写入权收在本服务内部，外部只拿只读 signal，
  // 组件无法绕过登录链路直接改状态
  private readonly tokenState = signal<string | null>(null);
  readonly token = this.tokenState.asReadonly();

  login(dto: LoginDto) {
    // 返回请求 Observable 而不在服务内订阅：调用方决定订阅时机，
    // 测试也得以在 subscribe 回调里断言终态
    return this.http
      .post<{ token: string }>('/api/auth/login', dto)
      .pipe(tap((res) => this.tokenState.set(res.token)));
  }
}
