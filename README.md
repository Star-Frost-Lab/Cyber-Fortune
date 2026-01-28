# 🔮 赛博占卜 - Cyber Fortune

> 一个充满程序员幽默感的访客信息卡片生成器  
> Powered by Cloudflare Workers + SVG

![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange?logo=cloudflare)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-yellow?logo=javascript)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ 功能特性

### 🎯 身份识别区
基于 `request.cf` 获取访客地理位置，智能解析 User-Agent

| 数据 | 展示效果 |
|------|---------|
| 城市定位 | "原来你也在 **北京**。此时此刻，我们共享一片天空。" |
| 手机访问 | "📱 放下手机，休息一下眼睛吧，屏幕前的低头族" |
| Chrome 浏览器 | "还在用 Chrome？你的内存还好吗？🧠" |
| 机器人访问 | "🤖 检测到机器人访问。人类文明的最后一道防线将由我守护" |

### 🌍 环境感知区
根据访客时区计算本地时间，8 个时段的个性化问候

| 时段 | 示例问候 |
|------|---------|
| 深夜 (00:00-05:00) | "夜深了，北京的灯火还没熄吗？早点睡吧，代码是写不完的 🌙" |
| 清晨 (05:00-08:00) | "早安！你是刚起床，还是根本没睡？☀️" |
| 午后 (13:00-17:00) | "这是北京最困的时候。来杯冰美式？☕" |
| 夜晚 (20:00-24:00) | "夜幕降临北京，是时候放松一下了 🌃" |

### 🎴 赛博占卜区
基于 IP + 日期生成确定性随机结果（同一天同一 IP 结果相同）

**今日宜：**
- 重构祖传代码
- 写详细的 README
- 给开源项目点 Star ⭐
- 清理 node_modules

**今日忌：**
- 周五下午部署上线 🚫
- 不写注释直接提交
- 硬编码 API Key
- 通宵加班

### 🎨 视觉设计
- 渐变背景 + 网格装饰
- 4 种主题：**Dark** / **Cyberpunk** / **Matrix** / **Nord**
- 动态状态指示灯：● Coding / ● Sleeping / ● Coffee Break
- 右上角三色装饰点（模拟窗口按钮）

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/your-username/cyber-fortune.git
cd cyber-fortune
```

### 2. 本地开发

```bash
npx wrangler dev
```

访问 http://localhost:8787 查看效果

### 3. 部署到 Cloudflare

```bash
# 登录 Cloudflare (首次使用)
npx wrangler login

# 部署
npx wrangler deploy
```

部署成功后会得到类似 `https://cyber-fortune.your-name.workers.dev` 的地址

## 📝 API 使用

### 获取 SVG 卡片

```
GET /api/card.svg
```

### 查询参数

| 参数 | 默认值 | 可选值 | 说明 |
|------|--------|--------|------|
| `theme` | `dark` | `dark`, `cyberpunk`, `matrix`, `nord` | 主题风格 |

### 嵌入到 GitHub README

```markdown
<!-- 默认暗色主题 -->
![Cyber Fortune](https://cyber-fortune.your-name.workers.dev/api/card.svg)

<!-- Cyberpunk 主题 -->
![Cyber Fortune](https://cyber-fortune.your-name.workers.dev/api/card.svg?theme=cyberpunk)

<!-- Matrix 主题 -->
![Cyber Fortune](https://cyber-fortune.your-name.workers.dev/api/card.svg?theme=matrix)

<!-- Nord 主题 -->
![Cyber Fortune](https://cyber-fortune.your-name.workers.dev/api/card.svg?theme=nord)
```

### 嵌入到 HTML

```html
<img src="https://cyber-fortune.your-name.workers.dev/api/card.svg" alt="Cyber Fortune" />
```

## 🎨 主题预览

| 主题 | 描述 | 配色 |
|------|------|------|
| `dark` | 经典暗色主题 | 紫色渐变强调 |
| `cyberpunk` | 赛博朋克风 | 青色 + 品红 |
| `matrix` | 黑客帝国风 | 纯绿色终端感 |
| `nord` | Nord 配色 | 冷色调北欧风 |

## 🛠️ 技术架构

```
┌─────────────────┐      ┌──────────────────────────────┐
│  User Request   │─────▶│   Cloudflare Edge Network    │
│  /api/card.svg  │      │                              │
└─────────────────┘      │  ┌────────────────────────┐  │
                         │  │    JavaScript Worker   │  │
                         │  │                        │  │
       ┌─────────────────│  │  ┌──────────────────┐  │  │
       │                 │  │  │   request.cf     │  │  │
       │                 │  │  │   - city         │  │  │
       │                 │  │  │   - country      │  │  │
       │                 │  │  │   - timezone     │  │  │
       ▼                 │  │  └──────────────────┘  │  │
┌─────────────────┐      │  │          │             │  │
│   SVG Image     │      │  │          ▼             │  │
│  (Cached 5min)  │◀─────│  │  ┌──────────────────┐  │  │
└─────────────────┘      │  │  │  SVG Generator   │  │  │
                         │  │  └──────────────────┘  │  │
                         │  └────────────────────────┘  │
                         └──────────────────────────────┘
```

## 📁 项目结构

```
cyber-fortune/
├── worker.js         # 主程序 (单文件，包含所有逻辑)
├── wrangler.toml     # Cloudflare Workers 配置
└── README.md         # 项目说明
```

## 📊 Cloudflare `request.cf` 数据

Workers 可以访问的访客信息：

| 字段 | 说明 | 示例 |
|------|------|------|
| `city` | 访客所在城市 | `"Beijing"` |
| `country` | 国家代码 | `"CN"` |
| `region` | 地区/省份 | `"Beijing"` |
| `timezone` | 时区 | `"Asia/Shanghai"` |
| `latitude` | 纬度 | `39.9042` |
| `longitude` | 经度 | `116.4074` |
| `asn` | AS 号码 | `4134` |
| `colo` | 数据中心代码 | `"SIN"` |

## ⚡ 性能优化

- **边缘计算**：在离用户最近的 Cloudflare 节点生成 SVG
- **缓存策略**：卡片默认缓存 5 分钟 (`Cache-Control: max-age=300`)
- **确定性随机**：同一 IP 同一天生成相同的占卜结果
- **轻量 SVG**：纯 SVG 输出，无需外部字体或图片依赖

## 🔧 自定义开发

### 添加新主题

在 `worker.js` 的 `THEMES` 对象中添加：

```javascript
const THEMES = {
  // ... 已有主题
  ocean: {
    bgGradient: ['#0a1628', '#0f2744'],
    textPrimary: '#e6f1ff',
    accent: '#64b5f6',
    // ... 其他配色
  },
};
```

### 添加新浏览器吐槽

```javascript
const BROWSER_ROASTS = {
  // ... 已有浏览器
  'Tor': '🧅 Tor 用户？你在隐藏什么大秘密？',
};
```

### 添加新运势内容

```javascript
const GOOD_THINGS = [
  // ... 已有内容
  '清理邮件收件箱 📧',
];

const BAD_THINGS = [
  // ... 已有内容
  '在生产环境调试 🔥',
];
```

## 🆚 Python 版本 vs JavaScript 版本

| 特性 | Python (Pillow) | JavaScript (SVG) |
|------|----------------|-----------------|
| 输出格式 | PNG 位图 | SVG 矢量图 |
| 部署难度 | 需要 pywrangler | 原生支持 |
| 字体支持 | 需要嵌入字体文件 | 使用系统字体 |
| 文件大小 | 较大 (PNG) | 较小 (SVG) |
| 缩放质量 | 固定分辨率 | 无限缩放 |
| 中文支持 | 需要中文字体 | 自动支持 |

## 🐛 常见问题

### Q: 为什么每天的占卜结果不一样？
A: 占卜结果基于 `IP + 日期` 生成，同一天内访问结果相同，第二天会变化。

### Q: 为什么城市显示不准确？
A: 城市信息来自 Cloudflare 的 IP 地理位置数据库，可能存在偏差。

### Q: 嵌入 GitHub README 后显示 "GitHub Camo" 而不是真实信息？

A: 这是**技术限制**，无法绕过！

根据 [GitHub 官方文档](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls)：

> GitHub 使用 Camo 代理来保护用户隐私。所有外部图片请求都会通过 `https://camo.githubusercontent.com` 代理，隐藏用户的真实 IP 和浏览器信息。

**当图片嵌入到 GitHub README 时**：
| 信息 | 直接访问 | GitHub 嵌入 |
|------|---------|------------|
| IP 地址 | 用户真实 IP | GitHub 服务器 IP |
| User-Agent | Chrome/Firefox/... | `Camo-Asset-Proxy` |
| OS | Windows/macOS/... | 无法识别 |
| 地理位置 | 用户所在城市 | GitHub 服务器位置 |

**我们的解决方案**：自动检测 GitHub Camo 代理，优化显示：
- OS 显示为 `GitHub Camo` 而非 `Unknown`
- 问候语：显示 GitHub 专属欢迎语
- IP/时间信息：正常显示（显示的是 GitHub 代理服务器信息）

这是所有 GitHub Profile Card 项目的共同限制（包括 github-readme-stats 等热门项目）。

### Q: 直接访问和 GitHub 嵌入显示不同？
A: 是的！
- **直接访问**：显示你的真实位置、浏览器、操作系统
- **GitHub 嵌入**：显示 GitHub 专属问候语

这反而是一个特性 —— 你可以在两种场景下看到不同的内容！

### Q: 如何调试访客信息？
A: 访问 `/api/info` 端点可以查看完整的访客信息解析结果，包括 User-Agent 解析、时区计算等。

### Q: 如何自定义域名？
A: 在 `wrangler.toml` 中配置 `routes`，或在 Cloudflare Dashboard 中设置自定义域名。

## 📄 License

MIT License

---

Made with ❤️ and ☕ by Cloudflare Workers

> "今日宜：给这个项目点个 Star ⭐"
