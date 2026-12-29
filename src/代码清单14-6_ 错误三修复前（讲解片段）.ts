// nullable-user.ts（修复前）：User 接口只列本节用到的成员
export interface User {
  id: number;
  name: string;
}

// user 的类型是 User | null：父组件未传值时它就是 null
user = input<User | null>(null);

// nullable-user.html（修复前）：在未收窄的联合类型上直接取属性，strictTemplates 拦下这一行
// {{ user().name }}