import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  HttpEvent,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  injectMutation,
  injectQuery,
  provideTanStackQuery,
  QueryClient,
} from '@tanstack/angular-query';
import { concatMap, Observable, timer } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Contract, CreateContract } from './contract.model';
import { authInterceptor } from '../../core/interceptors/auth.interceptor';
import { errorInterceptor } from '../../core/interceptors/error.interceptor';
import {
  mockBackendInterceptor,
  queueActions,
  requestLog,
  resetBackend,
  setBackendMode,
} from '../../mock/backend';

// holdMs > 0 时让 /api 请求整体延迟发出（拦截器链 hold → auth → error → mock：
// hold 延迟下游整链的订阅，因此 mock 的日志登记与回执都在延迟窗之后），
// 制造在途窗口，便于确定性地观测乐观更新的「闪现」。
let holdMs = 0;
export function setHold(ms: number): void {
  holdMs = ms;
}

const holdInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith('/api') && holdMs > 0) {
    return timer(holdMs).pipe(concatMap(() => next(req)));
  }
  return next(req);
};

// 清单 19-6 的宿主：查询键取裸键 ['contracts']，与骨架的缓存直写键一致（键位差异见回执 D 项）。
@Component({ selector: 'app-optimistic-host', template: '', imports: [] })
class OptimisticHost {
  private readonly http = inject(HttpClient);
  readonly queryClient = inject(QueryClient);

  readonly list = injectQuery(() => ({
    queryKey: ['contracts'],
    queryFn: () => firstValueFrom(this.http.get<Contract[]>('/api/contracts')),
  }));

  // 清单 19-6 语义落位（this 上下文按类成员落位）。两处与清单 19-6 逐字形态的差异，
  // 均为编译期必需的最小修复，诊断原文记 README（D 项）：
  // 1) injectMutation 全系版本只收 optionsFn 工厂（直传对象 TS2353）；
  // 2) 乐观直写把无 id 的 CreateContract 塞进 Contract[] 缓存为 TS2345，显式断言落位，运行时行为不变。
  readonly addContract = injectMutation(() => ({
    mutationFn: (dto: CreateContract) =>
      firstValueFrom(this.http.post<Contract>('/api/contracts', dto)),
    onMutate: async (dto: CreateContract) => {
      await this.queryClient.cancelQueries({ queryKey: ['contracts'] });
      const previous = this.queryClient.getQueryData<Contract[]>(['contracts']);
      this.queryClient.setQueryData<Contract[]>(['contracts'], (old: Contract[] | undefined) =>
        old ? [...old, dto as Contract] : [dto as Contract],
      );
      return { previous };
    },
    onError: (_err: unknown, _dto: CreateContract, ctx: { previous?: Contract[] } | undefined) =>
      this.queryClient.setQueryData(['contracts'], ctx?.previous ?? []),
    onSettled: () => this.queryClient.invalidateQueries({ queryKey: ['contracts'] }),
  }));
}

function setup(): { host: OptimisticHost; fixture: ComponentFixture<OptimisticHost> } {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(
        withInterceptors([holdInterceptor, authInterceptor, errorInterceptor, mockBackendInterceptor]),
      ),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
    ],
  });
  const fixture = TestBed.createComponent(OptimisticHost);
  fixture.detectChanges();
  return { host: fixture.componentInstance, fixture };
}

async function until(fn: () => boolean, label = '条件未在超时内满足'): Promise<void> {
  await vi.waitFor(() => {
    if (!fn()) throw new Error(label);
  }, { timeout: 3000, interval: 10 });
}

describe('乐观更新钩子（清单 19-6，f06 主张）', () => {
  beforeEach(() => {
    resetBackend();
    setHold(0);
  });

  it('成功路径：onMutate 直写缓存先于 POST 回执（同拍闪现），onSettled 失效带动重取', async () => {
    setHold(120);
    queueActions('初始加载', '表单提交（乐观直写后 POST）', '失效后列表重取');
    const { host, fixture } = setup();
    await until(() => host.list.isSuccess());
    expect(host.list.data()!.length).toBe(2);

    host.addContract.mutate({ name: '合同丙' });
    await until(() => host.list.data()?.length === 3);
    expect(requestLog.length).toBe(1);
    expect(host.addContract.isPending()).toBe(true);

    await until(() => requestLog.length === 3);
    expect(requestLog[1].method).toBe('POST');
    expect(requestLog[1].action).toBe('表单提交（乐观直写后 POST）');
    expect(requestLog[2].method).toBe('GET');
    expect(requestLog[2].action).toBe('失效后列表重取');
    await until(() => host.list.fetchStatus() === 'idle' && host.addContract.isPending() === false);
    fixture.detectChanges();
    expect(host.list.data()!.length).toBe(3);
    expect(host.list.data()!.some((c) => c.name === '合同丙')).toBe(true);
  });

  it('失败路径：条目闪现又消失，onError 快照回滚，onSettled 照常失效重取', async () => {
    setBackendMode('fail_post');
    setHold(120);
    queueActions('初始加载', '表单提交（乐观直写后 POST，档位 fail_post）', '失效后列表重取');
    const { host, fixture } = setup();
    await until(() => host.list.isSuccess());
    expect(host.list.data()!.length).toBe(2);

    host.addContract.mutate({ name: '合同丙' });
    await until(() => host.list.data()?.length === 3);
    expect(requestLog.length).toBe(1);
    expect(host.addContract.isPending()).toBe(true);

    await until(() => host.addContract.isError());
    expect(host.list.data()!.length).toBe(2);
    expect(host.list.data()!.some((c) => c.name === '合同丙')).toBe(false);

    await until(() => requestLog.length === 3);
    expect(requestLog[1].status).toBe(500);
    expect(requestLog[2].method).toBe('GET');
    expect(requestLog[2].action).toBe('失效后列表重取');
    await until(() => host.list.fetchStatus() === 'idle');
    fixture.detectChanges();
    expect(host.list.data()!.length).toBe(2);
  });

  it('cancelQueries：onMutate 先取消在途查询再快照；mock 层被取消的请求仍完成回执（缓存层取消与 HTTP 层分离）', async () => {
    setHold(200);
    queueActions('初始加载', '手动 refetch（将在途）', '表单提交（乐观直写后 POST）', '失效后列表重取');
    const { host } = setup();
    await until(() => host.list.isSuccess());
    expect(requestLog.length).toBe(1);

    const inFlight = host.list.refetch();
    await until(() => host.list.fetchStatus() === 'fetching');
    host.addContract.mutate({ name: '合同丙' });
    await until(() => host.list.data()?.length === 3);
    expect(host.list.fetchStatus()).toBe('idle');
    await inFlight?.catch?.(() => undefined);

    await until(() => requestLog.length === 4);
    expect(requestLog[1].method).toBe('GET');
    expect(requestLog[2].method).toBe('POST');
    expect(requestLog[3].method).toBe('GET');
    expect(requestLog.filter((e) => e.method === 'GET').length).toBe(3);
    await until(() => host.list.fetchStatus() === 'idle');
    expect(host.list.data()!.length).toBe(3);
    expect(host.list.data()!.some((c) => c.name === '合同丙')).toBe(true);
  });
});
