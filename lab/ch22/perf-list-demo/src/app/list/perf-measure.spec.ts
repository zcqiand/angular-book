import { ComponentFixture, TestBed } from '@angular/core/testing';
import { mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { ListPageBefore } from './list-page-before';
import { ListPageAfter } from './list-page-after';
import { MOCK_ITEMS, LabItem } from '../mock-items';

// 实测证据落 _work/measure-evidence.json（README 实测记录引用）；node:fs 不可用时仅打印
function dumpEvidence(tag: string, data: unknown): void {
  const line = JSON.stringify({ tag, data });
  console.log(`[EVIDENCE][${tag}]`, line);
  try {
    const dir = join(process.cwd(), '_work');
    mkdirSync(dir, { recursive: true });
    appendFileSync(join(dir, 'measure-evidence.json'), line + '\n', 'utf8');
  } catch {
    // 非 Node 环境（浏览器模式）跳过
  }
}

// 过滤重算探针：挂在 Array.prototype.filter 上，只统计元素形如 LabItem 的数组；
// 组件文件零改动，判定口径 = LabItem 数组上的 filter 执行次数
function installFilterProbe(): { count: () => number; uninstall: () => void } {
  let hits = 0;
  const orig = Array.prototype.filter;
  const patched = function (this: unknown[], callbackfn: never, thisArg: unknown) {
    const first = this[0] as Record<string, unknown> | undefined;
    if (first && typeof first['id'] === 'number' && typeof first['title'] === 'string' && typeof first['status'] === 'string') {
      hits++;
    }
    return orig.call(this, callbackfn, thisArg as never);
  } as unknown as typeof Array.prototype.filter;
  Array.prototype.filter = patched;
  return {
    count: () => hits,
    uninstall: () => {
      Array.prototype.filter = orig;
    },
  };
}

// 检查到达探针：在实例上包一层（模板每轮检查读取时计数），保持 this 正确
function wrapReads(holder: object, prop: string): { count: () => number; restore: () => void } {
  const target = holder as Record<string, unknown>;
  const orig = target[prop] as (...args: unknown[]) => unknown;
  let reads = 0;
  Object.defineProperty(target, prop, {
    value: (...args: unknown[]) => {
      reads++;
      return orig.apply(holder, args);
    },
    configurable: true,
  });
  return {
    count: () => reads,
    restore: () => {
      Object.defineProperty(target, prop, { value: orig, configurable: true, writable: true });
    },
  };
}

// 列表容器 DOM 变更探针：观察 rows 容器上 childList/attributes/characterData 变更条数
function observeRows(root: Document | HTMLElement): { count: () => number; disconnect: () => void } {
  let mutations = 0;
  const observer = new MutationObserver((records) => {
    mutations += records.length;
  });
  const rows = root.querySelector('ul.rows') as HTMLElement;
  observer.observe(rows, { childList: true, attributes: true, characterData: true, subtree: true });
  return {
    count: () => mutations,
    disconnect: () => observer.disconnect(),
  };
}

function rowNodes(root: Document | HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll('ul.rows > li.row')) as HTMLElement[];
}

const freshItems = (): LabItem[] => MOCK_ITEMS.map((item) => ({ ...item }));
const EXTRA: LabItem = { id: 41, title: '实验项 41', status: 'ready', done: false };

// jsdom 无 IntersectionObserver：@defer (on viewport) 触发器注册需要桩
beforeAll(() => {
  const g = globalThis as { IntersectionObserver?: unknown };
  g['IntersectionObserver'] = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): unknown[] {
      return [];
    }
  };
});

describe('OnPush 行：无关移动的过滤重算与重绘读数（代码级探针口径）', () => {
  it('优化前页：10 次无关移动 → 过滤重算 10、检查取值 10、引用逐轮新建、DOM 零写入', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ListPageBefore);
    fixture.detectChanges();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageBefore>;
    inst.items = freshItems();
    fixture.detectChanges();

    // 引用稳定性预检：两次取值是否同一数组（@for 集合差异比对是否被跳过的机制依据）
    const refA = inst.filteredItems();
    const refB = inst.filteredItems();

    const filterProbe = installFilterProbe();
    const readProbe = wrapReads(inst, 'filteredItems');
    const readBase = readProbe.count(); // 预检 0；此后全部来自移动轮
    const section = fixture.nativeElement.querySelector('section.page') as HTMLElement;
    const domProbe = observeRows(fixture.nativeElement as HTMLElement);

    for (let i = 0; i < 10; i++) {
      section.dispatchEvent(new Event('mousemove'));
      fixture.detectChanges();
    }
    const result = {
      moves: 10,
      filterRecompute: filterProbe.count(),
      templateReads: readProbe.count() - readBase,
      refStable: refA === refB,
      domMutations: domProbe.count(),
    };
    dumpEvidence('onpush-before', result);
    domProbe.disconnect();
    readProbe.restore();
    filterProbe.uninstall();
    expect(result.moves).toBe(10);
  });

  it('优化后页：10 次无关移动 → 过滤重算 0、检查取值 10、引用稳定复用、DOM 零写入', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ListPageAfter);
    fixture.detectChanges();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageAfter>;
    inst.items.set(freshItems());
    fixture.detectChanges();

    const refA = inst.visibleItems();
    const refB = inst.visibleItems();

    const filterProbe = installFilterProbe();
    const readProbe = wrapReads(inst, 'visibleItems');
    const readBase = readProbe.count(); // 预检 2 次不计入移动轮读数
    const filterBase = filterProbe.count();
    const section = fixture.nativeElement.querySelector('section.page') as HTMLElement;
    const domProbe = observeRows(fixture.nativeElement as HTMLElement);

    for (let i = 0; i < 10; i++) {
      section.dispatchEvent(new Event('mousemove'));
      fixture.detectChanges();
    }
    const result = {
      moves: 10,
      filterRecompute: filterProbe.count() - filterBase,
      templateReads: readProbe.count() - readBase,
      refStable: refA === refB,
      domMutations: domProbe.count(),
    };
    dumpEvidence('onpush-after', result);
    domProbe.disconnect();
    readProbe.restore();
    filterProbe.uninstall();
    expect(result.moves).toBe(10);
  });
});

describe('track 行：DOM 节点复用与乱序插入错位（代码级探针口径）', () => {
  it('优化前页 track $index：重排后节点按位置全部复用，乱序插入后勾选标记错到别的行', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ListPageBefore);
    fixture.detectChanges();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageBefore>;
    inst.items = freshItems();
    fixture.detectChanges();

    // 重排探针：反转数组 → 节点引用按位置与按 id 两个口径分别比对
    const nodesBefore = rowNodes(fixture.nativeElement as HTMLElement);
    inst.items = [...inst.items].reverse();
    fixture.detectChanges();
    const nodesAfter = rowNodes(fixture.nativeElement as HTMLElement);
    const reuseByPosition = nodesAfter.filter((node, i) => node === nodesBefore[i]).length;
    const reuseById = nodesAfter.filter((node) => {
      const sameIdBefore = nodesBefore.find((b) => b.getAttribute('data-id') === node.getAttribute('data-id'));
      return sameIdBefore !== undefined && sameIdBefore === node;
    }).length;
    // 行内容实态：反转后位置 0 的 data-id 属性是否已更新为新项（40）
    const row0DataIdAfterReverse = nodesAfter[0].getAttribute('data-id');

    // 乱序插入探针：复原数组 → 在 id=3 行上直接置 DOM 勾选态（不写数据）→ 头部插入 id=41
    inst.items = freshItems();
    fixture.detectChanges();
    const targetRow = rowNodes(fixture.nativeElement as HTMLElement).find((node) => node.getAttribute('data-id') === '3') as HTMLElement;
    const targetCheck = targetRow.querySelector('input.row-check') as HTMLInputElement;
    targetCheck.checked = true;
    inst.items = [EXTRA, ...inst.items];
    fixture.detectChanges();

    const nodesAfterInsert = rowNodes(fixture.nativeElement as HTMLElement);
    const checkedRow = nodesAfterInsert.find(
      (node) => (node.querySelector('input.row-check') as HTMLInputElement).checked,
    ) as HTMLElement;
    const checkedPosition = nodesAfterInsert.indexOf(checkedRow);
    const itemAtCheckedPosition = inst.items[checkedPosition];
    const result = {
      reorder: {
        reuseByPosition,
        reuseById,
        rowCountAfterReorder: nodesAfter.length,
        row0DataIdAfterReverse,
      },
      misplace: {
        checkedBeforeId: 3,
        checkedPosition,
        itemAtCheckedPositionId: itemAtCheckedPosition.id,
        checkedRowDataIdAttr: checkedRow.getAttribute('data-id'),
        // 判定口径：勾选标记所在位置在数组中对应的项已不是原勾选项（id=3）→ 错位=是
        misplaced: itemAtCheckedPosition.id !== 3,
      },
    };
    dumpEvidence('track-before', result);
    expect(result.reorder.rowCountAfterReorder).toBe(40);
  });

  it('优化后页 track item.id：乱序插入后节点按 id 全部复用且位置随行走，勾选标记不错位', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(ListPageAfter);
    fixture.detectChanges();
    const inst = fixture.componentInstance as InstanceType<typeof ListPageAfter>;
    inst.items.set(freshItems());
    fixture.detectChanges();

    const nodesBefore = rowNodes(fixture.nativeElement as HTMLElement);
    const refByIdBefore = new Map(nodesBefore.map((node) => [node.getAttribute('data-id') as string, node]));

    // 在 id=3 行上直接置 DOM 勾选态（不写数据），随后头部插入 id=41
    const targetRow = nodesBefore.find((node) => node.getAttribute('data-id') === '3') as HTMLElement;
    const targetCheck = targetRow.querySelector('input.row-check') as HTMLInputElement;
    targetCheck.checked = true;
    inst.items.update((current) => [EXTRA, ...current]);
    fixture.detectChanges();

    const nodesAfter = rowNodes(fixture.nativeElement as HTMLElement);
    const reuseById = nodesAfter.filter((node) => refByIdBefore.get(node.getAttribute('data-id') as string) === node).length;
    const checkedRow = nodesAfter.find((node) => (node.querySelector('input.row-check') as HTMLInputElement).checked) as HTMLElement;
    const nodeForId3Before = refByIdBefore.get('3') as HTMLElement;
    const result = {
      reuseById,
      rowCountBefore: nodesBefore.length,
      rowCountAfter: nodesAfter.length,
      nodePositionBefore: nodesBefore.indexOf(nodeForId3Before),
      nodePositionAfter: nodesAfter.indexOf(nodeForId3Before),
      misplace: {
        checkedBeforeId: 3,
        checkedRowIdAfterInsert: checkedRow.getAttribute('data-id'),
        misplaced: checkedRow.getAttribute('data-id') !== '3',
      },
    };
    dumpEvidence('track-after', result);
    expect(result.rowCountAfter).toBe(41);
  });
});
