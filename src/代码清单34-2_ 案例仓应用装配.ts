export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    // 顺序：baseUrl 前缀 → Bearer → 401 处理（同 react axios 拦截器链语义）
    provideHttpClient(
      withInterceptors([apiBaseUrlInterceptor, authInterceptor, unauthorizedInterceptor]),
    ),
    provideTanStackQuery(() => new QueryClient()),
    provideAnimationsAsync(),
  ],
};