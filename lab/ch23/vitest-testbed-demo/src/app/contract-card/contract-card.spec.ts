import { describe, it, expect, beforeEach } from 'vitest';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type Contract, ContractCardComponent } from './contract-card';

// 字面量构造 mock：测试只关心卡片展示与输出，不依赖外部数据源
const mockContract: Contract = {
  id: 7,
  name: '年度运维合同',
  status: '履行中',
};

describe('ContractCardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ContractCardComponent],
      // 工程为 zoneless 口径：显式声明无 Zone 的变更检测，测试与应用运行时保持一致
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('渲染合同名称与状态', async () => {
    const fixture = TestBed.createComponent(ContractCardComponent);
    // 信号输入的正规喂数据入口：不走组件字段直接赋值
    fixture.componentRef.setInput('contract', mockContract);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('年度运维合同');
    expect(text).toContain('履行中');
  });

  it('点击按钮发射合同 id', async () => {
    const fixture = TestBed.createComponent(ContractCardComponent);
    fixture.componentRef.setInput('contract', mockContract);
    await fixture.whenStable();

    // 订阅收集发射值：output 的断言靠订阅，而非读组件内部状态
    const emitted: number[] = [];
    fixture.componentInstance.onSelect.subscribe((id) => emitted.push(id));

    // 走原生事件触发而非直接调用组件方法，模板上的点击绑定链一并得到验证
    const button = fixture.nativeElement.querySelector('button');
    button.dispatchEvent(new MouseEvent('click'));

    expect(emitted).toEqual([mockContract.id]);
  });

  it('输入更新驱动模板刷新', async () => {
    const fixture = TestBed.createComponent(ContractCardComponent);
    fixture.componentRef.setInput('contract', mockContract);
    await fixture.whenStable();

    // 同一个 fixture 换入第二个合同：信号输入变化是模板刷新的触发条件
    const nextContract: Contract = {
      id: 12,
      name: '数据服务合同',
      status: '已签署',
    };
    fixture.componentRef.setInput('contract', nextContract);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('数据服务合同');
    expect(text).toContain('已签署');
    expect(text).not.toContain('年度运维合同');
  });
});
