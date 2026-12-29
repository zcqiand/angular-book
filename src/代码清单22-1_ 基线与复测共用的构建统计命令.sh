# 1. production 构建（angular.json 的 production 配置默认生效）
npm run build
# 2. 对产物目录逐文件统计字节数（第 8 章同一采集口径）
find dist/perf-list-demo/browser -type f -print0 | xargs -0 ls -l | sort -k5 -nr