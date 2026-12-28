import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ItemList } from './item-list';
import { Item, MockDataService } from '../mock-data.service';

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 练习 2 的对照宿主：selected 换成普通 signal（无计算式），复现旧选中残留现象
@Component({ template: '', imports: [] })
class PlainSignalList {
  private readonly data = inject(MockDataService);

  readonly keyword = signal('');

  readonly items = toSignal(this.data.items$, { initialValue: [] as Item[] });

  readonly filtered = computed(() =>
    this.items().filter((item) => item.label.includes(this.keyword()))
  );

  readonly selected = signal<Item | null>(null);

  pick(item: Item): void {
    this.selected.set(item);
  }
}

// 练习 1 的镜像宿主：selected 换成清单 10-3 的 source/computation 显式形态，其余与 ItemList 相同
@Component({ template: '', imports: [] })
class KeepSelectedList {
  private readonly data = inject(MockDataService);

  readonly keyword = signal('');

  readonly items = toSignal(this.data.items$, { initialValue: [] as Item[] });

  readonly filtered = computed(() =>
    this.items().filter((item) => item.label.includes(this.keyword()))
  );

  readonly selected = linkedSignal({
    source: this.filtered,
    computation: (rows, previous): Item | null =>
      rows.find((row) => row.id === previous?.value?.id) ?? rows[0] ?? null,
  });

  pick(item: Item): void {
    this.selected.set(item);
  }
}

async function loadedList(): Promise<{ fixture: ReturnType<typeof TestBed.createComponent<ItemList>>; comp: ItemList; el: HTMLElement }> {
  const fixture = TestBed.createComponent(ItemList);
  const comp = fixture.componentInstance;
  const el: HTMLElement = fixture.nativeElement;
  fixture.detectChanges(); // 初值阶段：items 为 []，面板无选中项
  await waitMs(400); // 越过 300ms 延迟，数据到达
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, comp, el };
}

describe('ItemList（筛选重置行为矩阵，正文 10.7 节四步）', () => {
  it('四步矩阵：空 keyword 4 条 → set 选显微镜载台 → 键入「光学」自动回光学镜头 → 清空恢复', async () => {
    const { fixture, comp, el } = await loadedList();

    // 第 1 步：keyword 为空，列表 4 条，面板显示结果第一项「光学镜头」（计算式初值）
    expect(comp.keyword()).toBe('');
    expect(comp.filtered().length).toBe(4);
    expect(comp.selected()?.label).toBe('光学镜头');
    expect(el.querySelectorAll('ul li').length).toBe(4);
    expect(el.textContent).toContain('当前选中：光学镜头（12 分）');

    // 第 2 步：点「显微镜载台」，面板随 set 切换
    const stage = comp.filtered().find((row) => row.label === '显微镜载台');
    expect(stage).toBeDefined();
    comp.pick(stage as Item);
    fixture.detectChanges();
    expect(comp.selected()?.label).toBe('显微镜载台');
    expect(el.textContent).toContain('当前选中：显微镜载台（15 分）');

    // 第 3 步：keyword 键入「光学」，列表收窄 2 条，面板自动回「光学镜头」，不残留旧选中
    comp.keyword.set('光学');
    fixture.detectChanges();
    expect(comp.filtered().map((row) => row.label)).toEqual(['光学镜头', '光学标尺']);
    expect(comp.selected()?.label).toBe('光学镜头');
    expect(el.textContent).not.toContain('显微镜载台（15 分）');
    expect(el.textContent).toContain('当前选中：光学镜头（12 分）');

    // 第 4 步：清空 keyword，列表恢复 4 条，面板仍为「光学镜头」
    comp.keyword.set('');
    fixture.detectChanges();
    expect(comp.filtered().length).toBe(4);
    expect(comp.selected()?.label).toBe('光学镜头');
    expect(el.textContent).toContain('当前选中：光学镜头（12 分）');

    fixture.destroy();
  });

  it('事件处理无补偿代码：模板输入框输入与 pick 之外，selected 无第三条写入通道', async () => {
    const { fixture, comp, el } = await loadedList();

    // 模板口径（第 6 章）：#input + input.value 触发 keyword.set
    const input = el.querySelector('input') as HTMLInputElement;
    input.value = '光学';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(comp.keyword()).toBe('光学');
    expect(comp.selected()?.label).toBe('光学镜头'); // 重置来自计算式，非事件处理
    fixture.destroy();
  });

  it('对照（练习 2 口径）：selected 为普通 signal 时，键入「光学」后旧选中残留', async () => {
    const fixture = TestBed.createComponent(PlainSignalList);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    await waitMs(400);

    comp.pick(comp.filtered().find((row) => row.label === '显微镜载台') as Item);
    expect(comp.selected()?.label).toBe('显微镜载台');

    comp.keyword.set('光学'); // 列表收窄，普通 signal 无计算式，不随源重置
    expect(comp.filtered().map((row) => row.label)).toEqual(['光学镜头', '光学标尺']);
    expect(comp.selected()?.label).toBe('显微镜载台'); // 残留：已不在结果列表里
    fixture.destroy();
  });
});

describe('toSignal 桥接订阅生命周期（正文 10.7 节两步）', () => {
  it('第 1 步：打开页面约 300ms 内 items() 为初值 []，数据到达后 4 条（前后信号值实录）', async () => {
    const fixture = TestBed.createComponent(ItemList);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    // 数据到达前：信号值 = initialValue 指定的 []
    expect(comp.items()).toEqual([]);
    await waitMs(100);
    expect(comp.items()).toEqual([]); // 100ms 时仍未到达（<300ms 延迟）
    await waitMs(250); // 累计约 350ms
    expect(comp.items().length).toBe(4); // 数据到达
    expect(comp.items().map((row) => row.label)).toEqual([
      '光学镜头',
      '离心转子',
      '显微镜载台',
      '光学标尺',
    ]);
    fixture.destroy();
  });

  it('第 2 步：离开页面订阅随组件销毁自动取消——销毁后数据到达不再投递', async () => {
    const fixture = TestBed.createComponent(ItemList);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    fixture.destroy(); // 在 300ms 延迟窗口内离开页面
    await waitMs(400); // 数据本应到达的时刻
    expect(comp.items()).toEqual([]); // 订阅已随销毁取消，信号停在初值
  });
});

describe('linkedSignal source/computation 显式形态（练习 1，清单 10-3）', () => {
  async function loadedKeep(): Promise<{
    fixture: ReturnType<typeof TestBed.createComponent<KeepSelectedList>>;
    comp: KeepSelectedList;
  }> {
    const fixture = TestBed.createComponent(KeepSelectedList);
    const comp = fixture.componentInstance;
    fixture.detectChanges();
    await waitMs(400);
    return { fixture, comp };
  }

  it('保留分支：上次选中仍在新结果里时被保留（keyword 改为「转」）', async () => {
    const { fixture, comp } = await loadedKeep();

    const rotor = comp.filtered().find((row) => row.label === '离心转子');
    comp.pick(rotor as Item);
    expect(comp.selected()?.label).toBe('离心转子');

    comp.keyword.set('转'); // 新结果仍含「离心转子」
    expect(comp.filtered().map((row) => row.label)).toEqual(['离心转子']);
    expect(comp.selected()?.label).toBe('离心转子'); // previous?.value?.id 命中，保留

    fixture.destroy();
  });

  it('回退分支：上次选中不在新结果里时回退到结果第一项（keyword 改为「标尺」）', async () => {
    const { fixture, comp } = await loadedKeep();

    const rotor = comp.filtered().find((row) => row.label === '离心转子');
    comp.pick(rotor as Item);

    comp.keyword.set('标尺'); // 新结果不含「离心转子」
    expect(comp.filtered().map((row) => row.label)).toEqual(['光学标尺']);
    expect(comp.selected()?.label).toBe('光学标尺'); // 回退默认

    fixture.destroy();
  });

  it('练习 1 原步骤实录：pick 离心转子后 keyword 空→「光学」→空，再改「标尺」', async () => {
    const { fixture, comp } = await loadedKeep();

    comp.pick(comp.filtered().find((row) => row.label === '离心转子') as Item);
    expect(comp.selected()?.label).toBe('离心转子');

    comp.keyword.set('光学'); // 「离心转子」不在结果中 → 回退到第一项
    expect(comp.selected()?.label).toBe('光学镜头');

    comp.keyword.set(''); // 「离心转子」回到结果，但 previous 已是光学镜头 → 保留光学镜头
    expect(comp.selected()?.label).toBe('光学镜头');

    comp.keyword.set('标尺'); // 光学镜头不在结果中 → 回退
    expect(comp.selected()?.label).toBe('光学标尺');

    fixture.destroy();
  });

  it('空结果分支：结果为空时 selected 回退到 null，面板隐藏', async () => {
    const { fixture, comp, el } = await loadedList();

    comp.keyword.set('不存在的词');
    fixture.detectChanges();
    expect(comp.filtered().length).toBe(0);
    expect(comp.selected()).toBeNull();
    expect(el.textContent).toContain('没有匹配的条目');
    expect(el.textContent).not.toContain('当前选中');

    fixture.destroy();
  });
});
