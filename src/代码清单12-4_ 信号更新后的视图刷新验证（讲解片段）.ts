import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ListOnpush } from './list-onpush/list-onpush';

// 讲解片段：形态示例，实测用例以 lab/ch12 回执为准。
// 为什么用 TestBed：只有 createComponent 加 detectChanges 才走真实渲染管线，
// 直接 new 一个组件实例拿不到模板文本，断言无从谈起
describe('信号更新后的视图刷新验证', () => {
  it('信号写入后视图刷新：改值并触发检查，模板文本随之更新', () => {
    TestBed.configureTestingModule({ imports: [ListOnpush] });
    const fixture = TestBed.createComponent(ListOnpush);
    fixture.detectChanges(); // 首轮渲染：真实应用里由框架在启动时安排

    const before = fixture.nativeElement.textContent ?? '';
    expect(before).toContain('光学镜头');

    fixture.componentInstance.keyword.set('转子'); // 信号写入：显式通知
    fixture.detectChanges(); // 手动驱动一轮检查，作用与 ApplicationRef.tick() 相同
    const after = fixture.nativeElement.textContent ?? '';
    expect(after).toContain('离心转子');
    expect(after).not.toContain('光学镜头');
  });

  // 对照断言形态：输入引用未变时不重绘。渲染登记用标志位 stamp，
  // 具体实现留实测，实测用例以 lab/ch12 回执为准
  it('输入引用未变时不重绘', () => {
    TestBed.configureTestingModule({ imports: [EchoHost] });
    const fixture = TestBed.createComponent(EchoHost);
    fixture.detectChanges(); // 首轮渲染，stamp 显示 1
    expect(fixture.nativeElement.textContent).toContain('1');

    fixture.componentRef.setInput('keyword', '转子'); // 输入引用变化：应重绘
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('2');

    fixture.detectChanges(); // 输入引用未变的重复检查：OnPush 组件跳过重绘
    const text = fixture.nativeElement.textContent ?? '';
    expect(text).toContain('2');
    expect(text).not.toContain('3');
  });
});

// 对照用最小组件：OnPush 加信号输入，模板方法 stamp 在每次重渲染时递增读数，
// DOM 里的读数就是这个组件被重新渲染了几次的直接证据
@Component({
  selector: 'app-echo-host',
  template: '<p>{{ keyword() }}｜{{ stamp() }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class EchoHost {
  readonly keyword = input('');
  private renderCount = 0;

  stamp(): number {
    this.renderCount += 1;
    return this.renderCount;
  }
}