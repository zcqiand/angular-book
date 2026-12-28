import { Component, signal } from '@angular/core';
import { SearchBox, SearchItem } from './search-box/search-box';

@Component({
  selector: 'app-root',
  imports: [SearchBox],
  templateUrl: './app.html',
})
export class App {
  // 关键字由父组件持有；signal 的系统讲解在第 9 章
  readonly keyword = signal('');

  onPick(item: SearchItem): void {
    // 子组件回传的选择结果在这里进入父组件逻辑
    console.log(item.label);
  }
}
