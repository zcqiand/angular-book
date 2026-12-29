// 迁移前：构造函数参数注入
constructor(private taskService: TaskService) {}

// 迁移后：inject() 在注入上下文中取依赖，第 11 章的统一写法
private taskService = inject(TaskService);