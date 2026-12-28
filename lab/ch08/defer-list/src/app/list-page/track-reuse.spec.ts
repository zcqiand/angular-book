import { describe, expect, it } from 'vitest';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

interface Row {
  id: number;
  name: string;
}

// 与正文 8.4 节同构的最小列表：仅 track 表达式不同，其余一致。
// rows 用 signal 承载：zoneless 测试环境里 signal 是 CD 的驱动源（正文口径为普通数组 + 事件驱动，此处仅影响测试环境中的刷新时机，不影响 @for 的 track 语义）。
@Component({
  template: `@for (row of rows(); track row.id) { <p class="row">{{ row.name }}</p> }`,
})
class TrackIdList {
  rows = signal<Row[]>([
    { id: 1, name: 'A' },
    { id: 2, name: 'B' },
    { id: 3, name: 'C' },
  ]);
}

@Component({
  template: `@for (row of rows(); track $index) { <p class="row">{{ row.name }}</p> }`,
})
class TrackIndexList {
  rows = signal<Row[]>([
    { id: 1, name: 'A' },
    { id: 2, name: 'B' },
    { id: 3, name: 'C' },
  ]);
}

// 中间插入 X(id=99)：rows 变为 A、X、B、C
function rowsAfterInsert(): Row[] {
  return [
    { id: 1, name: 'A' },
    { id: 99, name: 'X' },
    { id: 2, name: 'B' },
    { id: 3, name: 'C' },
  ];
}

// 给当前 DOM 节点打身份标记（data-origin=渲染内容），复用行为即由此标记追踪
function markNodes(el: HTMLElement): void {
  el.querySelectorAll('p.row').forEach((node) => {
    node.setAttribute('data-origin', node.textContent ?? '');
  });
}

describe('track row.id vs track $index（中间插入一条后的视图复用对比）', () => {
  it('track row.id：原节点全部复用，B 的节点仍显示 B，仅新增 1 个节点', () => {
    const fixture = TestBed.createComponent(TrackIdList);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    markNodes(el);

    fixture.componentInstance.rows.set(rowsAfterInsert());
    fixture.detectChanges();

    const nodes = el.querySelectorAll('p.row');
    expect(nodes.length).toBe(4); // DOM 节点计数：3 复用 + 1 新建
    const nodeB = el.querySelector('p.row[data-origin="B"]');
    expect(nodeB?.textContent).toBe('B'); // 身份键=数据 id：B 的节点没有错位
    expect(el.querySelector('p.row[data-origin="A"]')?.textContent).toBe('A');
    expect(el.querySelector('p.row[data-origin="C"]')?.textContent).toBe('C');
    expect(nodes[1].textContent).toBe('X'); // 新节点渲染插入项
  });

  it('track $index：原节点仍全部复用，但 B 的节点改显 X（内容按位置错位）', () => {
    const fixture = TestBed.createComponent(TrackIndexList);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    markNodes(el);

    fixture.componentInstance.rows.set(rowsAfterInsert());
    fixture.detectChanges();

    const nodes = el.querySelectorAll('p.row');
    expect(nodes.length).toBe(4); // DOM 节点计数同为 4：复用开销相同
    const nodeB = el.querySelector('p.row[data-origin="B"]');
    expect(nodeB?.textContent).toBe('X'); // 身份键=位置：原 B 的节点被拿来渲染 X
    expect(el.querySelector('p.row[data-origin="C"]')?.textContent).toBe('B');
    expect(nodes[3].textContent).toBe('C'); // 尾节点新建渲染 C
  });
});
