#!/usr/bin/env bash
# 用途：列出构建产物目录中各 js 文件的名字与字节数，输出原文记入 README
# 输入：构建产物目录路径（默认 dist/defer-list/browser）
set -euo pipefail
DIR=${1:-dist/defer-list/browser}
for f in "$DIR"/*.js; do
  printf '%s\t%s bytes\n' "$(basename "$f")" "$(wc -c < "$f")"
done
