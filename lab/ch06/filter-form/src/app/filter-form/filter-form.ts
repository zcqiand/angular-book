import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MOCK_ITEMS, MockItem } from './mock-items';

@Component({
  selector: 'app-filter-form',
  imports: [FormsModule],
  templateUrl: './filter-form.html',
})
export class FilterForm {
  // 筛选条件对象：输入框与下拉框经 [(ngModel)] 双向绑定写入
  filters = { keyword: '', category: '全部' };

  // 提交尝试标记：首次提交后才显示必填提示
  submitted = false;

  readonly items: MockItem[] = MOCK_ITEMS;
  // 筛选结果：在事件处理里重算，列表随事件同步
  filteredItems: MockItem[] = MOCK_ITEMS;

  // 表单无效时不进入筛选，只点亮必填提示
  onSubmit(form: NgForm): void {
    this.submitted = true;
    if (form.invalid) {
      return;
    }
    this.applyFilters();
  }

  // 下拉框变化即时重算，无须等待提交
  onCategoryChange(): void {
    this.applyFilters();
  }

  // 快筛按钮经模板引用变量传入关键字，只按名称过滤
  applyFilter(keyword: string): void {
    this.filteredItems = this.items.filter((item) => item.name.includes(keyword));
  }

  // 重置清空表单状态，组件侧同步复位条件与提交标记
  resetAll(form: NgForm): void {
    form.resetForm();
    this.filters = { keyword: '', category: '全部' };
    this.submitted = false;
    this.applyFilters();
  }

  private applyFilters(): void {
    const keyword = this.filters.keyword.trim();
    this.filteredItems = this.items.filter(
      (item) =>
        (keyword === '' || item.name.includes(keyword)) &&
        (this.filters.category === '全部' || item.category === this.filters.category),
    );
  }
}
