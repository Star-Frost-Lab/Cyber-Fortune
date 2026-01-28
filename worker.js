/**
 * 🔮 赛博占卜 - Cyber Fortune
 * Cloudflare Workers JavaScript 版本
 * 
 * 一个充满程序员幽默感的访客信息卡片生成器
 * 使用 SVG 动态生成图片，无需额外依赖
 */

// ============== 配置 ==============

const THEMES = {
  dark: {
    bgGradient: ['#0f0f1a', '#1a1a2e'],
    gridColor: 'rgba(255,255,255,0.03)',
    textPrimary: '#e4e4e7',
    textSecondary: '#a1a1aa',
    textMuted: '#52525b',
    accent: '#818cf8',
    accentSecondary: '#c084fc',
    cardBg: '#18181b',
    cardBorder: '#27272a',
    success: '#4ade80',
    warning: '#fbbf24',
    error: '#f87171',
  },
  cyberpunk: {
    bgGradient: ['#0a0a0f', '#1a0a2e'],
    gridColor: 'rgba(255,0,255,0.03)',
    textPrimary: '#00ffff',
    textSecondary: '#ff00ff',
    textMuted: '#666699',
    accent: '#00ffff',
    accentSecondary: '#ff00ff',
    cardBg: '#0f0f1a',
    cardBorder: '#330033',
    success: '#00ff88',
    warning: '#ffff00',
    error: '#ff0066',
  },
  matrix: {
    bgGradient: ['#000000', '#001100'],
    gridColor: 'rgba(0,255,0,0.03)',
    textPrimary: '#00ff00',
    textSecondary: '#00cc00',
    textMuted: '#006600',
    accent: '#00ff00',
    accentSecondary: '#00ff88',
    cardBg: '#001100',
    cardBorder: '#003300',
    success: '#00ff00',
    warning: '#88ff00',
    error: '#ff0000',
  },
  nord: {
    bgGradient: ['#2e3440', '#3b4252'],
    gridColor: 'rgba(255,255,255,0.02)',
    textPrimary: '#eceff4',
    textSecondary: '#d8dee9',
    textMuted: '#4c566a',
    accent: '#88c0d0',
    accentSecondary: '#81a1c1',
    cardBg: '#3b4252',
    cardBorder: '#434c5e',
    success: '#a3be8c',
    warning: '#ebcb8b',
    error: '#bf616a',
  },
};

// 城市名称中英文映射
const CITY_NAMES = {
  'Beijing': '北京', 'Shanghai': '上海', 'Guangzhou': '广州', 'Shenzhen': '深圳',
  'Hangzhou': '杭州', 'Chengdu': '成都', 'Wuhan': '武汉', "Xi'an": '西安',
  'Nanjing': '南京', 'Suzhou': '苏州', 'Hong Kong': '香港', 'Taipei': '台北',
  'Tokyo': '东京', 'Seoul': '首尔', 'Singapore': '新加坡', 'Bangkok': '曼谷',
  'New York': '纽约', 'San Francisco': '旧金山', 'Los Angeles': '洛杉矶',
  'Seattle': '西雅图', 'London': '伦敦', 'Paris': '巴黎', 'Berlin': '柏林',
  'Sydney': '悉尼', 'Toronto': '多伦多', 'Moscow': '莫斯科', 'Dubai': '迪拜',
};

// 浏览器吐槽
const BROWSER_ROASTS = {
  'Chrome': '还在用 Chrome？你的内存还好吗？🧠',
  'Firefox': 'Firefox 用户？看来是位注重隐私的极客 🦊',
  'Safari': 'Safari 用户？让我猜猜，你用的是 Mac？🍎',
  'Edge': 'Edge 用户！微软终于做对了一件事 📐',
  'Opera': 'Opera？GX 玩家还是老派网民？🎮',
  'Brave': 'Brave 用户？Web3 信徒 detected 🦁',
  'Arc': 'Arc 用户？设计师还是效率狂人？✨',
  'Vivaldi': 'Vivaldi！你一定是个定制狂人 🎨',
  'GitHub': '通过 GitHub 查看，你一定是来看我代码的吧？🐙',
  'Cloudflare': '来自 Cloudflare 边缘网络的问候 ☁️',
  'Unknown': '神秘浏览器？你在隐藏什么？🕵️',
};

// 设备类型评语
const DEVICE_COMMENTS = {
  'mobile': '📱 放下手机，休息一下眼睛吧，屏幕前的低头族',
  'tablet': '📲 平板用户？沙发上的惬意时光',
  'desktop': '🖥️ 桌面端访问，专业人士的选择',
  'bot': '🤖 检测到机器人访问。人类文明的最后一道防线将由我守护',
  'github': '🐙 正在被 GitHub 用户浏览，欢迎访问我的主页！',
  'proxy': '☁️ 通过 CDN 代理访问，来自云端的问候',
};

// GitHub 专属问候语
const GITHUB_GREETINGS = [
  '感谢访问我的 GitHub 主页！希望你能找到有趣的项目 ⭐',
  '你正在浏览我的 GitHub Profile，记得点个 Star 哦！',
  '欢迎来到我的代码世界！一起开源，一起进步 🚀',
  '嘿，GitHub 访客！今天也是 coding 的好日子 💻',
  '被 GitHub Camo 代理的问候：你好，陌生的开发者！',
];

// 时段问候语
const TIME_GREETINGS = {
  late_night: [
    '夜深了，{city}的灯火还没熄吗？早点睡吧，代码是写不完的 🌙',
    '凌晨{hour}点，{city}最安静的时刻。你是夜猫子，还是被 Bug 困住了？',
    '此刻的{city}正在沉睡，而你还在发光 ✨',
  ],
  early_morning: [
    '早安！你是刚起床，还是根本没睡？☀️',
    '{city}的第一缕阳光已经洒下，新的一天，新的 Bug 🌅',
    '清晨{hour}点，{city}正在苏醒。今天也要元气满满！',
  ],
  morning: [
    '上午好！{city}的打工人们都开始忙碌了 💼',
    'Morning！来杯咖啡开启高效的一天？☕',
    '{city}的早高峰应该结束了吧？该进入心流状态了 🧘',
  ],
  noon: [
    '午安！{city}此刻阳光正好，记得吃午饭 🍜',
    '中午了，该让大脑休息一下了 🧠',
    '饭点到了！外卖还是食堂？这是个问题 🤔',
  ],
  afternoon: [
    '这是{city}最困的时候。来杯冰美式？☕',
    '下午{hour}点，容易犯困的时刻。站起来走走？🚶',
    '午后时光，{city}的写字楼里弥漫着咖啡香 ☕',
  ],
  evening: [
    '傍晚了，{city}的天空开始变色，该下班了吧？🌆',
    '晚上好！今天的 TODO 清完了吗？✅',
    '{city}华灯初上，今日份的代码写完了吗？💻',
  ],
  night: [
    '夜幕降临{city}，是时候放松一下了 🌃',
    '晚上{hour}点，{city}的夜生活开始了。你呢？🎮',
    '夜深了，早点休息，明天又是新的一天 🌙',
  ],
};

// 今日宜
const GOOD_THINGS = [
  '重构祖传代码', '写详细的 README', '给开源项目点 Star ⭐', '早点下班回家',
  '尝试新技术栈', 'Code Review 同事代码', '整理浏览器书签', '清理 node_modules',
  '优化 SQL 查询', '写单元测试', '更新依赖版本', '备份重要数据',
  '学习新快捷键', '整理桌面文件', '给 Issue 分类', '画架构图',
  '写技术博客', '喝八杯水 💧', '摸鱼五分钟', '给同事买咖啡',
];

// 今日忌
const BAD_THINGS = [
  '周五下午部署上线 🚫', '不写注释直接提交', '硬编码 API Key', 'rm -rf / 任何操作',
  '忽略编译警告', '跳过代码审查', '在 main 分支直接开发', '不测试直接发布',
  '删除看不懂的代码', '通宵加班', '使用 !important', '嵌套超过3层回调',
  '忽略错误处理', '相信「在我电脑上是好的」', 'deadline 前重构', '边吃饭边写代码 🍜',
  '不锁屏离开工位', '复制 Stack Overflow 不看', '用生产环境调试', '忽略安全警告',
];

// 状态消息
const STATUS_MESSAGES = {
  sleeping: { text: 'Sleeping', color: 'warning' },
  coding: { text: 'Coding', color: 'success' },
  coffee: { text: 'Coffee Break', color: 'accent' },
  meeting: { text: 'In Meeting', color: 'error' },
  gaming: { text: 'Gaming', color: 'accentSecondary' },
};

// ============== 工具函数 ==============

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function getIpHash(ip) {
  const date = new Date().toISOString().split('T')[0];
  return hashCode(`${ip}-${date}`);
}

function parseUserAgent(ua) {
  const uaLower = ua.toLowerCase();
  
  // 检测是否是 GitHub Camo 代理
  // GitHub Camo User-Agent 格式: "github-camo (...)" 或 "Camo-Asset-Proxy/..."
  // 参考: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-anonymized-urls
  if (uaLower.includes('github-camo') || 
      uaLower.includes('github') ||
      uaLower.includes('camo')) {
    return {
      browser: 'GitHub',
      device: 'github',
      os: 'GitHub Camo',
      isGitHubProxy: true,
    };
  }
  
  // 检测其他常见代理/CDN/爬虫
  if (uaLower.includes('cloudflare') || uaLower.includes('cf-')) {
    return { browser: 'Cloudflare', device: 'proxy', os: 'CDN', isProxy: true };
  }
  
  // 检测图片代理服务
  if (uaLower.includes('imageproxy') || 
      uaLower.includes('camo') ||
      uaLower.includes('proxy')) {
    return { browser: 'Proxy', device: 'proxy', os: 'Image Proxy', isProxy: true };
  }
  
  // 检测浏览器 - 顺序很重要，先检测特殊浏览器
  let browser = 'Unknown';
  if (uaLower.includes('edg/') || uaLower.includes('edge/')) browser = 'Edge';
  else if (uaLower.includes('arc/')) browser = 'Arc';
  else if (uaLower.includes('brave')) browser = 'Brave';
  else if (uaLower.includes('vivaldi')) browser = 'Vivaldi';
  else if (uaLower.includes('opr/') || uaLower.includes('opera')) browser = 'Opera';
  else if (uaLower.includes('firefox/') || uaLower.includes('fxios')) browser = 'Firefox';
  else if (uaLower.includes('crios')) browser = 'Chrome'; // Chrome on iOS
  else if (uaLower.includes('chrome/') && !uaLower.includes('chromium')) browser = 'Chrome';
  else if (uaLower.includes('chromium')) browser = 'Chrome';
  else if (uaLower.includes('safari/') && !uaLower.includes('chrome')) browser = 'Safari';
  
  // 检测设备类型
  let device = 'desktop';
  if (uaLower.includes('mobile') || uaLower.includes('iphone') || 
      (uaLower.includes('android') && !uaLower.includes('tablet'))) {
    device = 'mobile';
  } else if (uaLower.includes('tablet') || uaLower.includes('ipad')) {
    device = 'tablet';
  } else if (uaLower.includes('bot') || uaLower.includes('crawler') || 
             uaLower.includes('spider') || uaLower.includes('curl') ||
             uaLower.includes('wget') || uaLower.includes('python')) {
    device = 'bot';
  }
  
  // 检测操作系统 - 更完整的匹配
  let os = 'Unknown';
  if (uaLower.includes('windows nt 10')) os = 'Windows 10/11';
  else if (uaLower.includes('windows nt 6.3')) os = 'Windows 8.1';
  else if (uaLower.includes('windows nt 6.2')) os = 'Windows 8';
  else if (uaLower.includes('windows nt 6.1')) os = 'Windows 7';
  else if (uaLower.includes('windows')) os = 'Windows';
  else if (uaLower.includes('mac os x') || uaLower.includes('macintosh')) os = 'macOS';
  else if (uaLower.includes('cros')) os = 'ChromeOS';
  else if (uaLower.includes('android')) os = 'Android';
  else if (uaLower.includes('iphone') || uaLower.includes('ipad') || uaLower.includes('ipod')) os = 'iOS';
  else if (uaLower.includes('linux')) os = 'Linux';
  else if (uaLower.includes('ubuntu')) os = 'Ubuntu';
  else if (uaLower.includes('fedora')) os = 'Fedora';
  else if (uaLower.includes('freebsd')) os = 'FreeBSD';
  
  return { browser, device, os, isGitHubProxy: false, isProxy: false };
}

function getTimePeriod(hour) {
  if (hour >= 0 && hour < 5) return 'late_night';
  if (hour >= 5 && hour < 8) return 'early_morning';
  if (hour >= 8 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 13) return 'noon';
  if (hour >= 13 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

function getStatus(hour) {
  if (hour >= 0 && hour < 6) return STATUS_MESSAGES.sleeping;
  if (hour >= 6 && hour < 9) return STATUS_MESSAGES.coffee;
  if (hour >= 9 && hour < 12) return STATUS_MESSAGES.coding;
  if (hour >= 12 && hour < 14) return STATUS_MESSAGES.coffee;
  if (hour >= 14 && hour < 18) return STATUS_MESSAGES.coding;
  if (hour >= 18 && hour < 20) return STATUS_MESSAGES.meeting;
  return STATUS_MESSAGES.gaming;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function wrapText(text, maxChars = 35) {
  const lines = [];
  let current = '';
  
  for (const char of text) {
    current += char;
    // 中文字符算2个字符宽度
    const width = [...current].reduce((acc, c) => acc + (c.charCodeAt(0) > 127 ? 2 : 1), 0);
    if (width >= maxChars) {
      lines.push(current);
      current = '';
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ============== SVG 生成 ==============

function generateSVG(visitorInfo, theme = 'dark') {
  const t = THEMES[theme] || THEMES.dark;
  const width = 500;
  const height = 380;
  
  const city = visitorInfo.city || 'Unknown';
  const cityCN = CITY_NAMES[city] || city;
  const hour = visitorInfo.hour || 12;
  const ipHash = visitorInfo.ipHash || 0;
  const isGitHubProxy = visitorInfo.isGitHubProxy || false;
  
  // 获取时段问候 - GitHub 代理使用专属问候语
  let greeting;
  if (isGitHubProxy) {
    greeting = GITHUB_GREETINGS[ipHash % GITHUB_GREETINGS.length];
  } else {
    const period = getTimePeriod(hour);
    const greetings = TIME_GREETINGS[period];
    greeting = greetings[ipHash % greetings.length]
      .replace('{city}', cityCN)
      .replace('{hour}', hour);
  }
  
  // 获取今日运势
  const goodThing = GOOD_THINGS[ipHash % GOOD_THINGS.length];
  const badThing = BAD_THINGS[(ipHash * 7) % BAD_THINGS.length];
  const bugRate = ((ipHash % 100) / 1000).toFixed(3);
  
  // 获取状态
  const status = getStatus(hour);
  
  // 设备和浏览器信息
  const deviceComment = DEVICE_COMMENTS[visitorInfo.device] || DEVICE_COMMENTS.desktop;
  const browserRoast = BROWSER_ROASTS[visitorInfo.browser] || BROWSER_ROASTS.Unknown;
  
  // 建议
  let advice = '';
  if (parseFloat(bugRate) < 0.03) {
    advice = '运势极佳，建议尝试高难度重构 🚀';
  } else if (parseFloat(bugRate) < 0.06) {
    advice = '运势平稳，适合日常开发 💻';
  } else {
    advice = '谨慎行事，多写测试用例 🧪';
  }
  
  // IP 脱敏
  const ip = visitorInfo.ip || 'Unknown';
  const maskedIp = ip.includes('.') 
    ? ip.split('.').slice(0, 2).join('.') + '.*.*'
    : ip.slice(0, 8) + '...';
  
  // 生成时间 - 显示用户本地时间
  const localTimeStr = visitorInfo.localTimeStr || new Date().toISOString().replace('T', ' ').slice(0, 19);
  const timezone = visitorInfo.timezone || 'UTC';
  // 简化时区显示
  const tzAbbr = timezone.includes('/') ? timezone.split('/').pop().replace('_', ' ') : timezone;
  
  // 包装问候语文本
  const greetingLines = wrapText(greeting, 38);
  
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${t.bgGradient[0]}"/>
      <stop offset="100%" style="stop-color:${t.bgGradient[1]}"/>
    </linearGradient>
    <linearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${t.cardBg}"/>
      <stop offset="100%" style="stop-color:${t.bgGradient[1]}"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- 背景 -->
  <rect width="100%" height="100%" fill="url(#bg)"/>
  
  <!-- 网格 -->
  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="${t.gridColor}" stroke-width="1"/>
  </pattern>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  
  <!-- 装饰圆点 -->
  <circle cx="${width - 25}" cy="22" r="5" fill="${t.error}"/>
  <circle cx="${width - 40}" cy="22" r="5" fill="${t.warning}"/>
  <circle cx="${width - 55}" cy="22" r="5" fill="${t.success}"/>
  
  <!-- 标题 -->
  <text x="20" y="32" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="bold" fill="${t.accent}" filter="url(#glow)">
    🔮 赛博占卜 · Cyber Fortune
  </text>
  
  <!-- 分隔线 -->
  <line x1="20" y1="48" x2="${width - 20}" y2="48" stroke="${t.cardBorder}" stroke-width="2"/>
  
  <!-- 身份识别区 -->
  <text x="20" y="72" font-family="system-ui, sans-serif" font-size="13" fill="${t.textPrimary}">
    ${isGitHubProxy 
      ? '🐙 你正在通过 GitHub 查看这张卡片'
      : `📍 原来你也在 ${escapeHtml(cityCN)}。此时此刻，我们共享一片天空。`}
  </text>
  
  <text x="20" y="94" font-family="system-ui, sans-serif" font-size="12" fill="${t.textSecondary}">
    ${escapeHtml(deviceComment)}
  </text>
  
  <text x="20" y="114" font-family="system-ui, sans-serif" font-size="12" fill="${t.textSecondary}">
    🌐 ${escapeHtml(browserRoast)}
  </text>
  
  <!-- 环境感知卡片 -->
  <rect x="20" y="130" width="${width - 40}" height="${greetingLines.length * 22 + 20}" rx="10" ry="10" 
        fill="url(#cardGradient)" stroke="${t.cardBorder}" stroke-width="1"/>
  
  ${greetingLines.map((line, i) => `
  <text x="32" y="${152 + i * 22}" font-family="system-ui, sans-serif" font-size="13" fill="${t.textPrimary}">
    ${escapeHtml(line)}
  </text>
  `).join('')}
  
  <!-- 赛博占卜区 -->
  <text x="20" y="${175 + greetingLines.length * 22}" font-family="system-ui, sans-serif" font-size="15" font-weight="bold" fill="${t.accentSecondary}">
    🎴 今日运势
  </text>
  
  <text x="20" y="${200 + greetingLines.length * 22}" font-family="system-ui, sans-serif" font-size="13" fill="${t.success}">
    ✅ 宜：${escapeHtml(goodThing)}
  </text>
  
  <text x="20" y="${222 + greetingLines.length * 22}" font-family="system-ui, sans-serif" font-size="13" fill="${t.error}">
    ❌ 忌：${escapeHtml(badThing)}
  </text>
  
  <text x="20" y="${247 + greetingLines.length * 22}" font-family="system-ui, sans-serif" font-size="11" fill="${t.textMuted}">
    📊 基于你的 IP 算力，今日 Bug 发生率：${bugRate}%
  </text>
  
  <text x="20" y="${267 + greetingLines.length * 22}" font-family="system-ui, sans-serif" font-size="12" fill="${t.warning}">
    💡 ${escapeHtml(advice)}
  </text>
  
  <!-- 底部信息区 -->
  <line x1="20" y1="${290 + greetingLines.length * 22}" x2="${width - 20}" y2="${290 + greetingLines.length * 22}" 
        stroke="${t.cardBorder}" stroke-width="1"/>
  
  <text x="20" y="${310 + greetingLines.length * 22}" font-family="monospace" font-size="10" fill="${t.textMuted}">
    IP: ${maskedIp} | OS: ${visitorInfo.os || 'Unknown'} | Region: ${visitorInfo.country || 'Unknown'}
  </text>
  
  <text x="20" y="${328 + greetingLines.length * 22}" font-family="monospace" font-size="10" fill="${t.textMuted}">
    Generated: ${localTimeStr} (${tzAbbr})
  </text>
  
  <!-- 状态指示灯 -->
  <circle cx="${width - 90}" cy="${323 + greetingLines.length * 22}" r="4" fill="${t[status.color]}">
    <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite"/>
  </circle>
  <text x="${width - 80}" y="${328 + greetingLines.length * 22}" font-family="monospace" font-size="10" fill="${t[status.color]}">
    ${status.text}
  </text>
</svg>`;

  return svg.trim();
}

// ============== HTML 首页 ==============

function generateHomePage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🔮 赛博占卜 - Cyber Fortune</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace;
      background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%);
      color: #e4e4e7;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    h1 {
      font-size: 2.5em;
      background: linear-gradient(90deg, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }
    .subtitle { color: #a1a1aa; margin-bottom: 40px; text-align: center; }
    .card-container {
      background: #18181b;
      border: 1px solid #27272a;
      border-radius: 16px;
      padding: 30px;
      max-width: 560px;
      width: 100%;
    }
    .preview-img {
      width: 100%;
      border-radius: 12px;
      margin-bottom: 20px;
      box-shadow: 0 0 40px rgba(129, 140, 248, 0.2);
    }
    .themes {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .theme-btn {
      padding: 10px 16px;
      border: 1px solid #27272a;
      background: #0f0f1a;
      color: #e4e4e7;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      font-family: inherit;
    }
    .theme-btn:hover { border-color: #818cf8; }
    .theme-btn.active { border-color: #818cf8; background: rgba(129, 140, 248, 0.1); }
    .code-block {
      background: #0f0f1a;
      padding: 15px;
      border-radius: 8px;
      overflow-x: auto;
      font-size: 13px;
      border: 1px solid #27272a;
      margin-bottom: 15px;
    }
    .code-block code { color: #4ade80; }
    .copy-btn {
      width: 100%;
      padding: 12px;
      background: #27272a;
      border: 1px solid #3f3f46;
      color: #e4e4e7;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      font-family: inherit;
    }
    .copy-btn:hover { background: #3f3f46; }
    .copy-btn.copied { background: #166534; border-color: #22c55e; }
    .footer { margin-top: 40px; color: #52525b; font-size: 14px; text-align: center; }
    a { color: #818cf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid #27272a;
    }
    .feature {
      background: #0f0f1a;
      padding: 12px;
      border-radius: 8px;
      text-align: center;
      font-size: 12px;
    }
    .feature-icon { font-size: 20px; margin-bottom: 5px; }
  </style>
</head>
<body>
  <h1>🔮 赛博占卜</h1>
  <p class="subtitle">Cyber Fortune - 程序员的每日运势<br>基于你的 IP、位置、时间，生成专属占卜卡片</p>
  
  <div class="card-container">
    <img id="preview" class="preview-img" src="/api/card.svg?theme=dark" alt="Cyber Fortune Card">
    
    <div class="themes">
      <button class="theme-btn active" onclick="setTheme('dark')">🌙 Dark</button>
      <button class="theme-btn" onclick="setTheme('cyberpunk')">💜 Cyberpunk</button>
      <button class="theme-btn" onclick="setTheme('matrix')">💚 Matrix</button>
      <button class="theme-btn" onclick="setTheme('nord')">❄️ Nord</button>
    </div>
    
    <p style="margin-bottom: 10px; color: #a1a1aa; font-size: 14px;">📋 嵌入到你的 GitHub README:</p>
    <div class="code-block">
      <code id="embedCode">![Cyber Fortune](https://${typeof location !== 'undefined' ? location.host : 'your-worker.workers.dev'}/api/card.svg)</code>
    </div>
    <button class="copy-btn" onclick="copyCode()">📋 复制代码</button>
    
    <div class="features">
      <div class="feature">
        <div class="feature-icon">📍</div>
        <div>地理位置识别</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🕐</div>
        <div>时区感知问候</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🎴</div>
        <div>每日运势占卜</div>
      </div>
      <div class="feature">
        <div class="feature-icon">🎨</div>
        <div>多主题切换</div>
      </div>
    </div>
  </div>
  
  <p class="footer">
    Powered by <a href="https://developers.cloudflare.com/workers/" target="_blank">Cloudflare Workers</a><br>
    <a href="https://github.com" target="_blank">View on GitHub</a>
  </p>
  
  <script>
    function setTheme(theme) {
      document.getElementById('preview').src = '/api/card.svg?theme=' + theme + '&t=' + Date.now();
      document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');
      updateEmbedCode(theme);
    }
    
    function updateEmbedCode(theme) {
      const host = location.host;
      const themeParam = theme !== 'dark' ? '?theme=' + theme : '';
      document.getElementById('embedCode').textContent = 
        '![Cyber Fortune](https://' + host + '/api/card.svg' + themeParam + ')';
    }
    
    function copyCode() {
      const code = document.getElementById('embedCode').textContent;
      navigator.clipboard.writeText(code).then(() => {
        const btn = document.querySelector('.copy-btn');
        btn.textContent = '✅ 已复制!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = '📋 复制代码';
          btn.classList.remove('copied');
        }, 2000);
      });
    }
  </script>
</body>
</html>`;
}

// ============== 请求处理 ==============

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // 首页
    if (path === '/' || path === '') {
      return new Response(generateHomePage(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    
    // API: 生成卡片
    if (path === '/api/card.svg' || path === '/api/card') {
      const theme = url.searchParams.get('theme') || 'dark';
      
      // 获取访客信息
      const cf = request.cf || {};
      const headers = request.headers;
      const userAgent = headers.get('user-agent') || '';
      const clientIp = headers.get('cf-connecting-ip') || 
                       headers.get('x-real-ip') || 
                       '127.0.0.1';
      
      // 解析 User-Agent
      const uaInfo = parseUserAgent(userAgent);
      
      // 计算本地时间
      let localHour = new Date().getUTCHours();
      let localTimeStr = '';
      const timezone = cf.timezone || 'UTC';
      
      try {
        const now = new Date();
        // 使用 Intl.DateTimeFormat 获取更准确的本地时间
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          hour: 'numeric',
          minute: 'numeric',
          hour12: false,
        });
        const parts = formatter.formatToParts(now);
        const hourPart = parts.find(p => p.type === 'hour');
        if (hourPart) {
          localHour = parseInt(hourPart.value, 10);
        }
        
        // 生成完整的本地时间字符串
        const fullFormatter = new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        localTimeStr = fullFormatter.format(now).replace(',', '');
      } catch (e) {
        // 如果时区解析失败，根据国家代码估算时区
        const countryOffsets = {
          'CN': 8, 'JP': 9, 'KR': 9, 'SG': 8, 'HK': 8, 'TW': 8,
          'US': -5, 'CA': -5, 'MX': -6,
          'GB': 0, 'DE': 1, 'FR': 1, 'IT': 1, 'ES': 1,
          'AU': 10, 'NZ': 12,
          'IN': 5.5, 'RU': 3,
        };
        const offset = countryOffsets[cf.country] || 0;
        const utcHour = new Date().getUTCHours();
        localHour = (utcHour + Math.floor(offset) + 24) % 24;
        
        const now = new Date();
        now.setHours(now.getUTCHours() + offset);
        localTimeStr = now.toISOString().replace('T', ' ').slice(0, 19);
      }
      
      const visitorInfo = {
        ip: clientIp,
        ipHash: getIpHash(clientIp),
        city: cf.city || 'Unknown',
        country: cf.country || 'Unknown',
        region: cf.region || 'Unknown',
        timezone: timezone,
        hour: localHour,
        localTimeStr: localTimeStr,
        browser: uaInfo.browser,
        device: uaInfo.device,
        os: uaInfo.os,
        isGitHubProxy: uaInfo.isGitHubProxy || false,
        isProxy: uaInfo.isProxy || false,
      };
      
      const svg = generateSVG(visitorInfo, theme);
      
      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=300', // 缓存5分钟
          'X-Generated-By': 'Cyber-Fortune-Workers',
        },
      });
    }
    
    // API: 获取访客信息 (调试用)
    if (path === '/api/info') {
      const cf = request.cf || {};
      const userAgent = request.headers.get('user-agent') || '';
      const uaInfo = parseUserAgent(userAgent);
      
      // 计算本地时间
      const timezone = cf.timezone || 'UTC';
      let localHour = new Date().getUTCHours();
      let localTimeStr = '';
      
      try {
        const now = new Date();
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          hour: 'numeric',
          minute: 'numeric',
          hour12: false,
        });
        const parts = formatter.formatToParts(now);
        const hourPart = parts.find(p => p.type === 'hour');
        if (hourPart) {
          localHour = parseInt(hourPart.value, 10);
        }
        localTimeStr = new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          hour12: false,
        }).format(now);
      } catch (e) {
        localTimeStr = 'Error: ' + e.message;
      }
      
      return new Response(JSON.stringify({
        cf: {
          city: cf.city,
          country: cf.country,
          region: cf.region,
          timezone: cf.timezone,
          colo: cf.colo,
          latitude: cf.latitude,
          longitude: cf.longitude,
        },
        parsed: {
          browser: uaInfo.browser,
          device: uaInfo.device,
          os: uaInfo.os,
          localHour: localHour,
          localTimeStr: localTimeStr,
          timePeriod: getTimePeriod(localHour),
        },
        raw: {
          userAgent: userAgent,
          ip: request.headers.get('cf-connecting-ip') || 'unknown',
        },
      }, null, 2), {
        headers: { 'Content-Type': 'application/json' },
      });
    }
    
    // 健康检查
    if (path === '/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        service: 'cyber-fortune',
        runtime: 'cloudflare-workers',
      }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }
    
    // 404
    return new Response('Not Found', { status: 404 });
  },
};