import { Component, computed, input } from '@angular/core';

export interface User {
  id: number;
  name: string;
}

export interface Contract {
  id: number;
  title: string;
  amount: number;
}

@Component({
  selector: 'app-nullable-user',
  templateUrl: './nullable-user.html',
})
export class NullableUser {
  user = input<User | null>(null);
  // 严格类型输入（14.5 节）：元素标为 Contract，未传或传错在编译期报错
  contracts = input.required<ReadonlyArray<Contract>>();
  // 另一条通路（14.5 节）：computed 投影出非空值，模板改读 displayName()
  readonly displayName = computed(() => this.user()?.name ?? '访客');

  // 自定义类型守卫：item is User 是类型谓词，true 分支内 item 收窄为 User
  isUser(item: User | null): item is User {
    return item !== null;
  }
}
