import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { httpResource } from '@angular/common/http';
import { AppError } from '../../core/interceptors/error.interceptor';
import { appConfig } from '../../app.config';
import {
  MockTier,
  mockCancels,
  mockLog,
  releaseHold,
  resetMockState,
  setMockTier,
} from '../../core/interceptors/mock-backend.interceptor';
import { Contract } from './contract.model';
import { ContractsPageBuild } from './contracts-page.build';

// httpResource 四态实测（MANIFEST 实测清单第 2/3/4/6/7 条）：
// eager 立即发出、defaultValue 加载前返回初始值、依赖变化自动取消改发、
// error 态 hasValue()=false 且 value() 运行时抛错、reload 重试成功/再败两路
@Component({ template: '', imports: [] })
class ProbePage {
  readonly targetId = signal(1);
  contracts = httpResource<Contract[]>(() => '/api/contracts?id=' + this.targetId(), { defaultValue: [] });
}

@Component({ template: '', imports: [] })
class ProbeMissing {
  contracts = httpResource<Contract[]>(() => '/api/contracts/999', { defaultValue: [] });
}

function setup(): void {
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, provideZonelessChangeDetection()],
  });
}

async function createProbe(): Promise<{ fixture: ComponentFixture<ProbePage>; probe: ProbePage }> {
  const fixture = TestBed.createComponent(ProbePage);
  const probe = fixture.componentInstance;
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, probe };
}

describe('httpResource 四态（appConfig 全拦截器链）', () => {
  beforeEach(() => {
    resetMockState();
    setup();
  });

  afterEach(() => {
    resetMockState();
  });

  it('eager：组件创建即请求，无须订阅动作', async () => {
    setMockTier('200');
    const { fixture } = await createProbe();
    expect(mockLog.length).toBe(1);
    expect(mockLog[0].method).toBe('GET');
    expect(mockLog[0].url).toBe('/api/contracts?id=1');
    // 鉴权拦截器在 mock 上游：mock 收到的请求已带 Authorization 头
    expect(mockLog[0].hadAuthHeader).toBe(true);
    fixture.destroy();
  });

  it('defaultValue：加载完成前 value() 返回初始值 []，isLoading 进场', async () => {
    setMockTier('hold');
    const fixture = TestBed.createComponent(ProbePage);
    fixture.detectChanges();
    const probe = fixture.componentInstance;
    expect(probe.contracts.isLoading()).toBe(true);
    expect(probe.contracts.value()).toEqual([]);
    expect(mockLog.length).toBe(1);
    fixture.destroy();
  });

  it('200 回执：value() 更新、isLoading 退场、hasValue() 为真', async () => {
    setMockTier('hold');
    const fixture = TestBed.createComponent(ProbePage);
    fixture.detectChanges();
    expect(releaseHold()).toBe(true);
    await fixture.whenStable();
    const probe = fixture.componentInstance;
    expect(probe.contracts.isLoading()).toBe(false);
    expect(probe.contracts.value().length).toBe(3);
    expect(probe.contracts.hasValue()).toBe(true);
    expect(probe.contracts.error()).toBeUndefined();
    fixture.destroy();
  });

  it('500 档：AppError 原样进入 error() 信号（运行时实态），message/retryable 可读', async () => {
    setMockTier('500');
    const { probe } = await createProbe();
    const err = probe.contracts.error() as unknown as AppError;
    expect(err).toBeDefined();
    expect(err.status).toBe(500);
    expect(err.message).toBe('服务暂不可用，请稍后重试');
    expect(err.retryable).toBe(true);
    expect(probe.contracts.isLoading()).toBe(false);
  });

  it('hasValue() 守卫：error 态 hasValue()=false，value() 运行时抛错（defaultValue 不豁免）', async () => {
    setMockTier('500');
    const { probe } = await createProbe();
    expect(probe.contracts.hasValue()).toBe(false);
    expect(() => probe.contracts.value()).toThrow();
  });

  it('0 档（断网档）：status 0 与 5xx 分属两档，文案指向检查连接', async () => {
    setMockTier('0');
    const { probe } = await createProbe();
    const err = probe.contracts.error() as unknown as AppError;
    expect(err.status).toBe(0);
    expect(err.message).toBe('网络不可达，请检查连接后重试');
    expect(err.retryable).toBe(true);
  });

  it('404 档：不存在的合同 id 触发（/api/contracts/999）', async () => {
    const fixture = TestBed.createComponent(ProbeMissing);
    fixture.detectChanges();
    await fixture.whenStable();
    const err = fixture.componentInstance.contracts.error() as unknown as AppError;
    expect(err.status).toBe(404);
    expect(err.message).toBe('请求的资源不存在，请刷新后重试');
    expect(err.retryable).toBe(true);
    fixture.destroy();
  });

  it('401 档：retryable=false，不驱动重试按钮', async () => {
    setMockTier('401');
    const { probe } = await createProbe();
    const err = probe.contracts.error() as unknown as AppError;
    expect(err.message).toBe('登录已过期，请重新登录');
    expect(err.retryable).toBe(false);
  });

  it('reload() 重试：按原请求重发，成功后 value() 更新、错误态退场', async () => {
    setMockTier('500');
    const { fixture, probe } = await createProbe();
    expect(probe.contracts.error()).toBeDefined();
    setMockTier('200');
    expect(probe.contracts.reload()).toBe(true);
    await fixture.whenStable();
    expect(probe.contracts.error()).toBeUndefined();
    expect(probe.contracts.value().length).toBe(3);
    // 成功与首次失败各对应一条 mock 回执
    expect(mockLog.map((e) => e.tier)).toEqual(['500', '200']);
    expect(mockLog[1].url).toBe('/api/contracts?id=1');
  });

  it('重试再次失败：错误态刷新为最新回执（第二次失败对应一条 mock 回执）', async () => {
    setMockTier('500');
    const { fixture, probe } = await createProbe();
    setMockTier('200');
    probe.contracts.reload();
    await fixture.whenStable();
    setMockTier('500');
    probe.contracts.reload();
    await fixture.whenStable();
    const err = probe.contracts.error() as unknown as AppError;
    expect(err.message).toBe('服务暂不可用，请稍后重试');
    expect(mockLog.map((e) => e.tier)).toEqual(['500', '200', '500']);
  });

  it('依赖信号变化：旧请求自动取消、改发新请求（hold 档下旧请求未收回执）', async () => {
    setMockTier('hold');
    const fixture = TestBed.createComponent(ProbePage);
    fixture.detectChanges();
    expect(mockLog.length).toBe(1);
    expect(mockCancels.length).toBe(0);
    fixture.componentInstance.targetId.set(2);
    fixture.detectChanges();
    // 旧请求在收到回执前被取消，新请求已按新参数发出
    expect(mockCancels).toEqual(['/api/contracts?id=1']);
    expect(mockLog.length).toBe(2);
    expect(mockLog[1].url).toBe('/api/contracts?id=2');
    expect(releaseHold()).toBe(true);
    await fixture.whenStable();
    expect(fixture.componentInstance.contracts.value().length).toBe(3);
    fixture.destroy();
  });
});

describe('ContractsPageBuild 三件套渲染（分支次序：先错误、再空态、最后列表）', () => {
  beforeEach(() => {
    resetMockState();
    setup();
  });

  afterEach(() => {
    document.body.querySelectorAll('app-contracts-page-build').forEach((el) => el.remove());
    resetMockState();
  });

  async function renderBuild(tier: MockTier): Promise<FixtureBox> {
    setMockTier(tier);
    const fixture = TestBed.createComponent(ContractsPageBuild);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, cmp: fixture.componentInstance };
  }

  interface FixtureBox {
    fixture: ComponentFixture<ContractsPageBuild>;
    el: HTMLElement;
    cmp: ContractsPageBuild;
  }

  it('错误态：展示映射文案 + retryable 驱动重试按钮（500）', async () => {
    const { el, fixture } = await renderBuild('500');
    const box = el.querySelector('.error-box') as HTMLElement;
    expect(box.textContent).toContain('服务暂不可用，请稍后重试');
    const button = box.querySelector('button');
    expect(button).not.toBeNull();
    // 点击重试按原请求重发
    setMockTier('200');
    button?.click();
    await fixture.whenStable();
    expect(mockLog.length).toBe(2);
    expect(el.querySelector('ul li')).not.toBeNull();
  });

  it('错误态：401 retryable=false，不出现重试按钮', async () => {
    const { el } = await renderBuild('401');
    expect(el.querySelector('.error-box')).not.toBeNull();
    expect(el.querySelector('.error-box button')).toBeNull();
  });

  it('正常列表：三条合同记录', async () => {
    const { el } = await renderBuild('200');
    expect(el.querySelectorAll('ul li').length).toBe(3);
    expect(el.querySelector('.error-box')).toBeNull();
    expect(el.querySelector('.empty')).toBeNull();
  });

  it('空态与错误态区分：value 置空出空态、置回出列表（「没有数据」≠「取数据失败」）', async () => {
    const { el, cmp, fixture } = await renderBuild('200');
    cmp.contracts.value.set([]);
    await fixture.whenStable();
    expect(el.querySelector('.empty')?.textContent).toContain('暂无合同记录');
    expect(el.querySelector('.error-box')).toBeNull();
    cmp.contracts.value.set([{ id: 1, name: '合同甲', amount: 1 }]);
    await fixture.whenStable();
    expect(el.querySelectorAll('ul li').length).toBe(1);
    expect(el.querySelector('.empty')).toBeNull();
  });
});
