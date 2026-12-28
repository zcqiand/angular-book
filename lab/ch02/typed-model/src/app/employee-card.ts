import { Component } from '@angular/core';
import { Employee } from './models/employee';
import { PageResult } from './models/page-result';

@Component({
  selector: 'app-employee-card',
  // standalone 在 v22 默认为 true，显式写出便于与旧项目对照
  standalone: true,
  imports: [],
  templateUrl: './employee-card.html',
})
export class EmployeeCard {
  // 状态字段在声明处给出完整类型与默认值，编译期即可校验
  readonly employee: Employee = {
    id: 1,
    name: '陈晓',
    department: null,
  };

  // 类型实参从模型传到组件字段，PageResult 只认 Employee 数组
  readonly page: PageResult<Employee> = {
    items: [this.employee],
    total: 1,
  };
}
