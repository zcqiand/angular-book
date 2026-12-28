import { Component } from '@angular/core';
import { HeaderBar } from './header-bar/header-bar';
import { CardList } from './card-list/card-list';
import { StatusBar } from './status-bar/status-bar';

@Component({
  selector: 'app-root',
  // standalone 组件在 imports 数组中声明模板用到的依赖
  imports: [HeaderBar, CardList, StatusBar],
  templateUrl: './app.html',
})
export class App {
  saving = false;

  onRefresh(): void {
    // 刷新期间进入禁用态，避免重复触发
    this.saving = true;
  }
}
