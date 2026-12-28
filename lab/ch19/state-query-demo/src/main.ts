// main.ts：清单 19-7 的 app.config.ts 自带 bootstrapApplication，本文件仅引装配文件。
// mock 后端（mockBackendInterceptor）不进主装配：默认在测试装配（*.spec.ts 的 providers）
// 挂到拦截器链最前端；运行时如需整页跑通，把它插进 app.config.ts 的 withInterceptors 首位（见 README）。
import './app/app.config';
