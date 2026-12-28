import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CdCounterService } from '../cd-counter.service';
import { ListJitter } from './list-jitter';

describe('ListJitter（改造前）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListJitter],
    }).compileComponents();
  });

  it('首渲染即执行 getter：检查计数为 1（每轮检查 getter 都执行）', async () => {
    const fixture = TestBed.createComponent(ListJitter);
    fixture.detectChanges();
    await Promise.resolve(); // 登记推迟到渲染后微任务（v22 渲染期写信号抛 NG0600）
    const cd = TestBed.inject(CdCounterService);
    expect(cd.count()).toBe(1);
  });

  it('无关 mousemove 逐次推高读数：每次事件安排一轮检查，getter 随每轮执行', async () => {
    const fixture = TestBed.createComponent(ListJitter);
    fixture.detectChanges();
    await Promise.resolve(); // 先让首渲染的登记落账，再归零起测
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    const section = fixture.nativeElement.querySelector('section');
    for (let i = 0; i < 5; i++) {
      section.dispatchEvent(new Event('mousemove'));
      await fixture.whenStable(); // 让调度器冲刷由事件安排的检查
    }
    expect(cd.count()).toBe(5);
  });

  it('zoneless 实测：无通知时手动检查轮次不抵达默认策略组件（读数不动）', async () => {
    const fixture = TestBed.createComponent(ListJitter);
    fixture.detectChanges();
    await Promise.resolve(); // 先让首渲染的登记落账，再归零起测
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    fixture.detectChanges();
    fixture.detectChanges();
    fixture.detectChanges();
    expect(cd.count()).toBe(0); // 对照 zone 应用「手动检查必查默认组件」：zoneless 下不成立
  });

  it('zoneless 实测：裸 ApplicationRef.tick() 无通知时不执行 getter', async () => {
    const fixture = TestBed.createComponent(ListJitter);
    fixture.detectChanges();
    await Promise.resolve(); // 先让首渲染的登记落账，再归零起测
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    TestBed.inject(ApplicationRef).tick();
    expect(cd.count()).toBe(0); // 检查轮次只抵达被标记待检查的组件
  });

  it('搜索输入后视图按 keyword 过滤：事件回调改普通字段，下一轮检查 getter 读到新值', async () => {
    const fixture = TestBed.createComponent(ListJitter);
    fixture.detectChanges();
    await Promise.resolve(); // 先让首渲染的登记落账，再归零起测
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '光学';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('光学镜头');
    expect(text).toContain('光学标尺');
    expect(text).not.toContain('离心转子');
    expect(cd.count()).toBe(1); // 输入事件这一轮检查 getter 执行一次
  });
});
