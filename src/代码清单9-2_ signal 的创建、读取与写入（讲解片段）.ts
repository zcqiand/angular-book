readonly count = signal(0);            // 创建：初值 0，类型自动推导

increment(): void {
  this.count.update((v) => v + 1);     // update：按当前值算新值
}

reset(): void {
  this.count.set(0);                   // set：整体替换
}