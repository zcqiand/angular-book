import { HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

// 鉴权拦截器实测（MANIFEST 实测清单第 1/5 条配套）：头部经 req.clone() 注入、
// token 为空不带头、原请求对象不被修改。
// 拦截器函数须在注入上下文内执行（inject(AuthService) 在函数体里），
// 直接调用会 NG0203，故经 TestBed.runInInjectionContext 驱动
describe('authInterceptor 鉴权拦截器', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  function capturedRequest(): { captured: HttpRequest<unknown>; original: HttpRequest<unknown> } {
    const original = new HttpRequest('GET', '/api/contracts');
    let captured: HttpRequest<unknown> | undefined;
    const next: HttpHandlerFn = (req) => {
      captured = req;
      return of(new HttpResponse({ status: 200, body: [] }));
    };
    TestBed.runInInjectionContext(() => authInterceptor(original, next).subscribe());
    return { captured: captured as HttpRequest<unknown>, original };
  }

  it('token 存在：请求带 Authorization 头', () => {
    const expected = TestBed.inject(AuthService).token();
    const { captured, original } = capturedRequest();
    expect(captured.headers.get('Authorization')).toBe('Bearer ' + expected);
    expect(expected).toBe('demo-token-035-ch18');
    // HttpRequest 不可变：clone 生成副本，原请求对象不带新头部
    expect(original.headers.get('Authorization')).toBeNull();
  });

  it('token 为空：条件式写法不塞空 Bearer', () => {
    TestBed.inject(AuthService).token.set('');
    const { captured } = capturedRequest();
    expect(captured.headers.get('Authorization')).toBeNull();
  });

  it('clone 生成新对象：原引用与下游请求不是同一份', () => {
    const { captured, original } = capturedRequest();
    expect(captured).not.toBe(original);
    expect(captured.url).toBe('/api/contracts');
  });
});
