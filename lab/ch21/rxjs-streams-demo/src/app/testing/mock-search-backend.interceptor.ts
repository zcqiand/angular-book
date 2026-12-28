import { HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SearchMockLogEntry {
  seq: number;
  time: string;
  q: string;
  latencyMs: number;
}

export interface SearchMockCancelEntry {
  seq: number;
  time: string;
  q: string;
}

let seqCounter = 0;
let log: SearchMockLogEntry[] = [];
let cancels: SearchMockCancelEntry[] = [];
let deliveries: SearchMockCancelEntry[] = [];
let latencies = new Map<string, number>();
let defaultLatencyMs = 150;

export function resetSearchMock(): void {
  seqCounter = 0;
  log = [];
  cancels = [];
  deliveries = [];
  latencies = new Map();
  defaultLatencyMs = 150;
}

export function getSearchLog(): SearchMockLogEntry[] {
  return log;
}

export function getSearchDeliveries(): SearchMockCancelEntry[] {
  return deliveries;
}

export function getSearchCancels(): SearchMockCancelEntry[] {
  return cancels;
}

export function setSearchLatency(q: string, ms: number): void {
  latencies.set(q, ms);
}

export function setDefaultSearchLatency(ms: number): void {
  defaultLatencyMs = ms;
}

export const mockSearchBackend: HttpInterceptorFn = (req, next) => {
  const url = req.url.split('?')[0];
  if (url !== '/api/search') {
    return next(req);
  }
  const q = req.params.get('q') ?? '';
  const latencyMs = latencies.get(q) ?? defaultLatencyMs;
  const entry: SearchMockLogEntry = {
    seq: ++seqCounter,
    time: new Date().toISOString(),
    q,
    latencyMs,
  };
  log.push(entry);
  return new Observable<HttpEvent<unknown>>((subscriber) => {
    let delivered = false;
    const timer = setTimeout(() => {
      delivered = true;
      deliveries.push({ seq: entry.seq, time: new Date().toISOString(), q });
      subscriber.next(new HttpResponse({ status: 200, body: buildResults(q) }));
      subscriber.complete();
    }, latencyMs);
    // teardown：请求被退订（switchMap 切换）时清定时器、登记取消、不投递回包
    return () => {
      clearTimeout(timer);
      if (!delivered) {
        cancels.push({ seq: entry.seq, time: new Date().toISOString(), q });
      }
    };
  });
};

function buildResults(q: string): Array<{ id: number; title: string }> {
  if (!q) {
    // 空关键字：mock 服务端选择忽略，返回空结果
    return [];
  }
  return [
    { id: 1, title: `结果:${q}#1` },
    { id: 2, title: `结果:${q}#2` },
  ];
}
