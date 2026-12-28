import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // token() 为信号：登录后写入、登出清空，拦截器每次请求都读最新值
  readonly token = signal<string>('demo-token-035-ch18');
}
