import {
  HttpClient,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { tap } from 'rxjs';

// 拦截器顺序实测（MANIFEST 实测清单第 5 条）：请求按 withInterceptors 数组顺序穿过、
// 响应反序回来（正文 18.3 节/小结 1 主张待实测回执）。
// 响应侧按 HttpResponse 事件计数：拦截器链对每次成功响应收到两个事件
// （HttpHeaderResponse + HttpResponse），只记 HttpResponse 避免 Double 计数
describe('withInterceptors 顺序', () => {
  it('请求按数组顺序穿过，响应按反序回来', () => {
    const order: string[] = [];
    const makeInterceptor = (name: string): HttpInterceptorFn => (req, next: HttpHandlerFn) => {
      order.push('req-' + name);
      return next(req).pipe(
        tap((event) => {
          if (event instanceof HttpResponse) {
            order.push('res-' + name);
          }
        }),
      );
    };
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([makeInterceptor('a'), makeInterceptor('b')])),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);
    http.get('/api/contracts').subscribe();
    const testReq = controller.expectOne('/api/contracts');
    // flush 同步送达响应事件：响应侧 tap 的入序发生在本调用内
    testReq.flush([]);
    // 请求：a → b；响应：b → a（反序）
    expect(order).toEqual(['req-a', 'req-b', 'res-b', 'res-a']);
    controller.verify();
  });
});
