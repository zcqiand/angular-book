readonly picked = output<SearchItem>();   // 事件负载类型是 SearchItem

pick(item: SearchItem): void {
  this.picked.emit(item);                 // 发射事件，负载随事件传给父组件
}