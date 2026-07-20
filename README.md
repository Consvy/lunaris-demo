# 朔望 Lunaris — 单文件演示应用

> 记录心情、月亮与经期，通过月相与 AI 回望理解自己。

这是一个 Hackathon 演示原型，完全运行在浏览器端，无需构建工具。

## 文件分工

| 文件 | 职责 | 谁能改 |
|---|---|---|
| `index.html` | 页面结构、DOM 容器、内联 Tailwind 样式入口 | 不建议手动改样式，只改结构 |
| `styles.css` | 所有 Tailwind 类名与语义化组件样式（`.btn-primary` 等） | UI 队友 / AI 专注修改 |
| `data.js` | 颜色、文案、Mock 数据、情绪 / 音频 / 地区配置 | 文案 / 产品队友 / AI 专注修改 |
| `theme.js` | 把 `data.js` 的颜色同步到 CSS 变量 | 一般不需要改 |
| `app.js` | 所有业务逻辑：页面切换、日历、记录、分享、助眠、AI 回望 | 前端开发 |
| `ocean.mp3` 等 | 助眠音频 | 替换同名文件即可 |
| `TEST_PLAN.md` | 功能验收清单 | 产品和测试 |

## 快速开始

1. 双击 `index.html` 用浏览器打开（推荐 iOS 模拟器或 Chrome 的手机预览）。
2. 首次进入会显示全屏品牌引导页；点击“进入朔望”进入主应用。
3. 底部导航可在 主页 / 分享 / 助眠 / 我的 之间切换。

## 使用说明

- **记录心情**：主页点击日历某天，选择 6 种情绪之一，填写文字，保存。
- **分享月亮**：分享页上传图片、写配文，发布后出现在城市月亮流。
- **月相助眠**：助眠页选择月相，播放对应音频，可设置 15 分钟倒计时。
- **AI 一轮心绪**：主页或我的页点击“一轮心绪”，查看基于当前月相周期的演示总结。
- **重置数据**：我的页点击“一键重置演示数据”，会清空 `localStorage` 并刷新页面。

## 与 UI 队友协作

### 改样式：修改 `styles.css`

`styles.css` 使用 Tailwind 的 `@layer components` 定义了语义化类名：

```css
.btn-primary { @apply ...; }
.moon-card { @apply ...; }
```

- 不要直接修改 `index.html` 里的 Tailwind 工具类。
- 不要直接修改 `app.js` 里的类名。
- 修改 `styles.css` 后，需要把它**重新内联**到 `index.html` 中，页面才会生效。

### 为什么需要重新内联？

本项目用 Tailwind Play CDN（`cdn.tailwindcss.com`）在浏览器端实时编译。CDN 只能处理 `index.html` 内 `<style type="text/tailwindcss">` 中的 `@apply`，无法处理外部 `styles.css` 文件。因此目前 `styles.css` 的内容已经整体内联到了 `index.html`。

### 重新内联的方式

**方式一：运行工具脚本（推荐）**

```bash
python3 tools/sync_styles.py
```

**方式二：让 AI 同时修改 `index.html` 里 `<style type="text/tailwindcss">` 块的内容。**

**方式三：手动替换**

将 `styles.css` 的全文复制，覆盖 `index.html` 中 `<style type="text/tailwindcss">` 与 `</style>` 之间的内容。

### 改颜色 / 文案 / 数据：修改 `data.js`

`data.js` 是全局数据源：

```js
window.LunarisData = { COLORS, TEXTS, MOODS, REGIONS, ... }
```

- 颜色：改 `COLORS`，`theme.js` 会自动生成 CSS 变量，`styles.css` 里引用这些变量。
- 文案：改 `TEXTS` 对象里的值。
- 演示数据：改 `getDemoRecords()`、`getDemoPosts()` 等函数。
- 音频映射：改 `AUDIO_MAP`，key 是月相标识，value 是音频文件名。

不需要改 `app.js` 或 `index.html`。

## 部署方式

因为这是一个纯静态前端，部署非常简单。

### 本地演示

- 直接双击 `index.html`。
- 或者启动一个本地静态服务器：

```bash
# 使用 Python（Mac 内置）
python3 -m http.server 8000

# 使用 Node（如已安装）
npx serve .
```

然后访问 `http://localhost:8000`。

### 手机查看

1. 电脑和手机连同一个 Wi-Fi。
2. 查看电脑局域网 IP：
  ```bash
  ifconfig | grep "inet "
  ```
3. 用 `python3 -m http.server 8000` 启动服务。
4. 在手机浏览器打开 `http://<电脑IP>:8000`。
5. 在浏览器开发者工具中开启手机模拟器，或者使用 iPhone 的 Safari 直接访问。

### 部署到公网

- 把项目目录（包括 `index.html`、所有 JS、CSS、MP3）上传到任意静态托管服务：
 - GitHub Pages
 - Vercel / Netlify
 - 腾讯云 COS / 阿里云 OSS
 - 自己的 Nginx 服务器

注意：音频文件较大，部署前确保托管服务支持 `.mp3` 文件和较大的文件体积。

## 浏览器兼容性

- 现代 Chrome、Safari、Edge、Firefox 最新版。
- 需要支持 `localStorage`。
- 推荐在 iOS Safari 上测试以获得原生 App 体验。

## 测试

功能验收清单见 `TEST_PLAN.md`。

## 常见问题

**Q: 为什么我改了 `styles.css` 后页面没有变化？**
A: 因为 Tailwind Play CDN 只读 `index.html` 里的内联样式。需要运行 `python3 tools/sync_styles.py` 重新内联。

**Q: 我想增加一个新页面，应该怎么操作？**
A: 在 `index.html` 添加 `<section id="page-xxx" class="page">`；在 `app.js` 的 `showPage` 里添加对应逻辑；在底部导航添加按钮。

**Q: 音频文件太大，能换吗？**
A: 可以。替换 `ocean.mp3`、`rain.mp3`、`forest.mp3`、`fire.mp3` 等同名文件，并在 `data.js` 的 `AUDIO_MAP` 里调整对应关系。

## 备注

- 本项目为演示原型，所有数据保存在浏览器 `localStorage` 中，换设备或清除浏览器数据会丢失。
- “AI 一轮心绪” 使用的是硬编码的演示文案，未调用真实 API。
