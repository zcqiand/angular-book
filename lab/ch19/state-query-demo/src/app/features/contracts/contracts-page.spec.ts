import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../../core/interceptors/auth.interceptor';
import { errorInterceptor } from '../../core/interceptors/error.interceptor';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { ContractsPage } from './contracts-page';
import { Contract } from './contract.model';
import { FilterStore } from '../../state/filter.store';
import {
  mockBackendInterceptor,
  queueActions,
  requestLog,
  resetBackend,
  setBackendMode,
} from '../../mock/backend';

// 实测装配：mock 后端挂拦截器链最末（mock 短路 /api 不再向后透传，auth/error 必须排其前才能
// 让第 18 章错误映射作用于 mock 回执），链序=auth → error → mock。
// retry:false 仅影响失败样例的请求条数（TanStack 默认失败重试 3 次会污染日志）；
// 成功闭环的「POST 1 次、GET 重取 1 次」与 retry 无关，见 README 口径注记。
// 约定：每个用例先 resetBackend() 再 queueActions(...)，最后 setup()（setup 不再清日志，避免抹掉动作队列）。
function setup(): ComponentFixture<ContractsPage> {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(
        withInterceptors([authInterceptor, errorInterceptor, mockBackendInterceptor]),
      ),
      provideTanStackQuery(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      FilterStore,
    ],
  });
  const fixture = TestBed.createComponent(ContractsPage);
  fixture.detectChanges();
  return fixture;
}

async function until(fn: () => boolean, label = '条件未在超时内满足'): Promise<void> {
  await vi.waitFor(() => {
    if (!fn()) throw new Error(label);
  }, { timeout: 3000, interval: 10 });
}

describe('ContractsPage（清单 19-9/19-10 逐字）', () => {
  it('初始加载三态：isPending 先真，取回后 data 渲染列表（f04 主张）', async () => {
    resetBackend();
    queueActions('初始加载');
    const fixture = setup();
    const page = fixture.componentInstance;
    expect(page.contracts.isPending()).toBe(true);

    await until(() => page.contracts.isSuccess());
    fixture.detectChanges();
    expect(page.contracts.isPending()).toBe(false);
    expect(page.contracts.isError()).toBe(false);
    expect(page.contracts.data()!.length).toBe(2);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('ul li').length).toBe(2);
  });

  it('键依赖取数：筛选词变化触发新键 GET，旧键缓存保留（f04 主张）', async () => {
    resetBackend();
    queueActions('初始加载');
    const fixture = setup();
    const page = fixture.componentInstance;
    const qc = TestBed.inject(QueryClient);
    await until(() => page.contracts.isSuccess());
    expect(requestLog.length).toBe(1);
    expect(requestLog[0].path).toBe('/api/contracts?q=');

    queueActions('筛选词变化（键变更取数）');
    page.filter.setKeyword('甲');
    await until(() => requestLog.length === 2);
    expect(decodeURIComponent(requestLog[1].path)).toBe('/api/contracts?q=甲');
    await until(() => page.contracts.data()?.length === 1);
    fixture.detectChanges();
    expect(page.contracts.data()![0].name).toBe('合同甲');

    const staleKeyCache = qc.getQueryData<Contract[]>(['contracts', '']);
    expect(staleKeyCache).toEqual([
      { id: 1, name: '合同甲' },
      { id: 2, name: '合同乙' },
    ]);
  });

  it('闭环四拍：POST 1 次、成功回调失效带动列表 GET 重取 1 次（f05 主张，exec 指定实测项）', async () => {
    resetBackend();
    queueActions('初始加载');
    const fixture = setup();
    const page = fixture.componentInstance;
    await until(() => page.contracts.isSuccess());
    expect(requestLog.length).toBe(1);

    queueActions('表单提交（新增合同 POST）', '失效后列表重取');
    page.submit('合同丙');
    await until(() => requestLog.length === 3);
    expect(requestLog[1].method).toBe('POST');
    expect(requestLog[1].path).toBe('/api/contracts');
    expect(requestLog[1].status).toBe(200);
    expect(requestLog[1].action).toBe('表单提交（新增合同 POST）');
    expect(requestLog[2].method).toBe('GET');
    expect(requestLog[2].status).toBe(200);
    expect(requestLog[2].action).toBe('失效后列表重取');

    const posts = requestLog.filter((e) => e.method === 'POST');
    const gets = requestLog.filter((e) => e.method === 'GET');
    expect(posts.length).toBe(1);
    expect(gets.length).toBe(2);
    expect(gets[1].action).toBe('失效后列表重取');

    await until(() => page.contracts.data()?.some((c) => c.name === '合同丙') === true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('ul li').length).toBe(3);
    expect(page.addContract.isPending()).toBe(false);
  });

  it('POST 失败（fail_post 档）：onSuccess 不触发、列表不重取、保持原样', async () => {
    resetBackend();
    setBackendMode('fail_post');
    queueActions('初始加载');
    const fixture = setup();
    const page = fixture.componentInstance;
    await until(() => page.contracts.isSuccess());

    queueActions('表单提交（新增合同 POST，档位 fail_post）');
    page.submit('合同丙');
    await until(() => page.addContract.isError());
    expect(requestLog.length).toBe(2);
    expect(requestLog[1].method).toBe('POST');
    expect(requestLog[1].status).toBe(500);
    expect(requestLog.filter((e) => e.method === 'GET').length).toBe(1);
    expect(page.contracts.data()!.length).toBe(2);
    expect(page.contracts.data()!.some((c) => c.name === '合同丙')).toBe(false);
  });

  it('GET 失败（fail_get 档）：isError 分支渲染拦截器映射后的错误信息（f04 三态主张）', async () => {
    resetBackend();
    setBackendMode('fail_get');
    queueActions('初始加载（档位 fail_get）');
    const fixture = setup();
    const page = fixture.componentInstance;
    await until(() => page.contracts.isError());
    fixture.detectChanges();
    expect(requestLog[0].status).toBe(500);
    expect(page.contracts.error()!.message).toBe('服务暂不可用，请稍后重试');
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('p.error')?.textContent).toContain('服务暂不可用，请稍后重试');
  });
});
