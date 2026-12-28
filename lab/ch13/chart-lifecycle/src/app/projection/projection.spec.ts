import { Component, contentChild, viewChild } from '@angular/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChildCardComponent } from './child-card';

// 实测补充件：清单 13-3 的 contentChild 行为实测（非清单文件），读数记 README。
// required 版的「渲染前读值抛错」在 chart-panel.lifecycle.spec.ts 探针中实测。
@Component({
  selector: 'app-card-shell-probe',
  template: '<ng-content />',
})
class CardShellProbe {
  readonly trace: string[] = [];
  // 非必需版本：渲染完成前读值为 undefined，渲染就绪后读到实例（时序实测对象）
  readonly card = contentChild(ChildCardComponent);
  // 对照：viewChild 查自身视图，投影内容不在其查询范围内
  readonly byHostView = viewChild(ChildCardComponent);

  constructor() {
    // 构造期即查询尚未就绪的时刻：非必需读值此刻应为 undefined
    this.trace.push(`constructor:card=${String(this.card())}`);
  }
}

@Component({
  imports: [CardShellProbe, ChildCardComponent],
  template: `<app-card-shell-probe><app-child-card /></app-card-shell-probe>`,
})
class ProjectionHost {
  readonly shell = viewChild.required(CardShellProbe);
}

describe('contentChild / viewChild 查询范围与时序实测', () => {
  let fixture: ComponentFixture<ProjectionHost>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ProjectionHost],
      providers: [provideZonelessChangeDetection()],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(ProjectionHost);
  });

  afterEach(() => {
    document.body.querySelectorAll('app-projection-host, ng-component').forEach((el) => el.remove());
    fixture.destroy();
  });

  it('渲染前 contentChild 读值为 undefined，渲染就绪后读到投影子组件实例', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    const shell = fixture.componentInstance.shell();
    // 时序：构造期（渲染前）读值为 undefined
    expect(shell.trace[0]).toBe('constructor:card=undefined');
    // 渲染就绪后：contentChild 读到投影进来的 ChildCardComponent 实例
    expect(shell.card()).toBeInstanceOf(ChildCardComponent);
    // 范围边界：同一元素，viewChild（查自身视图）查不到投影内容
    expect(shell.byHostView()).toBeUndefined();
  });
});
