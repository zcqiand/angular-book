import { Component, TemplateRef, input } from '@angular/core';

// 列描述类型：本章工程内自定义的形状，不是 Angular 内置类型。
// field 限定为行对象自身的字符串字段名，调用方拼错字段名在编译期即报错；
// cell 的类型参数 T 保证模板收到的就是整行数据，取字段时带类型提示。
export interface ColumnDef<T> {
  field: keyof T & string;
  title: string;
  cell?: TemplateRef<{ $implicit: T }>;  // 可选：自定义单元格模板，缺省时直接渲染字段值
}

@Component({
  selector: 'app-data-table-shell',
  templateUrl: './data-table-shell.html',
})
export class DataTableShell<T> {
  // 泛型输入：T 由调用方在使用处填入；readonly 约束壳只读行数据、不改写列表。
  readonly rows = input.required<readonly T[]>();
  // 列清单同样由调用方声明：壳只认 ColumnDef 的形状，不认任何具体业务实体。
  readonly columns = input.required<readonly ColumnDef<T>[]>();
}