import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';

// 对照用最小组件：OnPush 加信号输入，模板方法 stamp 在每次重渲染时递增读数，
// DOM 里的读数就是这个组件被重新渲染了几次的直接证据（清单 12-4 形态的实测版）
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

describe('清单 12-4 用例 2 实测：输入引用未变时不重绘', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EchoHost],
    }).compileComponents();
  });

  it('首轮渲染 stamp=1；输入引用变化后重绘 stamp=2；输入引用未变的重复检查跳过重绘', () => {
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

  it('输入值相同的 setInput 不重绘（引用未变，OnPush 跳过）', () => {
    const fixture = TestBed.createComponent(EchoHost);
    fixture.detectChanges();
    fixture.componentRef.setInput('keyword', '转子');
    fixture.detectChanges();
    fixture.componentRef.setInput('keyword', '转子'); // 值相同：引用未变
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent ?? '';
    expect(text).not.toContain('3');
  });
});
