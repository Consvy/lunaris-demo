# 朔望 Lunaris — 单文件演示应用

> 记录心情、月亮与经期，通过月相与 AI 回望理解自己。

这是一个 Hackathon 演示原型，前端纯静态，数据保存在浏览器 `localStorage`。

## 文件分工

| 文件 | 职责 | 谁能改 |
|---|---|---|
| `index.html` | 页面结构与 DOM 容器 | 不建议手动改样式 |
| `styles.css` | Tailwind 源文件，所有语义化组件样式 | UI 队友 / AI 专注修改 |
| `tailwind.config.js` | Tailwind 内容扫描配置 | 一般不需要改 |
| `package.json` | npm 脚本和依赖 | 一般不需要改 |
| `data.js` | 颜色、文案、Mock 数据、情绪 / 音频 / 地区配置 | 文案 / 产品 / AI 专注修改 |
| `theme.js` | 把 `data.js` 的颜色同步到 CSS 变量 | 一般不需要改 |
| `app.js` | 所有业务逻辑：页面切换、日历、记录、分享、助眠、AI 回望 | 前端开发 |
| `dist/styles.css` | **编译后的 CSS，自动生成** | 运行 `npm run build` |
| `ocean.mp3` 等 | 助眠音频 | 替换同名文件即可 |
| `TEST_PLAN.md` | 功能验收清单 | 产品和测试 |

## 快速开始

1. 安装依赖：
   ```bash
   npm install
   ```
2. 编译 CSS：
   ```bash
   npm run build
   ```
3. 双击 `index.html` 用浏览器打开（推荐 Chrome 手机预览或 iOS 模拟器）。

## 开发命令

```bash
npm run build   # 编译一次 styles.css -> dist/styles.css
npm run watch   # 保存 styles.css 时自动编译
```

UI 队友改 `styles.css` 时，建议开一个终端运行 `npm run watch`，每次保存后刷新浏览器即可。

## 使用说明

- **记录心情**：主页点击日历某天，选择 6 种情绪之一，填写文字，保存。
- **分享月亮**：分享页上传图片、写配文，发布后出现在城市月亮流。
- **月相助眠**：助眠页选择月相，播放对应音频，可设置 15 分钟倒计时。
- **AI 一轮心绪**：主页或我的页点击“一轮心绪”，查看基于当前月相周期的演示总结。
- **重置数据**：我的页点击“一键重置演示数据”，会清空 `localStorage` 并刷新页面。

## 与 UI 队友协作

### 改样式：修改 `styles.css`

`styles.css` 使用 Tailwind 的 `@layer components` 定义语义化类名：

```css
.btn-primary { @apply ...; }
.moon-card { @apply ...; }
```

- 不要直接修改 `index.html`。
- 不要直接修改 `dist/styles.css`（它是生成的）。
- 每次改完 `styles.css` 后运行 `npm run build`（或 `npm run watch` 自动编译）。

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

- 先运行 `npm run build` 确保 `dist/styles.css` 存在。
- 直接双击 `index.html` 即可打开。
- 也可以使用本地静态服务器：
  ```bash
  python3 -m http.server 8000
  # 或
  npx serve .
  ```

### 手机查看

1. 电脑和手机连同一个 Wi-Fi。
2. 查看电脑局域网 IP：
   ```bash
   ifconfig | grep "inet "
   ```
3. 启动本地服务：
   ```bash
   python3 -m http.server 8000
   ```
4. 在手机浏览器打开 `http://<电脑IP>:8000`。

### 部署到公网

- 把整个项目目录（包括 `index.html`、`dist/styles.css`、所有 JS、MP3）上传到静态托管服务：
  - GitHub Pages
  - Vercel / Netlify
  - 腾讯云 COS / 阿里云 OSS
  - 自己的 Nginx 服务器

注意：音频文件较大，确保托管服务支持 `.mp3` 和大文件。

## 浏览器兼容性

- 现代 Chrome、Safari、Edge、Firefox 最新版。
- 需要支持 `localStorage`。
- 推荐在 iOS Safari 上测试以获得原生 App 体验。

## 测试

功能验收清单见 `TEST_PLAN.md`。

## 常见问题

**Q: 为什么我改了 `styles.css` 后页面没有变化？**
A: 需要运行 `npm run build`（或 `npm run watch`）重新编译 `dist/styles.css`。

**Q: 我想增加一个新页面，应该怎么操作？**
A: 在 `index.html` 添加 `<section id="page-xxx" class="page">`；在 `app.js` 的 `showPage` 里添加对应逻辑；在底部导航添加按钮；如果新页面里有 Tailwind 工具类，记得在 `tailwind.config.js` 的 `content` 里加入对应文件。

**Q: 音频文件太大，能换吗？**
A: 可以。替换 `ocean.mp3`、`rain.mp3`、`forest.mp3`、`fire.mp3` 等同名文件，并在 `data.js` 的 `AUDIO_MAP` 里调整对应关系。

## 备注

- 本项目为演示原型，所有数据保存在浏览器 `localStorage` 中，换设备或清除浏览器数据会丢失。
- “AI 一轮心绪” 使用的是硬编码的演示文案，未调用真实 API。
