// 用途: 直达 URL 刷新实测——headless Chromium 逐条 goto 清单地址，记录 HTTP 状态/最终 URL/渲染文本
// 输入: dev server 地址（argv[2]，默认 http://localhost:4217）
// Output: stdout 逐行 JSON（{url, status, finalUrl, body}）
// 是否确定性: 是（对同一构建产物同一输出；登录态为内存信号，每次 goto 均为全新页面=刷新等价）
// 复用提示: 换工程改 URLS 数组与 BASE；node _work/direct-url-check.cjs http://localhost:PORT
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://localhost:4217';
const URLS = ['/login', '/admin', '/reviewer', '/user', '/admin/projects/42/tasks/7'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const u of URLS) {
    const resp = await page.goto(BASE + u, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(1000);
    const raw = (await page.textContent('body')) || '';
    const body = raw.trim().replace(/\s+/g, ' ');
    console.log(JSON.stringify({ url: u, status: resp ? resp.status() : null, finalUrl: page.url(), body }));
  }
  await browser.close();
})().catch((e) => {
  console.error('SCRIPT-FAIL', e.message);
  process.exit(1);
});
