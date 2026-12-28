import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { Contract } from '../../features/contracts/contract.model';

// 档位开关：mock 拦截器按当前档位生成回执（MANIFEST 实测清单第 6 条）
// '200' 正常 | '401' 登录过期 | '403' 无权访问 | '404' 资源不存在 | '500' 服务端故障
// | '0' 断网演示 | '408' 超时档 | 'hold' 挂起待放行
export type MockTier = '200' | '401' | '403' | '404' | '500' | '0' | '408' | 'hold';

export interface MockLogEntry {
  time: string;
  method: string;
  url: string;
  tier: MockTier;
  hadAuthHeader: boolean;
}

export const mockLog: MockLogEntry[] = [];
// 请求在收到回执前被取消（依赖信号变化/组件销毁）时登记，供自动取消实测
export const mockCancels: string[] = [];

let currentTier: MockTier = '200';
const pendingHolds: Array<{
  req: HttpRequest<unknown>;
  observer: (v: HttpEvent<unknown>) => void;
  fail: (e: HttpErrorResponse) => void;
  dead?: boolean;
}> = [];

export function setMockTier(tier: MockTier): void {
  currentTier = tier;
}

export function resetMockState(): void {
  currentTier = '200';
  mockLog.length = 0;
  mockCancels.length = 0;
  pendingHolds.length = 0;
}

export function releaseHold(): boolean {
  // 跳过已被取消（teardown 标记 dead）的挂起请求，避免向已退订的 observer 投递
  while (pendingHolds.length > 0 && pendingHolds[0].dead) {
    pendingHolds.shift();
  }
  const held = pendingHolds.shift();
  if (!held) {
    return false;
  }
  const response = buildResponse(held.req);
  if (response instanceof HttpResponse) {
    held.observer(response);
  } else {
    held.fail(response);
  }
  return true;
}

const CONTRACTS: Contract[] = [
  { id: 1, name: '华东制造年度服务合同', amount: 128000 },
  { id: 2, name: '华南仓储租赁合同', amount: 66000 },
  { id: 3, name: '云平台运维框架合同', amount: 214000 },
];

const SUMMARY = { total: 3, amountSum: 408000 };

function buildResponse(req: HttpRequest<unknown>): HttpResponse<unknown> | HttpErrorResponse {
  const url = req.urlWithParams;
  // 注意：HttpRequest.url 含查询串（/api/contracts?id=2），按 ? 前段匹配接口
  const path = req.url.split('?')[0];
  if (currentTier === '0') {
    return new HttpErrorResponse({ error: new ProgressEvent('error'), status: 0, statusText: 'Unknown Error', url });
  }
  if (currentTier === '401') {
    return new HttpErrorResponse({ error: { message: 'unauthorized' }, status: 401, statusText: 'Unauthorized', url });
  }
  if (currentTier === '403') {
    return new HttpErrorResponse({ error: { message: 'forbidden' }, status: 403, statusText: 'Forbidden', url });
  }
  if (currentTier === '408') {
    return new HttpErrorResponse({ error: { message: 'request timeout' }, status: 408, statusText: 'Request Timeout', url });
  }
  if (currentTier === '500') {
    return new HttpErrorResponse({ error: { message: 'mock internal error' }, status: 500, statusText: 'Internal Server Error', url });
  }
  if (currentTier === '404' || path.startsWith('/api/contracts/')) {
    // 404 由不存在的合同 id 触发（README 触发路径）；档位 '404' 时全接口 404
    return new HttpErrorResponse({ error: { message: 'resource not found' }, status: 404, statusText: 'Not Found', url });
  }
  let body: unknown = null;
  if (path === '/api/contracts') {
    body = CONTRACTS;
  } else if (path === '/api/summary') {
    body = SUMMARY;
  } else if (path === '/api/report') {
    body = { ok: true };
  }
  return new HttpResponse({ status: 200, statusText: 'OK', url, body });
}

// /api 前缀拦截 + 档位开关（工程不含真实后端）；/api 之外的请求放行
export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  return new Observable<HttpEvent<unknown>>((observer) => {
    let delivered = false;
    mockLog.push({
      time: new Date().toISOString(),
      method: req.method,
      url: req.urlWithParams,
      tier: currentTier,
      hadAuthHeader: req.headers.has('Authorization'),
    });
    if (currentTier === 'hold') {
      const entry: (typeof pendingHolds)[number] = {
        req,
        observer: (event) => {
          delivered = true;
          observer.next(event);
          observer.complete();
        },
        fail: (err) => {
          delivered = true;
          observer.error(err);
        },
      };
      pendingHolds.push(entry);
    } else {
      const response = buildResponse(req);
      delivered = true;
      if (response instanceof HttpResponse) {
        observer.next(response);
        observer.complete();
      } else {
        observer.error(response);
      }
    }
    return () => {
      if (!delivered) {
        mockCancels.push(req.urlWithParams);
        // 取消的挂起请求标记死亡，releaseHold 不再向其投递
        for (const held of pendingHolds) {
          if (held.req === req) {
            held.dead = true;
          }
        }
      }
    };
  });
};
