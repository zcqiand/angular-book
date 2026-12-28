import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';

// 核验件：清单 4-3（讲解片段）的逐字模板形态。
// 目的 = 核验 @if/@else 嵌套 @for/@empty 在 Angular v22 模板编译下的合法性（任务卡版本敏感核验项 1）。
// app-card 以 CardStub 替代真实卡片组件；核验件不参与 4.6 节页面结构，仅存于 spec。

@Component({
  selector: 'app-card',
  template: '<div class="card">{{ data().name }}</div>',
})
class CardStub {
  readonly data = input.required<{ id: number; name: string }>();
}

@Component({
  selector: 'app-control-flow-host',
  template: `
    @if (cards.length === 0) {
      <p>暂无数据</p>
    } @else {
      @for (card of cards; track card.id) {
        <app-card [data]="card" />
      } @empty {
        <p>列表为空</p>
      }
    }
  `,
  imports: [CardStub],
})
class ControlFlowHost {
  cards: { id: number; name: string }[] = [
    { id: 1, name: '光谱仪 A' },
    { id: 2, name: '离心机 B' },
  ];
}

describe('清单 4-3 内置控制流形态（v22 模板编译核验）', () => {
  it('@if/@else 嵌套 @for/@empty 编译通过，有数据时逐项渲染', () => {
    const fixture = TestBed.createComponent(ControlFlowHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('app-card .card').length).toBe(2);
    expect(el.textContent).toContain('光谱仪 A');
    expect(el.textContent).toContain('离心机 B');
    expect(el.textContent).not.toContain('暂无数据');
  });

  it('列表清空后走 @if 空态分支（初始空数组 fixture）', () => {
    // 实测注记：zoneless 下对已渲染视图做纯字段变更后 detectChanges 未重求值 @if
    // （普通字段非信号，不驱动变更检测），故空态以初始空数组 fixture 验证；
    // zoneless 下「事件驱动视图更新」的行为以真实浏览器 CDP 回执（_work/verify-render.mjs）为准。
    const fixture = TestBed.createComponent(ControlFlowHost);
    fixture.componentInstance.cards = [];
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('暂无数据');
    expect(el.querySelectorAll('app-card').length).toBe(0);
  });
});
