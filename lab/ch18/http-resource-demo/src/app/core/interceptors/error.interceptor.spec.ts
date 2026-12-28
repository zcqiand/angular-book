import { HttpErrorResponse, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { AppError, errorInterceptor } from './error.interceptor';

// 五档映射实测（MANIFEST 实测清单第 6 条）：直接以假 next 驱动 errorInterceptor，
// 捕获下游收到的错误对象，逐档断言 AppError 三字段
function runErrorPath(status: number): Promise<AppError> {
  return new Promise((resolve) => {
    const req = new HttpRequest('GET', '/api/contracts');
    const next: HttpHandlerFn = () =>
      throwError(() => new HttpErrorResponse({ status, url: '/api/contracts', error: { message: 'mock failure' } }));
    errorInterceptor(req, next).subscribe({ error: (e) => resolve(e as AppError) });
  });
}

describe('errorInterceptor 五档映射', () => {
  it('0 档：网络层失败，retryable=true（与 5xx 分属两档）', async () => {
    const appError = await runErrorPath(0);
    expect(appError.status).toBe(0);
    expect(appError.message).toBe('网络不可达，请检查连接后重试');
    expect(appError.retryable).toBe(true);
  });

  it('401 档：retryable=false（先重新登录而非原地重发）', async () => {
    const appError = await runErrorPath(401);
    expect(appError.status).toBe(401);
    expect(appError.message).toBe('登录已过期，请重新登录');
    expect(appError.retryable).toBe(false);
  });

  it('403 档：retryable=false（重发也不会通过）', async () => {
    const appError = await runErrorPath(403);
    expect(appError.status).toBe(403);
    expect(appError.message).toBe('无权访问该资源，请联系管理员');
    expect(appError.retryable).toBe(false);
  });

  it('404 档：retryable=true', async () => {
    const appError = await runErrorPath(404);
    expect(appError.status).toBe(404);
    expect(appError.message).toBe('请求的资源不存在，请刷新后重试');
    expect(appError.retryable).toBe(true);
  });

  it('500 档：retryable=true', async () => {
    const appError = await runErrorPath(500);
    expect(appError.status).toBe(500);
    expect(appError.message).toBe('服务暂不可用，请稍后重试');
    expect(appError.retryable).toBe(true);
  });

  it('408 档落 default 分支：翻译不改状态码、retryable=true', async () => {
    const appError = await runErrorPath(408);
    expect(appError.status).toBe(408);
    expect(appError.message).toBe('请求失败，请稍后重试');
    expect(appError.retryable).toBe(true);
  });

  it('AppError 三字段各司其职：错误对象恰好只有 status/message/retryable', async () => {
    const appError = await runErrorPath(500);
    expect(Object.keys(appError).sort()).toEqual(['message', 'retryable', 'status']);
  });

  it('成功响应不进映射层：直通下游（映射只管失败）', async () => {
    const req = new HttpRequest('GET', '/api/contracts');
    const body = [{ id: 1, name: '合同', amount: 1 }];
    const next: HttpHandlerFn = () => of(new HttpResponse({ status: 200, body }));
    let result: unknown;
    let completed = false;
    errorInterceptor(req, next).subscribe({
      next: (res) => {
        result = (res as HttpResponse<unknown>).body;
        completed = true;
      },
    });
    expect(completed).toBe(true);
    expect(result).toEqual(body);
  });
});
