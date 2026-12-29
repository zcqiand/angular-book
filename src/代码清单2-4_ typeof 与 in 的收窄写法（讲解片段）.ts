type Preview = string | { kind: 'image'; src: string };

function render(node: Preview): string {
  if (typeof node === 'string') {
    // typeof 收窄出 string 分支，可以直接调用字符串方法
    return node.trim();
  }
  if ('src' in node) {
    // in 收窄出对象分支，可以安全读取 src
    return node.src;
  }
  return '';
}