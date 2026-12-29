import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-profile-card',
  templateUrl: './profile-card.html',
})
export class ProfileCard {
  // 组件类只有 name 一个成员，模板里写的却是 {{ userName() }}
  readonly name = signal('');

  // 诊断要点：诊断指出属性 userName 在类型 ProfileCard 上不存在，
  // 诊断原文以 lab/ch14 实测记录为准（截至 Angular v22.x）
}