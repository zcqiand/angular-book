export interface Contract {
  id: number;
  title: string;
  amount: number;
}

// 自定义类型守卫：item is User 是类型谓词，true 分支内 item 收窄为 User
isUser(item: User | null): item is User {
  return item !== null;
}

// 严格类型输入：元素标为 Contract，传错类型在编译期报错（strictTemplates），未传在运行期报错（截至 Angular v22.x）
contracts = input.required<ReadonlyArray<Contract>>();

// 推断链：contracts() 是 ReadonlyArray<Contract>，@for 循环变量 c 无须标注即拿到 Contract 类型
// @for (c of contracts(); track c.id) {
//   <p>{{ c.title }}：{{ c.amount }}</p>
// }