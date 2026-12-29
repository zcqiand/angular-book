readonly limit = signal(100);        // 阈值：很少变化的参考值

constructor() {
  effect(() => {
    const current = this.count();                    // 同步读取：建立依赖，count 变化即重跑
    const threshold = untracked(() => this.limit()); // 只取值，不进入追踪名单
    if (current > threshold) {
      console.log('超过阈值', threshold);
    }
  });
}