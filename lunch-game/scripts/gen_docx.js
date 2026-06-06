/**
 * Generate 干饭盲选社 project report as a professional Word document.
 * Usage: node scripts/gen_docx.js
 */
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat,
  TableOfContents, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, TabStopType, TabStopPosition
} = require('C:/Users/LENOVO/AppData/Roaming/npm/node_modules/docx');

// =================================================================
// Theme constants
// =================================================================
const ORANGE = 'FF6B35';
const ORANGE_LIGHT = 'FFA726';
const ORANGE_PALE = 'FFF3E0';
const DARK = '2D1F1A';
const WHITE = 'FFFFFF';
const GRAY_BG = 'F5F5F5';
const GRAY_CODE = 'F0F0F0';
const TEXT_DARK = '333333';
const TEXT_MID = '666666';
const TEXT_GRAY = '888888';
const TABLE_HEADER = 'FFF3E0';
const TABLE_ALT = 'FFFAF8';
const BORDER_COLOR = 'E0D5CC';

// =================================================================
// Helper factories (to avoid reusing option objects)
// =================================================================
const makeBorder = () => ({ style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR });
const makeBorders = () => ({ top: makeBorder(), bottom: makeBorder(), left: makeBorder(), right: makeBorder() });
const makeCellMargins = () => ({ top: 60, bottom: 60, left: 100, right: 100 });
const makeH1Run = (text) => new TextRun({ text, font: 'Microsoft YaHei', size: 32, bold: true, color: DARK });
const makeH2Run = (text) => new TextRun({ text, font: 'Microsoft YaHei', size: 26, bold: true, color: DARK });
const makeH3Run = (text) => new TextRun({ text, font: 'Microsoft YaHei', size: 22, bold: true, color: DARK });
const makeBodyRun = (text, opts) => new TextRun({ text, font: 'Microsoft YaHei', size: 21, color: TEXT_DARK, ...opts });
const makeCodeRun = (text) => new TextRun({ text, font: 'Courier New', size: 17, color: TEXT_MID });
const makeGrayRun = (text) => new TextRun({ text, font: 'Microsoft YaHei', size: 19, color: TEXT_GRAY });
const makeBoldRun = (text) => new TextRun({ text, font: 'Microsoft YaHei', size: 21, bold: true, color: TEXT_DARK });

// =================================================================
// Helper: styled table
// =================================================================
function makeTable(headerRow, dataRows, colWidths) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const borders = makeBorders();
  const margins = makeCellMargins();

  const headerCells = headerRow.map((h, i) =>
    new TableCell({
      borders,
      margins,
      width: { size: colWidths[i], type: WidthType.DXA },
      shading: { fill: TABLE_HEADER, type: ShadingType.CLEAR },
      children: [new Paragraph({ children: [makeBoldRun(h)] })],
    })
  );

  const dataRowsCells = dataRows.map((row, ri) =>
    new TableRow({
      children: row.map((cell, ci) =>
        new TableCell({
          borders,
          margins,
          width: { size: colWidths[ci], type: WidthType.DXA },
          shading: ri % 2 === 0 ? { fill: WHITE, type: ShadingType.CLEAR }
                               : { fill: TABLE_ALT, type: ShadingType.CLEAR },
          children: [new Paragraph({
            children: (function(c) {
            if (typeof c === 'string') return [makeBodyRun(c)];
            if (Array.isArray(c)) return c.map(x => typeof x === 'string' ? makeBodyRun(x) : x);
            return [c]; // TextRun or similar
          })(cell),
          })],
        })
      ),
    })
  );

  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({ children: headerCells }),
      ...dataRowsCells,
    ],
  });
}

// =================================================================
// Helper: simple table (no header, all body rows)
// =================================================================
function makeSimpleTable(rows, colWidths) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  const borders = makeBorders();
  const margins = makeCellMargins();

  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: rows.map((row, ri) =>
      new TableRow({
        children: row.map((cell, ci) =>
          new TableCell({
            borders,
            margins,
            width: { size: colWidths[ci], type: WidthType.DXA },
            shading: ri % 2 === 0 ? { fill: WHITE, type: ShadingType.CLEAR }
                                 : { fill: TABLE_ALT, type: ShadingType.CLEAR },
            children: [new Paragraph({
              children: (function(c) {
                if (typeof c === 'string') return [makeBodyRun(c)];
                if (Array.isArray(c)) return c.map(x => typeof x === 'string' ? makeBodyRun(x) : x);
                return [c];
              })(cell),
            })],
          })
        ),
      })
    ),
  });
}

// =================================================================
// Helper: code block paragraph
// =================================================================
function codeBlock(lines) {
  return lines.map(line =>
    new Paragraph({
      spacing: { before: 0, after: 0 },
      shading: { fill: GRAY_CODE, type: ShadingType.CLEAR },
      indent: { left: 360 },
      children: [makeCodeRun(line || ' ')],
    })
  );
}

// =================================================================
// Helper: heading paragraphs
// =================================================================
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 200 },
    children: [makeH1Run(text)],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 160 },
    children: [makeH2Run(text)],
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 120 },
    children: [makeH3Run(text)],
  });
}

// =================================================================
// Helper: body paragraph
// =================================================================
function p(runs, opts) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    ...opts,
    children: Array.isArray(runs) ? runs : [makeBodyRun(runs)],
  });
}

// =================================================================
// Helper: bullet list
// =================================================================
function bullet(text, ref) {
  return new Paragraph({
    numbering: { reference: ref || 'bullets', level: 0 },
    spacing: { before: 40, after: 40 },
    children: [makeBodyRun(text)],
  });
}

function bulletBold(boldPart, rest, ref) {
  return new Paragraph({
    numbering: { reference: ref || 'bullets', level: 0 },
    spacing: { before: 40, after: 40 },
    children: [
      new TextRun({ text: boldPart, font: 'Microsoft YaHei', size: 21, bold: true, color: DARK }),
      makeBodyRun(rest),
    ],
  });
}

function numbered(num, text) {
  return new Paragraph({
    numbering: { reference: 'numbers', level: 0 },
    spacing: { before: 40, after: 40 },
    children: [makeBodyRun(text)],
  });
}

function emptyP() {
  return new Paragraph({ spacing: { before: 0, after: 0 }, children: [makeBodyRun('')] });
}

// =================================================================
// Build document
// =================================================================
const CONTENT_WIDTH = 9026; // A4 - 2*1inch margins
const FULL_WIDTH = 9026;

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: 'Microsoft YaHei', size: 21, color: TEXT_DARK } },
    },
    paragraphStyles: [
      {
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: 'Microsoft YaHei', color: DARK },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 },
      },
      {
        id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Microsoft YaHei', color: DARK },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 },
      },
      {
        id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 22, bold: true, font: 'Microsoft YaHei', color: DARK },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
      {
        reference: 'numbers',
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  sections: [
    // ===== COVER PAGE (Section 1) =====
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      headers: {
        default: new Header({ children: [new Paragraph({ children: [] })] }),
      },
      footers: {
        default: new Footer({ children: [new Paragraph({ children: [] })] }),
      },
      children: [
        // Top decorative bar
        new Paragraph({
          spacing: { before: 2000 },
          border: { top: { style: BorderStyle.SINGLE, size: 24, color: ORANGE, space: 8 } },
          children: [],
        }),
        emptyP(),
        // Title
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 600, after: 200 },
          children: [new TextRun({ text: '干饭盲选社', font: 'Microsoft YaHei', size: 56, bold: true, color: DARK })],
        }),
        // Subtitle
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 100, after: 100 },
          children: [new TextRun({ text: 'Vibe Coding · 微信小程序 · 趣味午餐决策工具', font: 'Microsoft YaHei', size: 26, color: ORANGE })],
        }),
        // Decorative line
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 300, after: 300 },
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ORANGE_LIGHT, space: 1 } },
          children: [],
        }),
        emptyP(),
        // Document type
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 400, after: 100 },
          children: [new TextRun({ text: '项 目 报 告', font: 'Microsoft YaHei', size: 36, bold: true, color: TEXT_MID, charSpacing: 10 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 600, after: 100 },
          children: [new TextRun({ text: '2026 年 6 月', font: 'Microsoft YaHei', size: 22, color: TEXT_GRAY })],
        }),
      ],
    },

    // ===== TOC + BODY (Section 2) =====
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: ORANGE, space: 4 } },
            children: [new TextRun({ text: '干饭盲选社 · 项目报告', font: 'Microsoft YaHei', size: 16, color: TEXT_GRAY })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 2, color: BORDER_COLOR, space: 4 } },
            children: [
              new TextRun({ text: '第 ', font: 'Microsoft YaHei', size: 16, color: TEXT_GRAY }),
              new TextRun({ children: [PageNumber.CURRENT], font: 'Microsoft YaHei', size: 16, color: TEXT_GRAY }),
              new TextRun({ text: ' 页', font: 'Microsoft YaHei', size: 16, color: TEXT_GRAY }),
            ],
          })],
        }),
      },
      children: [
        // ===== TABLE OF CONTENTS =====
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 200, after: 300 },
          children: [makeH1Run('目录')],
        }),
        new TableOfContents('目录', { hyperlink: true, headingStyleRange: '1-3' }),
        new Paragraph({ children: [new PageBreak()] }),

        // ===== CHAPTER 1: 项目基本信息 =====
        h1('一、项目基本信息'),
        makeSimpleTable([
          [makeBoldRun('项目'), makeBodyRun('内容')],
          [makeBoldRun('项目名称'), makeBodyRun('干饭盲选社')],
          [makeBoldRun('项目类型'), makeBodyRun('微信小程序（纯前端）')],
          [makeBoldRun('开发方式'), makeBodyRun('Vibe Coding（AI 辅助全流程开发）')],
          [makeBoldRun('技术栈'), makeBodyRun('微信小程序原生框架 + Canvas 2D + CSS 3D')],
          [makeBoldRun('基础库版本'), makeBodyRun('libVersion 2.30.0')],
          [makeBoldRun('GitHub 仓库'), makeBodyRun('e:\\ganfan-blindbox\\lunch-game')],
          [makeBoldRun('提交记录'), [makeBodyRun('1 次 Initial Commit（'), makeCodeRun('e159afd'), makeBodyRun('，2026-05-20）')]],
        ], [2800, 6226]),

        // ===== CHAPTER 2: 摘要 =====
        h1('二、摘要（180 字）'),
        p([makeBodyRun('「干饭盲选社」是一款面向学生和上班族的微信小程序，解决「今天吃什么？」这一日常决策难题。项目提供')]),
        p([makeBoldRun('盲盒、大转盘、刮刮乐、抽签'), makeBodyRun('四种游戏化随机抽取模式，内置 9 大分类共 80+ 道菜品，支持自定义美食管理、历史记录追溯和筛选持久化。技术实现采用微信小程序原生框架，Canvas 2D API 驱动大转盘和刮刮乐交互，CSS 3D Animation 实现盲盒开盒动画，wx.Storage 完成本地数据持久化，无需任何后端服务。项目验收标准覆盖：20 条功能验收点、6 条边界情况处理、10 条代码规范自检。')]),

        // ===== CHAPTER 3: 项目背景与需求 =====
        h1('三、项目背景与需求'),

        h2('3.1 核心问题'),
        p([makeBodyRun('「今天吃什么？」是上班族和学生群体每天面临的高频决策场景。有限的午休时间 + 丰富的餐饮选择 = 决策疲劳。用户需要一个'), makeBoldRun('快速、有趣、零门槛'), makeBodyRun('的工具来帮他们做出选择。')]),

        h2('3.2 目标用户'),
        bulletBold('上班族', '：午休时间有限，需要快速决定', 'b1'),
        bulletBold('学生党', '：食堂/外卖选择丰富，容易纠结', 'b1'),
        bulletBold('选择困难户', '：任何需要「选一个」的场景', 'b1'),

        h2('3.3 使用场景'),
        numbered('1', '中午 11:30，办公室，打开小程序 → 选分类 → 摇一摇/转一转 → 决定午餐'),
        numbered('2', '晚上聚餐，多人选择困难 → 小程序帮每人抽一个'),
        numbered('3', '日常积累 → 自定义添加喜欢的菜品 → 浏览历史记录'),

        h2('3.4 技术约束'),
        makeSimpleTable([
          [makeBoldRun('约束'), makeBoldRun('说明')],
          [makeBoldRun('纯前端'), makeBodyRun('无后端服务、无云开发、无第三方 API')],
          [makeBoldRun('本地存储'), makeBodyRun('仅使用 wx.setStorageSync / wx.getStorageSync')],
          [makeBoldRun('原生框架'), makeBodyRun('WXML + WXSS + JS + JSON，不使用第三方 npm 包')],
          [makeBoldRun('无授权'), makeBodyRun('不请求任何用户授权（位置、个人信息等）')],
          [makeBoldRun('即用即走'), makeBodyRun('无需注册登录，打开即用')],
        ], [1800, 7226]),

        // ===== CHAPTER 4: 方案与实现 =====
        h1('四、方案与实现'),

        h2('4.1 总体架构'),
        ...codeBlock([
          '┌───────────────────────────────────────────────────┐',
          '│                    pages/ (3 页面)                    │',
          '│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │',
          '│  │ index/index  │ │ food-manage  │ │   history    │ │',
          '│  │   首页决策    │ │   美食管理    │ │   历史记录    │ │',
          '│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ │',
          '│         │                │                │         │',
          '│  ┌──────┴────────────────┴────────────────┴────────────────┐ │',
          '│  │              components/ (3 游戏组件)            │ │',
          '│  │  game-blindbox │ game-wheel │ game-scratch     │ │',
          '│  │   CSS 3D 动画  │ Canvas 2D  │  Canvas 2D       │ │',
          '│  └────────────────────┬───────────────────────────┘ │',
          '│                       │                              │',
          '│  ┌────────────────────┴───────────────────────────┐ │',
          '│  │                  utils/ (4 工具)                 │ │',
          '│  │  constants │ storage │ random │ filter          │ │',
          '│  └────────────────────────────────────────────────┘ │',
          '│                       │                              │',
          '│  ┌────────────────────┴───────────────────────────┐ │',
          '│  │              wx.Storage (本地持久化)              │ │',
          '│  │   custom_foods │ history │ filter_config        │ │',
          '│  └────────────────────────────────────────────────┘ │',
          '└───────────────────────────────────────────────────┘',
        ]),

        h2('4.2 页面模块说明'),
        makeTable(
          ['页面', '路径', '核心功能'],
          [
            [makeBoldRun('首页'), makeCodeRun('pages/index/index'), '模式切换、分类筛选、数量选择、四种游戏模式路由、结果展示、历史保存'],
            [makeBoldRun('美食管理'), makeCodeRun('pages/food-manage/food-manage'), '内置美食库折叠浏览、自定义菜品 CRUD（新增/编辑/删除）、左滑删除、表单校验'],
            [makeBoldRun('历史记录'), makeCodeRun('pages/history/history'), '统计面板（今日/本周/总计/最爱分类）、分页列表、详情弹窗、"再来一次"回填跳转、左滑删除、清空全部'],
          ],
          [1600, 3400, 4026]
        ),

        h2('4.3 游戏组件说明'),
        makeTable(
          ['组件', '实现方式', '核心动画', '交互方式'],
          [
            [makeBoldRun('game-blindbox'), '纯 CSS 3D Animation', 'perspective + rotateX 盒盖翻转 + scale 弹性弹出', '4 阶段状态机（idle→shaking→opening→popping→done），wx.vibrateShort 震动'],
            [makeBoldRun('game-wheel'), 'Canvas 2D API', '扇形渐变绘制 + 4~6 圈旋转 + easeOutQuart 物理缓出', 'requestAnimationFrame 驱动，Fisher-Yates 随机目标'],
            [makeBoldRun('game-scratch'), 'Canvas 2D API', "globalCompositeOperation='destination-out' 涂层擦除 + getImageData 像素采样", '触摸滑动擦除，60% 阈值自动揭开（0.3s CSS opacity 淡出）'],
          ],
          [2000, 2000, 2800, 2226]
        ),

        h2('4.4 关键技术选型与理由'),
        makeTable(
          ['技术选择', '理由'],
          [
            [makeBoldRun('微信小程序原生框架'), '零依赖，符合约束条件，用户无需安装'],
            [makeBoldRun('Canvas 2D API'), '转盘扇形绘制和刮刮乐涂层擦除必须用 Canvas 实现；2D 模式（type="2d"）是新版 API，性能更好'],
            [makeBoldRun('CSS 3D Animation'), '盲盒开盒效果需要 perspective + rotateX，纯 CSS 实现比 Canvas 更简洁，代码量少且易维护'],
            [makeBoldRun('wx.Storage 本地存储'), '纯前端约束下唯一的数据持久化方案；同步 API 简单可靠，读写都有 try-catch 保护'],
            [makeBoldRun('CommonJS 模块化'), '微信小程序原生支持 require/module.exports，无需构建工具'],
            [makeBoldRun('Page() 定义页面'), '保持与框架标准的兼容性，避免组件化页面的潜在坑'],
            [makeBoldRun('WXS 模块'), '历史页时间格式化等纯展示逻辑在 WXML 层用 WXS 处理，避免 JS→WXML 的数据转换开销'],
          ],
          [2800, 6226]
        ),

        // ===== CHAPTER 5: Vibe Coding 过程证据 =====
        h1('五、Vibe Coding 过程证据'),

        h2('阶段 1：需求澄清'),
        p([makeBoldRun('关键提示词（摘要）：')]),
        ...codeBlock([
          '【角色】微信小程序Canvas交互开发专家。',
          '【任务】实现components/game-scratch组件。',
          '【技术要求】',
          '1. 双层结构：底层结果文字 + 顶层Canvas涂层',
          '2. 触摸交互：bindtouchstart/move/end, globalCompositeOperation=\'destination-out\'擦除',
          '3. 自动全开：实时计算已擦除像素占比，当≥60%时自动清除剩余涂层（0.3s淡出动画）',
          '4. 重置方法：重新绘制完整涂层',
          '【约束】组件尺寸：300×200rpx，涂层颜色：#C0C0C0，结果文字下可加一个emoji装饰',
        ]),
        p([makeBoldRun('规格化结果：')]),
        p([makeBodyRun('每个提示词都包含了精确的角色定位、技术约束、尺寸规范和验收标准。AI 从提示词中提取出完整的功能规格并生成对应代码，无需多轮澄清。')]),
        p([makeBoldRun('需求规格沉淀：'), makeBodyRun('项目 README.md（共 1017 行）作为 VibeCoding 开发指南，包含 20 个章节：项目描述、技术边界、设计规范、数据结构、组件接口约定、工具函数签名、交互流程图、算法伪代码、校验规则、页面结构、错误处理矩阵、代码风格约定、开发顺序和验收标准速查表。这份文档使每次新对话都能让 AI 完整理解项目全貌。')]),

        h2('阶段 2：方案生成与架构'),
        p([makeBoldRun('对比方案（以盲盒组件为例）：')]),
        makeTable(
          ['方案', '实现方式', '优点', '缺点', '决策'],
          [
            ['A', 'Canvas 逐帧绘制 3D 盒体', '精确控制，兼容性好', '代码量大（~500 行），需要手动计算 3D 投影', '❌'],
            ['B', 'CSS 3D Animation', '代码量少（~300 行 CSS），浏览器原生加速，维护简单', '部分旧机型可能有兼容问题', '✅ 选择'],
            ['C', '序列帧图片', '最简单', '资源体积大，不够灵活，无法动态换色', '❌'],
          ],
          [600, 2000, 2200, 2600, 1626]
        ),

        p([makeBoldRun('架构决策：')]),
        bullet('每个游戏模式作为独立 Component 开发，通过 selectComponent 调用方法和 bind:complete 事件通信', 'b2'),
        bullet('页面层（Page）负责数据流和路由，组件层（Component）负责纯动效', 'b2'),
        bullet('跨页面通信使用 app.globalData.pendingDraw 而非 URL 参数（TabBar 页面 switchTab 不支持传参）', 'b2'),

        h2('阶段 3：实现迭代'),
        p([makeBoldRun('开发顺序（按 README 规划 + 实际执行）：')]),
        makeTable(
          ['阶段', '产出文件', '状态'],
          [
            ['1', makeCodeRun('utils/constants.js'), '✅'],
            ['2', makeCodeRun('utils/storage.js'), '✅'],
            ['3', makeCodeRun('utils/random.js'), '✅'],
            ['4', makeCodeRun('utils/filter.js'), '✅'],
            ['5', makeCodeRun('app.json + app.wxss + app.js'), '✅'],
            ['6', makeCodeRun('components/game-wheel/'), '✅'],
            ['7', makeCodeRun('components/game-scratch/'), '✅'],
            ['8', makeCodeRun('components/game-blindbox/'), '✅'],
            ['9', makeCodeRun('pages/index/'), '✅'],
            ['10', makeCodeRun('pages/food-manage/'), '✅'],
            ['11', makeCodeRun('pages/history/'), '✅'],
            ['12', 'TabBar 图标生成（Python PNG 生成脚本）', '✅'],
            ['13', 'PPT 项目演示文档', '✅'],
          ],
          [800, 5500, 2726]
        ),

        p([makeBoldRun('验收记录样例（每次组件生成的自我验证）：')]),
        ...codeBlock([
          '✅ Canvas 使用 type="2d"',
          '✅ 单位使用 rpx',
          '✅ 存储使用 wx.Storage',
          '✅ 所有异步存储操作有 try-catch',
          '✅ 输入校验覆盖：空值、超长、XSS',
          '✅ 菜品池为空时有 toast 提示',
          '✅ 按钮在动效进行中 disabled',
          '✅ 组件 detached 时释放 Canvas 资源',
          '✅ 按钮最小点击区域 ≥ 88rpx',
        ]),

        h2('阶段 4：调试修复'),
        p([makeBoldRun('案例：TabBar 图标缺失导致预览报错')]),
        makeTable(
          ['步骤', '内容'],
          [
            [makeBoldRun('复现'), makeBodyRun('微信开发者工具预览时控制台报错：["tabBar"]["list"][0]["iconPath"]: "images/tab-home.png" 未找到（全部 6 个图标缺失）')],
            [makeBoldRun('定位'), [makeBodyRun('app.json 中 tabBar.list 引用了 6 个 PNG 图标路径（'), makeCodeRun('images/tab-home.png'), makeBodyRun(' 等），但 images/ 目录下没有任何文件')]],
            [makeBoldRun('根因'), '项目框架搭建时只创建了代码文件，未创建图片资源。图标需要 81×81px PNG 格式'],
            [makeBoldRun('方案选择'), 'A) 移除 iconPath 使用纯文字 TabBar → 不符合设计规范 ❌；B) 手动用画图工具制作 6 个图标 → 耗时且精度低 ❌；C) 用 Python 标准库（zlib + struct）生成最小化 PNG 文件 → 零依赖，精确控制 ✅'],
            [makeBoldRun('实施'), [makeBodyRun('编写 scripts/gen_icons.py（Python 3 stdlib only，无需 Pillow），使用 zlib.compress + PNG chunk 结构（IHDR/IDAT/IEND）生成 81×81 RGBA 图标：首页（房子）、管理（齿轮）、历史（时钟），各含灰色（inactive）和橙色（active）两版')]],
            [makeBoldRun('测试'), '重新预览 → 6 个图标正常显示，TabBar 切换无报错。验证 PNG 文件有效性：header 签名正确、尺寸 81×81、RGBA 8-bit 色深'],
            [makeBoldRun('修复确认'), '问题关闭，提交代码'],
          ],
          [1400, 7626]
        ),

        // ===== CHAPTER 6: 结果与验收 =====
        h1('六、结果与验收'),

        h2('6.1 仓库链接'),
        p([makeCodeRun('e:\\ganfan-blindbox\\lunch-game'), makeBodyRun('（本地 Git 仓库，待推送到 GitHub）')]),

        h2('6.2 验收标准（AC）逐条完成情况'),

        h3('功能验收（20 项）'),
        makeTable(
          ['#', '验收项', '状态', '实现位置'],
          [
            ['F1', '首页展示 4 种游戏模式切换', '✅', makeCodeRun('index.wxml:8-16')],
            ['F2', '盲盒模式：CSS 3D 礼盒开启动画', '✅', makeCodeRun('game-blindbox.js')],
            ['F3', '大转盘模式：Canvas 扇形旋转动画', '✅', makeCodeRun('game-wheel.js')],
            ['F4', '刮刮乐模式：Canvas 涂层擦除', '✅', makeCodeRun('game-scratch.js')],
            ['F5', '抽签模式：直接随机抽取', '✅', makeCodeRun('index.js:138-143')],
            ['F6', '9 大内置美食分类展示', '✅', makeCodeRun('constants.js')],
            ['F7', '自定义美食添加（表单+校验）', '✅', makeCodeRun('food-manage.js')],
            ['F8', '自定义美食编辑（回填数据）', '✅', makeCodeRun('food-manage.js')],
            ['F9', '自定义美食删除（左滑+确认）', '✅', makeCodeRun('food-manage.js')],
            ['F10', '分类筛选多选', '✅', makeCodeRun('index.js')],
          ],
          [450, 3200, 600, 4776]
        ),
        emptyP(),
        makeTable(
          ['#', '验收项', '状态', '实现位置'],
          [
            ['F11', '抽取数量选择（1/2/3/5）', '✅', makeCodeRun('index.js')],
            ['F12', '历史记录列表（最新在前）', '✅', makeCodeRun('history.js')],
            ['F13', '历史记录统计面板', '✅', makeCodeRun('history.js')],
            ['F14', '历史记录详情弹窗', '✅', makeCodeRun('history.wxml')],
            ['F15', '"再来一次"回填跳转', '✅', makeCodeRun('history.js + index.js')],
            ['F16', '筛选配置持久化', '✅', makeCodeRun('storage.js')],
            ['F17', '触觉震动反馈', '✅', 'wx.vibrateShort/Long'],
            ['F18', '空态引导（美食管理+历史）', '✅', makeCodeRun('food-manage.wxml + history.wxml')],
            ['F19', '清空全部历史（二次确认）', '✅', makeCodeRun('history.js')],
            ['F20', '分页加载（超 50 条启用）', '✅', makeCodeRun('history.js')],
          ],
          [450, 3200, 600, 4776]
        ),

        h3('边界情况处理（6 项）'),
        makeTable(
          ['#', '场景', '处理方式', '状态'],
          [
            ['B1', '菜品池为空', 'wx.showToast 提示，按钮不执行抽取', '✅'],
            ['B2', '菜品池数量 < 抽取数量', 'wx.showToast 友好提示', '✅'],
            ['B3', '用户输入纯空格/超长/XSS', 'validateFoodName 拦截', '✅'],
            ['B4', '快速连续点击', 'submitting 标志位 + disabled 按钮', '✅'],
            ['B5', 'Storage 读取失败', 'try-catch 返回安全默认值（[]、{}）', '✅'],
            ['B6', 'Canvas 组件未初始化完被调用', makeCodeRun('if (!this._ctx) return'), '✅'],
          ],
          [450, 2500, 4426, 1650]
        ),

        h3('代码规范自检（10 项）'),
        makeTable(
          ['#', '检查项', '状态'],
          [
            ['C1', '代码使用 CommonJS（require/module.exports）', '✅'],
            ['C2', '单位使用 rpx', '✅'],
            ['C3', 'Canvas 使用 type="2d"', '✅'],
            ['C4', '存储使用 wx.setStorageSync/getStorageSync', '✅'],
            ['C5', '所有异步存储操作有 try-catch', '✅'],
            ['C6', '输入校验覆盖：空值、超长、XSS', '✅'],
            ['C7', '按钮在动效进行中 disabled', '✅'],
            ['C8', '组件 detached 时释放 Canvas 资源', '✅'],
            ['C9', '按钮最小点击区域 ≥ 88rpx', '✅'],
            ['C10', '使用 Page() 而非 Component() 定义页面', '✅'],
          ],
          [500, 5026, 3500]
        ),

        h2('6.3 项目文件统计'),
        makeTable(
          ['类型', '数量', '文件'],
          [
            ['页面 (pages)', '3', 'index, food-manage, history'],
            ['游戏组件 (components)', '3', 'game-blindbox, game-wheel, game-scratch'],
            ['工具函数 (utils)', '4', 'constants, storage, random, filter'],
            ['配置文件', '3', 'app.json, app.js, app.wxss'],
            ['图片资源', '6', '3 组 TabBar 图标（inactive + active）'],
            [makeBoldRun('总计源文件'), makeBoldRun('~31'), '—'],
          ],
          [2400, 1200, 5426]
        ),

        // ===== CHAPTER 7: 复现指南 =====
        h1('七、复现指南'),

        h2('7.1 环境要求'),
        makeTable(
          ['工具', '版本/说明'],
          [
            ['微信开发者工具', '最新稳定版（Windows/macOS）'],
            ['微信 AppID', makeCodeRun('wx0ceb2e8fd9a0abcf') + '（或使用测试号）'],
            ['Node.js', '≥ 16.x（仅用于运行生成脚本，非必需）'],
            ['Python', '≥ 3.8（仅用于生成 TabBar 图标，非必需）'],
          ],
          [3000, 6026]
        ),

        h2('7.2 启动步骤'),
        numbered('1', '克隆仓库'),
        ...codeBlock(['git clone <repo-url> lunch-game', 'cd lunch-game']),
        emptyP(),
        numbered('2', '用微信开发者工具打开'),
        bullet('启动微信开发者工具', 'b3'),
        bullet('选择「导入项目」', 'b3'),
        bullet('选择项目根目录', 'b3'),
        bullet('填写 AppID 或选择测试号', 'b3'),
        emptyP(),
        numbered('3', '预览运行'),
        bullet('开发者工具自动编译并加载项目', 'b4'),
        bullet('左侧模拟器即可预览全部功能', 'b4'),
        bullet('点击「预览」生成二维码，手机扫码真机体验', 'b4'),

        h2('7.3 常见问题'),
        makeTable(
          ['问题', '解决方案'],
          [
            ['TabBar 图标不显示', makeCodeRun('python scripts/gen_icons.py')],
            ['自定义美食列表为空', '首次使用需在「美食管理」页点击「添加我的美食」'],
            ['大转盘不转动', '请至少勾选 1 个分类，确保候选池 ≥ 2 个菜品'],
            ['刮刮乐无反应', '请确认未在「禁用」状态，涂层存在时手指滑动即可擦除'],
          ],
          [3200, 5826]
        ),

        // ===== CHAPTER 8: 反思与改进 =====
        h1('八、反思与改进'),

        h2('8.1 对 Vibe Coding 的理解'),
        p([makeBodyRun('Vibe Coding 是一种'), makeBoldRun('以自然语言为输入、以 AI 为编码执行者的开发范式'), makeBodyRun('。在本项目中，我（作为开发者）的角色从「写代码的人」转变为「定义需求、审查产出、集成验证的人」。核心工作流是：')]),
        ...codeBlock(['写提示词（需求规格化）→ AI 生成代码 → 审查修正 → 集成测试 → 迭代优化']),

        h2('8.2 AI 提供的帮助'),
        makeTable(
          ['能力', '具体体现'],
          [
            [makeBoldRun('快速生成'), '从自然语言描述到可运行代码的平均时间约 30 秒/文件，3 个游戏组件 + 2 个管理页面在数分钟内完成初版'],
            [makeBoldRun('模式匹配'), 'AI 能自动学习已有代码风格（如 game-wheel 的 Canvas 初始化模板），在新组件中保持一致'],
            [makeBoldRun('边界覆盖'), 'AI 在生成代码时自动加入了 try-catch、空值守卫、防重复提交等边界处理'],
            [makeBoldRun('全栈广度'), '同一 AI 能处理 Canvas 2D 绘图、CSS 3D 动画、存储封装、表单校验、手势识别等不同领域'],
            [makeBoldRun('文档生成'), '项目 README（1017 行开发指南）和 PPT 演示文稿均由 AI 辅助生成'],
          ],
          [2000, 7026]
        ),

        h2('8.3 当前不足与改进方向'),
        makeTable(
          ['不足', '改进建议'],
          [
            [makeBoldRun('游戏抽签（lottery）未实现独立组件'), '当前使用默认随机路径，缺少 CSS 动画展示；可增加签筒摇晃动画'],
            [makeBoldRun('代码风格不完全统一'), '部分文件使用 ES6 箭头函数，部分使用 function 声明；可通过 ESLint 统一'],
            [makeBoldRun('缺少自动化测试'), '当前仅靠手动测试；可引入微信小程序自动化测试框架（miniprogram-automator）'],
            [makeBoldRun('历史记录数据模型与 README 不一致'), makeBodyRun('README 定义了 mode 为字符串（"blindbox"），实际使用数字索引；应统一并做数据迁移')],
            [makeBoldRun('图片资源为程序化生成'), 'TabBar 图标为简单几何图形；可委托设计师制作更精美的图标'],
            [makeBoldRun('无真机性能测试'), 'Canvas 动画在低端机型上可能存在性能问题，需要实际测试和优化'],
          ],
          [3000, 6026]
        ),

        h2('8.4 经验总结'),
        numbered('1', makeBoldRun('提示词质量决定代码质量：') + '精确的角色定位、技术约束和验收标准是高质量代码产出的前提。模糊的提示词会导致多轮澄清和大量返工。'),
        numbered('2', makeBoldRun('规格文档是 Vibe Coding 的基石：') + 'README.md 作为「AI 上下文文档」极大地降低了对新对话的成本，使 AI 能在一开始就理解项目全貌。'),
        numbered('3', makeBoldRun('AI 擅长实现，不擅长决策：') + '技术选型（如 CSS 3D vs Canvas 3D）需要人类根据项目约束做出判断，AI 更适合在明确方案下执行。'),
        numbered('4', makeBoldRun('审查环节不可省略：') + 'AI 生成的代码虽然能运行，但可能存在设计上的不一致（如数据模型偏差）。每一轮生成后需要人工审查 + 集成测试。'),
        numbered('5', makeBoldRun('迭代优于一次性完美：') + '先实现核心功能（游戏动效），再完善辅助页面（管理、历史），最后处理边界和优化。分层迭代比一次性生成全部代码更可控。'),

        // ===== CLOSING =====
        emptyP(),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 400, after: 100 },
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: ORANGE_LIGHT, space: 8 } },
          children: [new TextRun({ text: '— 全文完 —', font: 'Microsoft YaHei', size: 22, bold: true, color: TEXT_GRAY })],
        }),
      ],
    },
  ],
});

// =================================================================
// Write file
// =================================================================
const outPath = 'e:/ganfan-blindbox/lunch-game/干饭盲选社-项目报告.docx';
Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(outPath, buffer);
  console.log('✅ DOCX generated: ' + outPath);
  console.log('   Size: ' + (buffer.length / 1024).toFixed(1) + ' KB');
}).catch(err => {
  console.error('❌ Error:', err.message);
  console.error(err.stack);
});
