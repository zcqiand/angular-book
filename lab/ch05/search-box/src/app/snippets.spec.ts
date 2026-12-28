import { Component, computed, input, model, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';

// 核验件：清单 5-1..5-4（讲解片段）的逐字声明形态。
// 目的 = 核验 input transform、computed 派生、output 负载、model set/update
// 在 Angular v22 编译下的合法性（任务卡版本敏感核验项 2）。
// 核验件不参与 5.6 节工程结构，仅存于 spec。

interface SearchItem {
  id: number;
  label: string;
}

@Component({
  selector: 'app-snippets-host',
  template: '',
})
class SnippetsHost {
  // 清单 5-1：三种声明形态
  readonly keyword = input.required<string>(); // 必填：父组件不传时编译报错
  readonly pageSize = input(10); // 默认值：父组件不传时取 10
  readonly query = input('', { transform: (v: string) => v.trim() }); // 转换：写入前先去掉首尾空格

  // 清单 5-2：由输入派生只读值
  readonly lowered = computed(() => this.keyword().toLowerCase());

  // 清单 5-3：output 事件声明与发射
  readonly picked = output<SearchItem>();

  pick(item: SearchItem): void {
    this.picked.emit(item);
  }

  // 清单 5-4：model 读写与更新
  readonly value = model<string>('');

  clear(): void {
    this.value.set('');
  }

  append(tag: string): void {
    this.value.update((v) => (v ? v + ' ' + tag : tag));
  }
}

describe('清单 5-1..5-4 讲解片段（v22 编译核验）', () => {
  it('input 三形态编译通过：required / 默认值 / transform', () => {
    const fixture = TestBed.createComponent(SnippetsHost);
    fixture.componentRef.setInput('keyword', ' Laser ');
    fixture.componentRef.setInput('query', '  beam  ');
    expect(fixture.componentInstance.pageSize()).toBe(10);
    expect(fixture.componentInstance.lowered()).toBe(' laser ');
    expect(fixture.componentInstance.query()).toBe('beam');
  });

  it('output 事件负载带类型回传（清单 5-3）', () => {
    const fixture = TestBed.createComponent(SnippetsHost);
    fixture.detectChanges();
    let payload: SearchItem | null = null;
    fixture.componentInstance.picked.subscribe((item) => {
      payload = item;
    });
    fixture.componentInstance.pick({ id: 1, label: '光谱仪' });
    expect(payload).toEqual({ id: 1, label: '光谱仪' });
  });

  it('model set 直接写入与 update 按当前值计算（清单 5-4）', () => {
    const fixture = TestBed.createComponent(SnippetsHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    host.append('a'); // 空值时另起
    expect(host.value()).toBe('a');
    host.append('b'); // 有值时拼接
    expect(host.value()).toBe('a b');
    host.clear(); // set 直接写入
    expect(host.value()).toBe('');
  });
});
