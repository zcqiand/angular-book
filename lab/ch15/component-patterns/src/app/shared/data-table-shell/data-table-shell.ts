import { Component, TemplateRef, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

// 列定义：field 限定为行类型的键，列名写错在编译期报错
export interface ColumnDef<T> {
  title: string;
  field: keyof T & string;
  // 自定义单元格：给出 cell 时该列用调用方模板渲染，缺省按 field 直接显示字段值
  cell?: TemplateRef<{ $implicit: T }>;
}

@Component({
  selector: 'app-data-table-shell',
  imports: [NgTemplateOutlet],
  templateUrl: './data-table-shell.html',
  styleUrl: './data-table-shell.scss',
})
export class DataTableShell<T> {
  // 两份必需输入：行数据与列定义都来自调用方，壳组件不含任何具体业务类型
  readonly rows = input.required<readonly T[]>();
  readonly columns = input.required<readonly ColumnDef<T>[]>();
}
