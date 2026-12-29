readonly keyword = input.required<string>();                          // 必填：父组件不传时编译报错
readonly pageSize = input(10);                                        // 默认值：父组件不传时取 10
readonly query = input('', { transform: (v: string) => v.trim() });   // 转换：写入前先去掉首尾空格