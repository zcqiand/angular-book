import { Component } from '@angular/core';
import { MatTableModule } from '@angular/material/table';

interface EquipmentRow {
  id: number;
  name: string;
  category: string;
  status: string;
}

@Component({
  selector: 'app-data-table',
  imports: [MatTableModule],
  templateUrl: './data-table.html',
})
export class DataTable {
  // 列名数组决定列的顺序与数量
  readonly displayedColumns = ['name', 'category', 'status'];
  // 普通数组可直接作为数据源绑定
  readonly rows: EquipmentRow[] = [
    { id: 1, name: '光谱仪 A', category: '光学', status: '在线' },
    { id: 2, name: '离心机 B', category: '离心', status: '在线' },
    { id: 3, name: '显微镜 C', category: '显微', status: '维护中' },
  ];
}
