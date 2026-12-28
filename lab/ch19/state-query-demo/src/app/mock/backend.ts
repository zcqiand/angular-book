import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { Contract, CreateContract } from '../features/contracts/contract.model';

/**
 * mock 后端：拦下 /api 前缀请求按脚本回执，与第 16、18 章口径一致——
 * 错误码用 mock 数据，不虚构后端错误码（本工程只用 200 / 500 / 404 三档）。
 *
 * 档位开关（BackendMode）：
 * - 'ok'        GET 与 POST 全部 200；
 * - 'fail_get'  GET /api/contracts 回 500，POST 照常 200；
 * - 'fail_post' POST /api/contracts 回 500，GET 照常 200。
 *
 * 请求日志（requestLog）：每条回执登记一行，字段=time/method/path/status/action。
 * action（触发动作）由测试装配侧用 queueActions() 预排队列标注，未标注记 '未标注'。
 */
export type BackendMode = 'ok' | 'fail_get' | 'fail_post';

let mode: BackendMode = 'ok';

export function setBackendMode(next: BackendMode): void {
  mode = next;
}

export interface RequestLogEntry {
  time: string;
  method: string;
  path: string;
  status: number;
  action: string;
}

export const requestLog: RequestLogEntry[] = [];

const pendingActions: string[] = [];

export function queueActions(...actions: string[]): void {
  pendingActions.push(...actions);
}

export const contracts: Contract[] = [
  { id: 1, name: '合同甲' },
  { id: 2, name: '合同乙' },
];

let nextId = 100;

export function resetBackend(): void {
  mode = 'ok';
  requestLog.length = 0;
  pendingActions.length = 0;
  contracts.length = 0;
  contracts.push(
    { id: 1, name: '合同甲' },
    { id: 2, name: '合同乙' },
  );
  nextId = 100;
}

function stamp(): string {
  return new Date().toISOString().slice(11, 23);
}

function log(status: number, req: HttpRequest<unknown>): void {
  const action = pendingActions.shift() ?? '未标注';
  requestLog.push({
    time: stamp(),
    method: req.method,
    path: req.urlWithParams,
    status,
    action,
  });
}

function fail(req: HttpRequest<unknown>, status: number): Observable<never> {
  log(status, req);
  return throwError(() => new HttpErrorResponse({ status, url: req.url }));
}

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }
  if (req.method === 'GET' && req.url === '/api/contracts') {
    if (mode === 'fail_get') {
      return fail(req, 500);
    }
    const q = (req.params.get('q') ?? '').trim();
    const list = q ? contracts.filter((c) => c.name.includes(q)) : contracts.slice();
    log(200, req);
    return of(new HttpResponse({ status: 200, body: list }));
  }
  if (req.method === 'POST' && req.url === '/api/contracts') {
    if (mode === 'fail_post') {
      return fail(req, 500);
    }
    const dto = req.body as CreateContract;
    const created: Contract = { id: ++nextId, name: dto.name };
    contracts.push(created);
    log(200, req);
    return of(new HttpResponse({ status: 200, body: created }));
  }
  return fail(req, 404);
};
