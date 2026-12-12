# dev.tealun.com

Tealun 摆渡人的独立产品、工具与 AI 技能作品集。静态站点，无运行时依赖；沿用 Cloudflare Pages / 自有服务器的静态部署方式。

- `content/site.json`：个人介绍、作品资料、方法和联系方式，作品分为产品、工具及技能。
- `build.mjs`：无依赖生成语义化 HTML；自动统计作品数，校验分组与链接。
- `src/styles.css`：深浅双主题、原生明暗开关、分段产品叙事、响应式布局和键盘焦点样式。
- `src/ambient.js`：正倒 T 形互锁拼图、速度场传输与扩散的动态光阵、指针拖尾；触屏不追踪指针、遵循减少动态效果、后台停止动画。无第三方资源、无数据采集。
- `src/copper-*.png`：本地铜片基底帧，无 JavaScript 时仍显示，并可使用 CSS 渐变切换；生成脚本为 scripts/make-copper-fallback.py。
- `src/flow.js`：保存主题偏好并在离屏时暂停流程图。四路输入和三路输出由 build.mjs 生成原生 SVG 与 CSS 动画，无需脚本执行。
- `src/_headers`：Cloudflare 安全响应头，仅允许同源脚本与样式。

## 本地预览与部署

```bash
node build.mjs
```

生成 `dist/` 后，通过本地 HTTP 服务器查看；部署时将完整 `dist/` 上传到现有站点根目录。自有 Nginx 服务器须同步同源脚本 CSP，不能继续使用旧版 `script-src 'none'`。像素字形由原创字体文件本地提供（生成脚本 scripts/make-pixel-font.py 可选运行）；不需要外部字体、API 或运行时依赖。

## 作品字段

`name`、`group`（products / tools / skills）、`status`、`what` 为必需字段；`subtitle`、`links`、`featured`、`visual`、`highlight`、`code` 为可选字段。上线状态仅在有可靠依据时标记；私有项目不提供私有仓库入口。更新作品资料后同步 `dataAsOf`。
