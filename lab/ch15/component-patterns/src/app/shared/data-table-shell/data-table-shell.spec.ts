import { Component, TemplateRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { DataTableShell, ColumnDef } from './data-table-shell';

interface Device {
  id: number;
  name: string;
  status: string;
}

const DEVICES: readonly Device[] = [
  { id: 1, name: '光学镜头', status: '在库' },
  { id: 2, name: '离心转子', status: '借出' },
  { id: 3, name: '显微镜载台', status: '在库' },
];

// 宿主甲：默认单元格形态（按 field 直接显示字段值）
@Component({
  selector: 'app-host-device',
  imports: [DataTableShell],
  template: `<app-data-table-shell [rows]="rows" [columns]="columns" />`,
})
class DeviceHost {
  readonly columns: readonly ColumnDef<Device>[] = [
    { title: '设备', field: 'name' },
    { title: '状态', field: 'status' },
  ];
  readonly rows = DEVICES;
}

// 宿主乙：状态列改走 ng-template 自定义单元格（cell 模板插槽，$implicit 注入整行）
@Component({
  selector: 'app-host-cell',
  imports: [DataTableShell],
  template: `
    <ng-template #statusCell let-row>
      <span class="badge">{{ row.status === '在库' ? '●' : '○' }} {{ row.status }}</span>
    </ng-template>
    <app-data-table-shell [rows]="rows" [columns]="columns()" />
  `,
})
class CustomCellHost {
  // 视图查询拿 ng-template 的 TemplateRef：required 把「模板必然存在」写成类型约束
  readonly statusCell =
    viewChild.required<TemplateRef<{ $implicit: Device }>>('statusCell');

  readonly columns = signal<readonly ColumnDef<Device>[]>([]);

  readonly rows = DEVICES;

  // 视图初始化后才能拿到 ng-template 的 TemplateRef：先空列渲染，再补列定义
  ngAfterViewInit(): void {
    if (this.columns().length === 0) {
      this.columns.set([
        { title: '设备', field: 'name' },
        { title: '状态', field: 'status', cell: this.statusCell() },
      ]);
    }
  }
}

// 宿主丙：另一种行类型——泛型复用实测（壳模板与宿主甲共用同一组件类）
interface StockItem {
  sku: string;
  count: number;
}

@Component({
  selector: 'app-host-stock',
  imports: [DataTableShell],
  template: `<app-data-table-shell [rows]="rows" [columns]="columns" />`,
})
class StockHost {
  readonly columns: readonly ColumnDef<StockItem>[] = [
    { title: 'SKU', field: 'sku' },
    { title: '数量', field: 'count' },
  ];
  readonly rows: readonly StockItem[] = [
    { sku: 'A-100', count: 12 },
    { sku: 'B-200', count: 7 },
  ];
}

describe('DataTableShell（lab/ch15/component-patterns）', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({}).compileComponents();
  });

  it('列头按 columns 顺序渲染，默认单元格按 field 显示字段值', async () => {
    const fixture = TestBed.createComponent(DeviceHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const ths = Array.from(el.querySelectorAll('th')).map((th) => th.textContent!.trim());
    expect(ths).toEqual(['设备', '状态']);
    const rows = el.querySelectorAll('tbody tr');
    expect(rows.length).toBe(3);
    const firstCells = Array.from(rows[0].querySelectorAll('td')).map(
      (td) => td.textContent!.trim(),
    );
    expect(firstCells).toEqual(['光学镜头', '在库']);
    const lastCells = Array.from(rows[2].querySelectorAll('td')).map(
      (td) => td.textContent!.trim(),
    );
    expect(lastCells).toEqual(['显微镜载台', '在库']);
  });

  it('cell 模板插槽：给出 cell 的列改走调用方模板，$implicit 收到整行数据', async () => {
    const fixture = TestBed.createComponent(CustomCellHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const badges = el.querySelectorAll('.badge');
    expect(badges.length).toBe(3);
    expect(badges[0].textContent!.trim()).toBe('● 在库');
    expect(badges[1].textContent!.trim()).toBe('○ 借出');
    expect(badges[2].textContent!.trim()).toBe('● 在库');
    // 自定义列之外，缺省列仍按 field 直接渲染
    const firstRow = el.querySelectorAll('tbody tr')[0];
    expect(firstRow.querySelector('td')!.textContent!.trim()).toBe('光学镜头');
  });

  it('泛型复用：换一种行类型，壳模板一行不改', async () => {
    const fixture = TestBed.createComponent(StockHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const ths = Array.from(el.querySelectorAll('th')).map((th) => th.textContent!.trim());
    expect(ths).toEqual(['SKU', '数量']);
    const cells = Array.from(el.querySelectorAll('tbody td')).map(
      (td) => td.textContent!.trim(),
    );
    expect(cells).toEqual(['A-100', '12', 'B-200', '7']);
  });
});
