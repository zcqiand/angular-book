import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { Auth, LoginDto } from './auth';

describe('Auth 登录链路', () => {
  afterEach(() => {
    // verify 兜底：确认没有发出去却无人认领的请求
    TestBed.inject(HttpTestingController).verify();
  });

  it('login 发 POST 请求并把响应里的 token 写入状态', () => {
    // 测试环境不继承 app.config.ts，HTTP 依赖在这里现场装配
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    const auth = TestBed.inject(Auth);
    const httpMock = TestBed.inject(HttpTestingController);

    const dto: LoginDto = { username: 'ada', password: 'secret' };
    let receivedToken: string | null = null;
    auth.login(dto).subscribe(() => {
      receivedToken = auth.token();
    });

    // expectOne 同时断言两条：只发出 1 条请求，且 URL 对得上
    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(dto);

    // flush 模拟响应返回，subscribe 回调随即执行
    req.flush({ token: 'mock-token' });

    expect(receivedToken).toBe('mock-token');
    expect(auth.token()).toBe('mock-token');
  });
});
