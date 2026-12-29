# 周末看房拼线

房产中介 · Visual Coding 网站开发 · 中等 · #00340

**直接看成品**　双击 [dist/index.html](dist/index.html) 即可离线使用。默认 70 分钟，点 130 分钟，观察次数从 2次 变为 3次，终点从白帆公馆变为青石庭。还剩 20 分钟，再走一站还差 20 分钟。

**发题**　只复制 [brief/](brief/README.md) 和 [inputs/](inputs/README.md)，保持两个目录并列。评测方保留 [reference/](reference/)、[rubric/](rubric/acceptance.md)、[evidence/](evidence/run.json) 与其余文件。使用指定场景独立拟制的两轮需求，不接入真实预约系统。

![桌面端用回车键切到 130 分钟](evidence/1280-T4.png)

[窄屏重复选择](evidence/390-T3.png) · [窄屏重置](evidence/390-T8.png) · [平台五项核对](ACCEPTANCE.md) · [来源和授权](SOURCES.md)

## 从源码运行

在解压后的根目录执行。建议使用 Node.js 22、npm 10、带中文系统字体的桌面系统、可写目录和可用本地端口。静态构建与离线核验仅使用 Node.js 内置模块。前端无第三方运行时依赖。

```sh
npm ci --ignore-scripts
npm run build
node verify.mjs --records-only
npm run preview
```

最后一条命令持续运行并打印预览网址，默认仅监听 127.0.0.1 的 4173 端口。若冲突，可在 macOS / Linux 运行 `PORT=0 npm run preview` 自动分配，按 Ctrl+C 停止。也可以跳过预览并双击成品。构建读取 cases.json、route.json、两份布局标注和河岸 SVG，校验通过后把样式、图形、数据和脚本写进单文件。构建出错时非零退出，勿使用上次构建残留文件判断本次结果。

## 复核途径

1. 人工验收照 [rubric/acceptance.md](rubric/acceptance.md) 顺序操作。参考答案 [rubric/expected.json](rubric/expected.json) 事先独立列出。每个证据文件以视口宽和步骤名命名，PNG 截取整页，随记录增加可能比视口高，JSON 保留真实视口尺寸。evidence/run.json 索引中六个非空差异为故意注入的错误。
2. `node verify.mjs --records-only` 核对交付文件摘要、重建的页面及变体、240 种分钟和 7 个真实构建错误，并比对 30 条页面记录、离线记录和对应 PNG。此命令不启动浏览器。修改原始题目后请先恢复再验摘要。临时改值请在副本里试。
3. 买方可选全新浏览器复跑。安装时需 npm 仓库和浏览器下载源，运行时只读本地文件。按下列命令执行，首次安装需要可写缓存目录。

```sh
npm ci
npx playwright install chromium
npm run build
npm test
```

npm test 自动先重建，在两个空白上下文中分别操作新文件。每次生成 reports/replay-随机后缀/，保存独立截图、输入动作、预期、实际、首差异和汇总。正确页面出现差异、预设故障未被检出、记录缺失或超时都会非零退出。在已装浏览器的环境单独运行 `npm test -- --fault stale`，应以失败退出并打印期望“3次”、实际“2次”。参数改为 ignored 或 residue 可单独看漏键和重置残留。

本包实测记录来自 ego lite 的 Chromium 引擎，含两种视口的鼠标、Enter、空格和重置操作。另用 file: 直接打开成品切换至 130 分钟。买方 Playwright 入口已做 Node 语法检查，未用该入口运行浏览器。两条复核路径使用相同的可见状态读取和固定答案。

## 文件分工

- reference/shell.html 与 style.css 负责结构、插图、两档布局。plan.js 顺序装入能完整看完的房源，view.js 从最新一条试算读出当前状态，原生按钮把键盘激活和点击交给同一更新函数。
- reference/build.mjs 与 preview.mjs 分别做静态构建和本机预览。无需服务器后端、外链字体、地图密钥或账号。
- rubric/scenarios.mjs 构造副本和故障、组织期望并定位首差。observe.mjs 从页面读取选项、可见内容、历史及几何。inputs.mjs 在独立临时目录生成非法输入并验证退出码。replay.mjs 仅供买方全流程复跑。
- evidence/invalid.json 保存实际被拒绝的七组样例及错误行号。offline.json 与 offline.png 记录本地文件运行。rubric/hashes.json 列出除其自身外的交付文件 SHA-256。
