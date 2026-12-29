readonly filtered = computed(() =>
  this.items().filter((item) => item.label.includes(this.keyword()))
);

// 源变化时按计算式重置：回到筛选结果的第一项
readonly selected = linkedSignal(() => this.filtered()[0] ?? null);