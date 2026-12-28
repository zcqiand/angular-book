import { Component, input } from '@angular/core';

export interface User {
  id: number;
  name: string;
}

@Component({
  selector: 'app-nullable-user',
  templateUrl: './nullable-user.broken.html',
})
export class NullableUser {
  // user 的类型是 User | null：父组件未传值时它就是 null
  user = input<User | null>(null);
}
