// 路线一：直调 URL，类型由调用方声明（第 18 章清单 18-3 的形态）
contracts = httpResource<Contract[]>(() => '/api/contracts', { defaultValue: [] });