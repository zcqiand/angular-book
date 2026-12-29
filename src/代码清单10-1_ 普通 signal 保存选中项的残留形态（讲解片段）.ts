readonly selected = signal<Item | null>(null);   // 普通 signal：不知道筛选结果变了

onFilterChange(keyword: string): void {
  this.filtered.set(
    this.items().filter((item) => item.label.includes(keyword))
  );
  // 漏了 selected 的处理：旧选中项可能已不在 filtered 里
}

onPick(item: Item): void {
  this.selected.set(item);
}