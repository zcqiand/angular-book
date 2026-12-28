import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CdCounterService } from '../cd-counter.service';
import { ListOnpush } from './list-onpush';

describe('ListOnpush（改造后）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListOnpush],
    }).compileComponents();
  });

  it('清单 12-4 用例 1 实测：信号写入后视图刷新，模板文本随之更新', () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges(); // 首轮渲染：真实应用里由框架在启动时安排

    const before = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(before).toContain('光学镜头');

    fixture.componentInstance.keyword.set('转子'); // 信号写入：显式通知
    fixture.detectChanges(); // 手动驱动一轮检查，作用与 ApplicationRef.tick() 相同
    const after = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(after).toContain('离心转子');
    expect(after).not.toContain('光学镜头');
  });

  it('首渲染读数 0：computed 派生不在首轮渲染时推高计数（对照改造前 getter 首渲染即 +1）', () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges();
    const cd = TestBed.inject(CdCounterService);
    expect(cd.count()).toBe(0);
  });

  it('无关 mousemove 不推高读数：多次事件与多轮检查读数不动（条件清单「不触发」侧实测）', async () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges();
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    const section = fixture.nativeElement.querySelector('section');
    for (let i = 0; i < 10; i++) {
      section.dispatchEvent(new Event('mousemove'));
      await fixture.whenStable();
      fixture.detectChanges();
    }
    expect(cd.count()).toBe(0);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('检查计数：0');
  });

  it('条件 2：模板事件监听（input）执行回调并安排检查——读数 +1 且视图刷新', async () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges();
    const cd = TestBed.inject(CdCounterService);
    cd.reset();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '光学';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('光学镜头');
    expect(text).not.toContain('离心转子');
    expect(cd.count()).toBe(1);
  });

  it('裸 ApplicationRef.tick() 对 OnPush 组件无变化时跳过：读数不动', () => {
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges();
    const cd = TestBed.inject(CdCounterService);
    cd.reset();
    TestBed.inject(ApplicationRef).tick();
    expect(cd.count()).toBe(0);
  });
});
