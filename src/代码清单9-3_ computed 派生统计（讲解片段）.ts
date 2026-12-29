readonly double = computed(() => this.count() * 2);

readonly totalScore = computed(() =>
  this.items().reduce((sum, item) => sum + item.score, 0)
);