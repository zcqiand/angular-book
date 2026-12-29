readonly value = model<string>('');   // 双向模型：可读信号 + 可写能力

clear(): void {
  this.value.set('');                 // set 直接写入
}

append(tag: string): void {
  this.value.update((v) => (v ? v + ' ' + tag : tag));   // update 按当前值计算新值
}