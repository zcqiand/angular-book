constructor() {
  effect(() => {
    setTimeout(() => {
      console.log('count 变为', this.count());   // 异步回调里的读取不进入追踪
    }, 0);
  });
}