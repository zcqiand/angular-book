import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-profile-card',
  templateUrl: './profile-card.html',
})
export class ProfileCard {
  readonly name = signal('');
  // 主修法（14.3 节）：组件类补 computed 派生成员，模板保持 {{ userName() }} 不动
  readonly userName = computed(() => this.name());
}
