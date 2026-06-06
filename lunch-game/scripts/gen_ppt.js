/**
 * Generate project presentation PPT for 干饭盲选社
 * Usage: node scripts/gen_ppt.js
 */
const pptxgen = require('C:/Users/LENOVO/AppData/Roaming/npm/node_modules/pptxgenjs');

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.author = '干饭盲选社';
pres.title = '干饭盲选社 — 趣味午餐决策小程序';

// =================================================================
// Color palette
// =================================================================
const C = {
  orange:      'FF6B35',
  orangeLight: 'FFA726',
  orangePale:  'FFF3E0',
  dark:        '2D1F1A',
  darkBlue:    '1A1A2E',
  white:       'FFFFFF',
  cream:       'FFFAF5',
  grayLight:   'F5F5F5',
  grayMid:     'E0E0E0',
  grayText:    '888888',
  textDark:    '333333',
  textMid:     '666666',
  red:         'F44336',
  green:       '00A896',
  gold:        'FFD54F',
};

// Helpers
const makeShadow = () => ({ type: 'outer', color: '000000', blur: 4, offset: 1.5, angle: 135, opacity: 0.08 });

// =================================================================
// Slide 1 — COVER (dark background)
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.dark };

  // Large decorative circle (orange gradient feel via opacity)
  s.addShape(pres.shapes.OVAL, {
    x: 7.2, y: -1.5, w: 4.5, h: 4.5,
    fill: { color: C.orange, transparency: 30 },
  });
  s.addShape(pres.shapes.OVAL, {
    x: -0.8, y: 3.2, w: 3.0, h: 3.0,
    fill: { color: C.orangeLight, transparency: 60 },
  });

  // Vertical accent bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 1.2, y: 1.2, w: 0.06, h: 2.8,
    fill: { color: C.orange },
  });

  // Title
  s.addText('干饭盲选社', {
    x: 1.6, y: 1.2, w: 6, h: 1.1,
    fontSize: 52, fontFace: 'Microsoft YaHei', color: C.white, bold: true, margin: 0,
  });

  // Subtitle
  s.addText('微信小程序 · 趣味午餐决策工具', {
    x: 1.6, y: 2.3, w: 6, h: 0.6,
    fontSize: 22, fontFace: 'Microsoft YaHei', color: C.orangeLight, margin: 0,
  });

  // Tag line
  s.addText('让每一餐都充满惊喜', {
    x: 1.6, y: 3.0, w: 6, h: 0.5,
    fontSize: 16, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
  });

  // Bottom icons row
  const emojis = ['🎁', '🎡', '🎫', '🎋'];
  emojis.forEach((emoji, i) => {
    s.addText(emoji, {
      x: 1.6 + i * 1.0, y: 4.2, w: 0.8, h: 0.6,
      fontSize: 28, align: 'center',
    });
  });
})();

// =================================================================
// Slide 2 — PROJECT OVERVIEW
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  // Top accent bar
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange },
  });

  // Section title
  s.addText('项目概述', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText('Project Overview', {
    x: 0.7, y: 0.95, w: 5, h: 0.4,
    fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
  });

  // Left column — Problem & Solution
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 1.6, w: 4.2, h: 3.2,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  // Left accent on card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 1.6, w: 0.06, h: 3.2,
    fill: { color: C.orange },
  });

  s.addText('🤔 核心问题', {
    x: 1.1, y: 1.8, w: 3.5, h: 0.5,
    fontSize: 18, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText([
    { text: '"今天吃什么？" 是每个上班族和学生党的每日灵魂拷问', options: { breakLine: true, fontSize: 14, color: C.textMid } },
    { text: '', options: { breakLine: true, fontSize: 8 } },
    { text: '选择困难症 + 有限的午餐时间 = 决策疲劳', options: { fontSize: 14, color: C.textMid } },
  ], { x: 1.1, y: 2.35, w: 3.5, h: 1.2, fontFace: 'Microsoft YaHei', valign: 'top', margin: 0 });

  s.addText('💡 解决方案', {
    x: 1.1, y: 3.5, w: 3.5, h: 0.5,
    fontSize: 18, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText('四种趣味游戏模式帮你随机决定 — 告别纠结，拥抱惊喜！', {
    x: 1.1, y: 3.9, w: 3.5, h: 0.7,
    fontSize: 14, fontFace: 'Microsoft YaHei', color: C.textMid, valign: 'top', margin: 0,
  });

  // Right column — Target & Platform
  // Target users card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.2, y: 1.6, w: 4.1, h: 1.4,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  s.addText('🎯 目标用户', {
    x: 5.5, y: 1.75, w: 3.5, h: 0.4,
    fontSize: 18, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText([
    { text: '上班族', options: { bullet: true, breakLine: true, fontSize: 14, color: C.textMid } },
    { text: '学生党', options: { bullet: true, breakLine: true, fontSize: 14, color: C.textMid } },
    { text: '选择困难户', options: { bullet: true, fontSize: 14, color: C.textMid } },
  ], { x: 5.7, y: 2.2, w: 3.2, h: 0.7, fontFace: 'Microsoft YaHei', margin: 0 });

  // Platform card
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.2, y: 3.25, w: 4.1, h: 1.55,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  s.addText('⚙ 技术平台', {
    x: 5.5, y: 3.4, w: 3.5, h: 0.4,
    fontSize: 18, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText([
    { text: '微信小程序原生框架', options: { bullet: true, breakLine: true, fontSize: 14, color: C.textMid } },
    { text: '基础库版本 2.30.0', options: { bullet: true, breakLine: true, fontSize: 14, color: C.textMid } },
    { text: '纯前端实现，无需后端', options: { bullet: true, fontSize: 14, color: C.textMid } },
  ], { x: 5.7, y: 3.85, w: 3.2, h: 0.8, fontFace: 'Microsoft YaHei', margin: 0 });
})();

// =================================================================
// Slide 3 — TECH ARCHITECTURE
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange } });
  s.addText('技术架构', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText('Technical Architecture', {
    x: 0.7, y: 0.95, w: 5, h: 0.4, fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
  });

  // Left side — Architecture diagram as styled cards
  const archItems = [
    { icon: 'Canvas 2D API', desc: '大转盘 · 刮刮乐', color: C.orange },
    { icon: 'CSS 3D', desc: '盲盒开盒动画', color: C.orangeLight },
    { icon: 'wx.Storage', desc: '本地数据持久化', color: C.gold },
  ];

  archItems.forEach((item, i) => {
    const yBase = 1.6 + i * 1.05;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: yBase, w: 3.8, h: 0.85,
      fill: { color: C.white }, shadow: makeShadow(),
    });
    s.addShape(pres.shapes.RECTANGLE, {
      x: 0.7, y: yBase, w: 0.06, h: 0.85,
      fill: { color: item.color },
    });
    s.addText(item.icon, {
      x: 1.1, y: yBase + 0.05, w: 3.2, h: 0.4,
      fontSize: 16, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
    });
    s.addText(item.desc, {
      x: 1.1, y: yBase + 0.44, w: 3.2, h: 0.35,
      fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
    });
  });

  // Right side — Project structure
  s.addShape(pres.shapes.RECTANGLE, {
    x: 4.8, y: 1.6, w: 4.5, h: 3.5,
    fill: { color: C.darkBlue }, shadow: makeShadow(),
  });
  s.addText('📁 项目结构', {
    x: 5.1, y: 1.8, w: 4.0, h: 0.45,
    fontSize: 16, fontFace: 'Microsoft YaHei', color: C.white, bold: true, margin: 0,
  });

  const codeLines = [
    'components/',
    '  game-wheel/      大转盘',
    '  game-scratch/    刮刮乐',
    '  game-blindbox/   盲盒',
    '',
    'pages/',
    '  index/           首页',
    '  food-manage/     美食管理',
    '  history/         历史记录',
    '',
    'utils/',
    '  storage.js       数据存储',
    '  constants.js     内置菜品库',
    '  random.js        随机算法',
  ];

  s.addText(codeLines.map((line, i) => ({
    text: line,
    options: { breakLine: true, fontSize: 10.5, color: line.startsWith('  ') ? C.grayText : C.orangeLight, fontFace: 'Consolas' },
  })), {
    x: 5.1, y: 2.4, w: 4.0, h: 2.5,
    valign: 'top', margin: 0,
  });
})();

// =================================================================
// Slide 4 — FOUR GAME MODES (2x2 grid)
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange } });
  s.addText('四种游戏模式', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText('Four Game Modes', {
    x: 0.7, y: 0.95, w: 5, h: 0.4, fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
  });

  const modes = [
    {
      emoji: '🎁', title: '盲盒', subtitle: 'Blind Box',
      desc: '3D 礼盒 CSS 动画\n弹跳 → 开盖 → 菜品弹出',
      flow: '4 阶段状态机驱动',
    },
    {
      emoji: '🎡', title: '大转盘', subtitle: 'Spinning Wheel',
      desc: 'Canvas 2D 旋转动画\n扇形分区，物理缓出',
      flow: '4~6 圈旋转 + 缓出函数',
    },
    {
      emoji: '🎫', title: '刮刮乐', subtitle: 'Scratch Card',
      desc: 'Canvas 涂层擦除\n60% 自动揭开，0.3s 淡出',
      flow: 'destination-out 合成',
    },
    {
      emoji: '🎋', title: '抽签', subtitle: 'Draw Lots',
      desc: '直接随机抽取\nFisher-Yates 洗牌算法',
      flow: '支持多选 (1~5 个)',
    },
  ];

  modes.forEach((m, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const xBase = 0.7 + col * 4.45;
    const yBase = 1.6 + row * 1.85;

    // Card background
    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase, y: yBase, w: 4.15, h: 1.65,
      fill: { color: C.white }, shadow: makeShadow(),
    });

    // Emoji circle
    s.addShape(pres.shapes.OVAL, {
      x: xBase + 0.25, y: yBase + 0.22, w: 0.8, h: 0.8,
      fill: { color: C.orangePale },
    });
    s.addText(m.emoji, {
      x: xBase + 0.25, y: yBase + 0.22, w: 0.8, h: 0.8,
      fontSize: 30, align: 'center', valign: 'middle', margin: 0,
    });

    // Title
    s.addText(m.title, {
      x: xBase + 1.2, y: yBase + 0.2, w: 2.5, h: 0.4,
      fontSize: 20, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
    });
    s.addText(m.subtitle, {
      x: xBase + 1.2, y: yBase + 0.55, w: 2.5, h: 0.3,
      fontSize: 11, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
    });

    // Description
    s.addText(m.desc, {
      x: xBase + 1.2, y: yBase + 0.9, w: 2.6, h: 0.55,
      fontSize: 13, fontFace: 'Microsoft YaHei', color: C.textMid, margin: 0, valign: 'top',
    });

    // Bottom tag
    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase + 0.25, y: yBase + 1.3, w: 3.5, h: 0.01,
      fill: { color: C.orangePale },
    });
    s.addText(m.flow, {
      x: xBase + 0.25, y: yBase + 1.36, w: 3.6, h: 0.25,
      fontSize: 11, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
    });
  });
})();

// =================================================================
// Slide 5 — CORE FEATURES
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange } });
  s.addText('核心功能', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });

  const features = [
    { emoji: '📚', title: '9 大内置美食分类', desc: '米饭套餐 · 面食粉类 · 火锅冒菜 · 炸鸡汉堡 · 日料寿司 · 韩餐烤肉 · 小吃凉菜 · 甜品饮品 · 粥汤类，共 80+ 道菜品' },
    { emoji: '✏️', title: '自定义美食管理', desc: '添加 / 编辑 / 删除自定义菜品，左滑删除交互，XSS 输入过滤，trim 规范化存储' },
    { emoji: '📋', title: '历史记录追溯', desc: '统计面板（今日/本周/总计/最爱）· 详情弹窗 · "再来一次"一键回填筛选条件 + 模式 + 数量，自动跳转首页抽取' },
    { emoji: '💾', title: '筛选持久化', desc: '分类多选筛选 + 抽取数量（1/2/3/5）自动保存，下次打开小程序自动恢复上次筛选配置' },
    { emoji: '📳', title: '触觉反馈系统', desc: 'wx.vibrateShort() / wx.vibrateLong() 贯穿交互全流程 — 点击、开盒、旋转、刮开、揭晓结果' },
  ];

  features.forEach((f, i) => {
    const yBase = 1.5 + i * 0.78;

    // Emoji circle
    s.addShape(pres.shapes.OVAL, {
      x: 0.7, y: yBase + 0.05, w: 0.55, h: 0.55,
      fill: { color: C.orangePale },
    });
    s.addText(f.emoji, {
      x: 0.7, y: yBase + 0.05, w: 0.55, h: 0.55,
      fontSize: 22, align: 'center', valign: 'middle', margin: 0,
    });

    // Content
    s.addText(f.title, {
      x: 1.5, y: yBase, w: 7.5, h: 0.35,
      fontSize: 17, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
    });
    s.addText(f.desc, {
      x: 1.5, y: yBase + 0.35, w: 7.5, h: 0.35,
      fontSize: 12, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0, valign: 'top',
    });
  });
})();

// =================================================================
// Slide 6 — GAME COMPONENTS DETAIL
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.dark };

  s.addText('游戏组件详解', {
    x: 0.7, y: 0.4, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.white, bold: true, margin: 0,
  });
  s.addText('Component Deep Dive', {
    x: 0.7, y: 0.95, w: 5, h: 0.4, fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, margin: 0,
  });

  const comps = [
    {
      emoji: '🎁', name: 'game-blindbox',
      title: '纯 CSS 3D 动画',
      items: ['perspective: 800rpx 透视', 'rotateX(115deg) 盒盖翻转', 'cubic-bezier 弹性弹出', '4 阶段状态机精确控制'],
    },
    {
      emoji: '🎡', name: 'game-wheel',
      title: 'Canvas 2D 旋转引擎',
      items: ['12 扇区动态绘制', '暖色渐变调色板', '4~6 圈 + easeOutQuart', 'requestAnimationFrame'],
    },
    {
      emoji: '🎫', name: 'game-scratch',
      title: 'Canvas 涂层擦除',
      items: ['destination-out 合成', 'getImageData 像素采样', '60% 阈值自动揭开', '0.3s CSS 淡出动画'],
    },
  ];

  comps.forEach((c, i) => {
    const xBase = 0.5 + i * 3.1;
    const yBase = 1.6;

    // Card
    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase, y: yBase, w: 2.85, h: 3.4,
      fill: { color: '2A2522' },
    });

    // Top accent
    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase, y: yBase, w: 2.85, h: 0.04,
      fill: { color: C.orange },
    });

    // Emoji
    s.addText(c.emoji, {
      x: xBase, y: yBase + 0.3, w: 2.85, h: 0.7,
      fontSize: 40, align: 'center', valign: 'middle', margin: 0,
    });

    // Name tag
    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase + 0.4, y: yBase + 1.0, w: 2.05, h: 0.4,
      fill: { color: C.orange, transparency: 80 },
    });
    s.addText(c.name, {
      x: xBase + 0.4, y: yBase + 1.0, w: 2.05, h: 0.4,
      fontSize: 10, fontFace: 'Consolas', color: C.orangeLight, align: 'center', valign: 'middle', margin: 0,
    });

    // Title
    s.addText(c.title, {
      x: xBase + 0.2, y: yBase + 1.6, w: 2.45, h: 0.4,
      fontSize: 15, fontFace: 'Microsoft YaHei', color: C.white, bold: true, margin: 0,
    });

    // Bullet items
    s.addText(c.items.map((item, j) => ({
      text: item,
      options: { bullet: true, breakLine: j < c.items.length - 1, fontSize: 12, color: C.grayMid },
    })), {
      x: xBase + 0.3, y: yBase + 2.1, w: 2.35, h: 1.1,
      fontFace: 'Microsoft YaHei', valign: 'top', margin: 0,
    });
  });
})();

// =================================================================
// Slide 7 — DATA MANAGEMENT
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange } });
  s.addText('数据管理', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });

  // Left - Storage architecture
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.7, y: 1.5, w: 4.2, h: 3.3,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  s.addText('📦 存储模块 (storage.js)', {
    x: 1.0, y: 1.7, w: 3.6, h: 0.45,
    fontSize: 17, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });

  const keys = [
    { key: 'custom_foods', desc: '自定义美食列表', struct: '{id, name, category, createTime}' },
    { key: 'history', desc: '历史抽取记录', struct: '{id, foodName, category, time, mode, quantity}' },
    { key: 'filter_config', desc: '筛选配置', struct: '{categories, quantity, ...}' },
  ];

  keys.forEach((k, i) => {
    const yBase = 2.3 + i * 0.85;
    s.addShape(pres.shapes.RECTANGLE, {
      x: 1.0, y: yBase, w: 3.6, h: 0.7,
      fill: { color: C.grayLight },
    });
    s.addText(k.key, {
      x: 1.15, y: yBase + 0.05, w: 3.3, h: 0.28,
      fontSize: 12, fontFace: 'Consolas', color: C.orange, bold: true, margin: 0,
    });
    s.addText(k.desc, {
      x: 1.15, y: yBase + 0.32, w: 3.3, h: 0.2,
      fontSize: 12, fontFace: 'Microsoft YaHei', color: C.textMid, margin: 0,
    });
    s.addText(k.struct, {
      x: 1.15, y: yBase + 0.5, w: 3.3, h: 0.18,
      fontSize: 9, fontFace: 'Consolas', color: C.grayText, margin: 0,
    });
  });

  // Right - Cross page & built-in DB
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.2, y: 1.5, w: 4.1, h: 1.4,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  s.addText('🔗 跨页面通信', {
    x: 5.5, y: 1.7, w: 3.5, h: 0.4,
    fontSize: 17, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText([
    { text: '历史页 → app.globalData.pendingDraw', options: { breakLine: true, fontSize: 13, color: C.textMid } },
    { text: '首页 onShow 检测 → 回填筛选', options: { breakLine: true, fontSize: 13, color: C.textMid } },
    { text: '自动触发 onDecide() 抽取', options: { fontSize: 13, color: C.textMid } },
  ], { x: 5.7, y: 2.2, w: 3.3, h: 0.6, fontFace: 'Microsoft YaHei', bullet: false, margin: 0 });

  // Built-in DB
  s.addShape(pres.shapes.RECTANGLE, {
    x: 5.2, y: 3.15, w: 4.1, h: 1.65,
    fill: { color: C.white }, shadow: makeShadow(),
  });
  s.addText('🍲 内置菜品库 (constants.js)', {
    x: 5.5, y: 3.35, w: 3.5, h: 0.4,
    fontSize: 17, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });
  s.addText('BUILTIN_FOODS = 9 分类 × 80+ 菜品\nCATEGORIES = Object.keys(BUILTIN_FOODS)\n美食管理页折叠面板浏览，只读不可编辑', {
    x: 5.5, y: 3.8, w: 3.5, h: 0.8,
    fontSize: 12, fontFace: 'Microsoft YaHei', color: C.textMid, margin: 0, valign: 'top',
  });
})();

// =================================================================
// Slide 8 — DESIGN HIGHLIGHTS
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.cream };

  s.addShape(pres.shapes.RECTANGLE, { x: 0.7, y: 0, w: 8.6, h: 0.04, fill: { color: C.orange } });
  s.addText('设计亮点', {
    x: 0.7, y: 0.35, w: 5, h: 0.7,
    fontSize: 32, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, margin: 0,
  });

  const highlights = [
    { emoji: '🎨', title: '暖色调主题', desc: '#FF6B35 主色\n#FFA726 辅色\n渐变背景 + 卡片阴影' },
    { emoji: '🧩', title: '组件化架构', desc: '独立游戏组件\nselectComponent 调用\n统一 bind:complete 事件' },
    { emoji: '📳', title: '触觉反馈', desc: 'vibrateShort/Long\n贯穿交互全流程\n增强操作体感' },
    { emoji: '🛡️', title: '输入安全', desc: '18 种 XSS 模式过滤\ntrim 规范化\n长度 / 空值校验' },
    { emoji: '💫', title: '动画双引擎', desc: 'Canvas 2D（转盘/刮卡）\nCSS 3D（盲盒）\nrequestAnimationFrame' },
    { emoji: '📱', title: 'UX 细节', desc: '左滑删除 · 折叠面板\n底部弹窗 · 分页加载\n空态引导 · 安全区适配' },
  ];

  highlights.forEach((h, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const xBase = 0.7 + col * 3.0;
    const yBase = 1.5 + row * 1.85;

    s.addShape(pres.shapes.RECTANGLE, {
      x: xBase, y: yBase, w: 2.7, h: 1.65,
      fill: { color: C.white }, shadow: makeShadow(),
    });

    // Emoji circle
    s.addShape(pres.shapes.OVAL, {
      x: xBase + 0.9, y: yBase + 0.15, w: 0.7, h: 0.7,
      fill: { color: C.orangePale },
    });
    s.addText(h.emoji, {
      x: xBase + 0.9, y: yBase + 0.15, w: 0.7, h: 0.7,
      fontSize: 26, align: 'center', valign: 'middle', margin: 0,
    });

    s.addText(h.title, {
      x: xBase + 0.2, y: yBase + 0.95, w: 2.3, h: 0.35,
      fontSize: 15, fontFace: 'Microsoft YaHei', color: C.textDark, bold: true, align: 'center', margin: 0,
    });
    s.addText(h.desc, {
      x: xBase + 0.2, y: yBase + 1.25, w: 2.3, h: 0.35,
      fontSize: 11, fontFace: 'Microsoft YaHei', color: C.grayText, align: 'center', margin: 0, valign: 'top',
    });
  });
})();

// =================================================================
// Slide 9 — SUMMARY (dark background)
// =================================================================
(() => {
  const s = pres.addSlide();
  s.background = { color: C.dark };

  // Decorative circles
  s.addShape(pres.shapes.OVAL, {
    x: -0.5, y: 3.5, w: 2.5, h: 2.5,
    fill: { color: C.orange, transparency: 75 },
  });
  s.addShape(pres.shapes.OVAL, {
    x: 8.5, y: -1.0, w: 2.5, h: 2.5,
    fill: { color: C.orangeLight, transparency: 80 },
  });

  s.addText('项目总结', {
    x: 0.7, y: 0.5, w: 8.6, h: 0.8,
    fontSize: 36, fontFace: 'Microsoft YaHei', color: C.white, bold: true, margin: 0,
  });

  // Key points
  const points = [
    '完整的微信小程序项目，从需求到实现一气呵成',
    '四种趣味游戏模式覆盖不同交互偏好',
    'Canvas 2D + CSS 3D 双动画引擎驱动核心体验',
    '本地数据持久化 + 跨页面状态管理，纯前端无后端',
    '模块化组件架构，统一事件接口，易于扩展维护',
  ];

  s.addText(points.map((p, i) => ({
    text: p,
    options: { bullet: true, breakLine: i < points.length - 1, fontSize: 16, color: C.grayMid },
  })), {
    x: 1.2, y: 1.8, w: 7.6, h: 2.2,
    fontFace: 'Microsoft YaHei', valign: 'top', margin: 0,
  });

  // Divider line
  s.addShape(pres.shapes.LINE, {
    x: 3, y: 4.2, w: 4, h: 0,
    line: { color: C.orange, width: 1.5 },
  });

  // Thank you
  s.addText('感谢观看', {
    x: 0.7, y: 4.4, w: 8.6, h: 0.6,
    fontSize: 24, fontFace: 'Microsoft YaHei', color: C.orangeLight, align: 'center', margin: 0,
  });
  s.addText('干饭盲选社 · 让每一餐都充满惊喜', {
    x: 0.7, y: 4.9, w: 8.6, h: 0.4,
    fontSize: 13, fontFace: 'Microsoft YaHei', color: C.grayText, align: 'center', margin: 0,
  });
})();

// =================================================================
// Write file
// =================================================================
const outPath = 'e:/ganfan-blindbox/lunch-game/干饭盲选社-项目演示.pptx';
pres.writeFile({ fileName: outPath }).then(() => {
  console.log('✅ PPT generated: ' + outPath);
}).catch(err => {
  console.error('❌ Error:', err.message);
});
