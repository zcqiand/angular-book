import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-profile-card',
  templateUrl: './profile-card.broken.html',
})
export class ProfileCard {
  // 组件类只有 name 一个成员，模板里写的却是 {{ userName() }}
  readonly name = signal('');
}
