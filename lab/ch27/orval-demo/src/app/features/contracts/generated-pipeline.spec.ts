import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { expect, describe, it, vi, beforeEach, afterEach } from 'vitest';
import { ContractsService } from '../../../api/endpoints/contracts/contracts.service';
import { apiBaseUrlInterceptor } from '../../core/interceptors/api-base-url.interceptor';
import { authInterceptor } from '../../core/interceptors/auth.interceptor';
import { unauthorizedInterceptor } from '../../core/interceptors/unauthorized.interceptor';
import { AuthService } from '../../core/services/auth.service';

describe('生成客户端 × 拦截器管线（HttpTestingController 集成）', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([apiBaseUrlInterceptor, authInterceptor, unauthorizedInterceptor]),
        ),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('生成的服务发出的请求同时带 /api 前缀与 Authorization 头', () => {
    TestBed.inject(AuthService).setToken('test-token');
    const service = TestBed.inject(ContractsService);

    service.listContracts({ offset: 0, limit: 20 }).subscribe();

    const req = http.expectOne(
      (r) => r.url === '/api/contracts' && r.method === 'GET',
    );
    // /api 前缀：来自 apiBaseUrlInterceptor（合约路径 /contracts 本身不带前缀）
    expect(req.request.url).toBe('/api/contracts');
    // Authorization 头：来自 authInterceptor（合约 security 只声明 bearer 鉴权）
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    // 分页参数随合约口径：offset 与 limit
    expect(req.request.params.get('offset')).toBe('0');
    expect(req.request.params.get('limit')).toBe('20');

    req.flush({ items: [], total: 0 });
  });

  it('绝对地址不二次拼接前缀', () => {
    const client = TestBed.inject(HttpClient);
    client.get('http://localhost:3000/health').subscribe();
    const req = http.expectOne('http://localhost:3000/health');
    expect(req.request.url).toBe('http://localhost:3000/health');
  });

  it('401 清会话并跳登录', () => {
    const auth = TestBed.inject(AuthService);
    auth.setToken('expired-token');
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate');
    const service = TestBed.inject(ContractsService);

    service.listContracts({ offset: 0, limit: 20 }).subscribe({
      error: () => undefined,
    });

    const req = http.expectOne(
      (r) => r.url === '/api/contracts' && r.method === 'GET',
    );
    expect(req.request.headers.get('Authorization')).toBe('Bearer expired-token');
    req.flush({ message: 'unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.token()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
