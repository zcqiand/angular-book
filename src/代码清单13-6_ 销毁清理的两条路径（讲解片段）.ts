constructor() {
  // 路径一：onDestroy 注册的回调只在组件销毁时执行一次；
  // 若图表实例来自外库，此处一并调用其 destroy()
  this.destroyRef.onDestroy(() => {
    clearInterval(this.timerId);
  });

  // 路径二：经阶段回调参数 onCleanup 登记清理回调，
  // 在该阶段因依赖变化重跑之前执行，组件销毁时也会执行
  afterRenderEffect({
    write: (onCleanup) => {
      const canvas = this.chartHost().nativeElement;
      canvas.dataset.drawnAt = String(Date.now()); // 本轮写入的痕迹
      onCleanup(() => {
        delete canvas.dataset.drawnAt; // 下一轮重跑前或销毁时释放
      });
    },
  });
}