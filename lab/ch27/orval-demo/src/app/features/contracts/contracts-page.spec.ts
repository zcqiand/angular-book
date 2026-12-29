import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentInjector } from '@angular/core';
import { provideRouter } from '@angular/router';
import { expect, describe, it, beforeEach, afterEach } from 'vitest';
import { ContractsPage } from './contracts-page';
import { apiBaseUrlInterceptor } from '../../core/interceptors/api-base-url.interceptor';
import { authInterceptor } from '../../core/interceptors/auth.interceptor';
import { unauthorizedInterceptor } from '../../core/interceptors/unauthorized.interceptor';

describe('ContractsPage（生成服务取数）', () => {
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

  it('组件构造即按生成客户端签名发列表请求', () => {
    const page = TestBed.inject(EnvironmentInjector).runInContext(
      () => new ContractsPage(),
    );

    const req = http.expectOne(
      (r) => r.url === '/api/contracts' && r.method === 'GET',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('offset')).toBe('0');
    expect(req.request.params.get('limit')).toBe('20');

    req.flush({
      items: [
        { id: 1, title: '合同甲', amount: 1000, signedAt: '2026-01-15' },
      ],
      total: 1,
    });

    const items = page.contracts();
    expect(items.length).toBe(1);
    // 类型断言：生成层 Contract 的字段是 title（旧口径 name 已不存在）
    const first: (typeof items)[number] = items[0];
    expect(first['title']).toBe('合同甲');
    expect('name' in first).toBe(false);
  });
});
