import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { mockSearchBackend } from './testing/mock-search-backend.interceptor';

// HttpClient 全局提供（第 11 章注入口径）；mock 拦截器为工程免真实后端所加
export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([mockSearchBackend]))],
};
