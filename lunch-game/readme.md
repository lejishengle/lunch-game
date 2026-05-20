以下是为 VibeCoding 开发准备的完整 README.md，可直接复制使用：

---

# 🍜 干饭盲选社 · VibeCoding 开发指南

> **本文档写给 AI（VibeCoding）阅读。**
>
> 每次新对话开始时，请将本文档作为上下文提供给 AI，确保 AI 理解项目全貌、技术边界与生成约束。

---

## 一、项目一句话描述

一款微信小程序：用 **盲盒 / 大转盘 / 刮刮乐 / 抽签** 四种游戏方式，帮学生随机决定「今天吃什么」。纯前端、纯本地存储、无需登录、即用即走。

---

## 二、技术边界（绝对约束）

### ✅ 可以用的

| 类别 | 内容 |
|------|------|
| 框架 | 微信小程序原生：WXML + WXSS + JS + JSON |
| 存储 | `wx.setStorageSync` / `wx.getStorageSync` |
| 动效 | Canvas 2D API（`type="2d"`）、CSS Animation / Transition |
| 震动 | `wx.vibrateShort()` |
| 模块化 | CommonJS：`module.exports` / `require` |
| 单位 | **只使用 rpx**，不要 px 或 rem |
| 配置 | `app.json` 中 `"style": "v2"` |

### ❌ 绝对不能用

- npm 包 / node_modules
- ES6 `import` / `export`（仅在工具函数 utils 可用，组件和页面用 CommonJS）
- 任何后端服务、云开发、云函数
- 第三方 API（地图、支付、登录）
- 任何需要用户授权的接口（`wx.getUserProfile`、`wx.getLocation` 等）
- `wx.request` 网络请求
- `wx.cloud` 云开发相关 API

---

## 三、设计规范速查

| 属性 | 值 |
|------|-----|
| 主题色-主 | `#FF6B35`（暖橙） |
| 主题色-辅 | `#FFA726`（浅橙） |
| 背景色 | `#FFF3E0`（暖白） |
| 卡片背景 | `#FFFFFF` |
| 文字主色 | `#333333` |
| 文字辅色 | `#999999` |
| 圆角-大 | `24rpx` |
| 圆角-小 | `12rpx` |
| 阴影 | `0 4rpx 16rpx rgba(255, 107, 53, 0.15)` |
| 按钮最小点击区 | `88rpx × 88rpx` |
| 字体大小-标题 | `36rpx` |
| 字体大小-正文 | `28rpx` |
| 字体大小-辅助 | `24rpx` |

---

## 四、页面与路由

```
项目根目录/pages/
├── index/index          # 首页（核心决策区）—— 默认入口
├── food-manage/food-manage  # 美食管理页
└── history/history      # 历史记录页
```

**TabBar 配置（写在 app.json 中）：**

```json
"tabBar": {
  "color": "#999999",
  "selectedColor": "#FF6B35",
  "backgroundColor": "#FFFFFF",
  "list": [
    {
      "pagePath": "pages/index/index",
      "text": "首页",
      "iconPath": "images/tab-home.png",
      "selectedIconPath": "images/tab-home-active.png"
    },
    {
      "pagePath": "pages/food-manage/food-manage",
      "text": "美食管理",
      "iconPath": "images/tab-food.png",
      "selectedIconPath": "images/tab-food-active.png"
    },
    {
      "pagePath": "pages/history/history",
      "text": "历史记录",
      "iconPath": "images/tab-history.png",
      "selectedIconPath": "images/tab-history-active.png"
    }
  ]
}
```

---

## 五、完整数据结构（以下结构不可修改）

### 5.1 Storage Key 1：`custom_food`（自定义菜品）

```json
[
  {
    "id": "cf_1705312000_a3f2",
    "name": "东门阿姨鸡蛋灌饼",
    "category": "夜宵零食",
    "createdAt": 1705312000000
  }
]
```

| 字段 | 类型 | 约束 |
|------|------|------|
| `id` | `string` | 唯一，格式 `cf_{时间戳}_{4位随机hex}` |
| `name` | `string` | 1~20 字符，已 trim |
| `category` | `string` | 必须是 9 大分类之一 |
| `createdAt` | `number` | `Date.now()` 毫秒时间戳 |

### 5.2 Storage Key 2：`select_history`（历史记录）

```json
[
  {
    "id": "h_1705312000_b7e1",
    "mode": "wheel",
    "modeName": "大转盘",
    "selectedFoods": ["烧烤", "炸鸡"],
    "count": 2,
    "filterCategories": ["夜宵零食"],
    "timestamp": 1705312000000,
    "dateStr": "2024-01-15 22:30"
  }
]
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `string` | 唯一，格式 `h_{时间戳}_{4位随机hex}` |
| `mode` | `string` | `"blindbox"` / `"wheel"` / `"scratch"` / `"lottery"` |
| `modeName` | `string` | 对应中文名：盲盒 / 大转盘 / 刮刮乐 / 抽签 |
| `selectedFoods` | `string[]` | 本次开出的菜品名数组，长度 1/2/3/5 |
| `count` | `number` | 1 / 2 / 3 / 5 |
| `filterCategories` | `string[]` | 勾选的分类（空数组表示全选） |
| `timestamp` | `number` | 毫秒时间戳 |
| `dateStr` | `string` | 格式化日期字符串 "YYYY-MM-DD HH:mm" |

### 5.3 Storage Key 3：`filter_config`（用户偏好）

```json
{
  "gameMode": "blindbox",
  "drawCount": 1,
  "selectedCategories": ["米饭/套餐", "面食/粉"]
}
```

---

## 六、内置美食库（硬编码常量，不存 Storage）

```javascript
const BUILTIN_FOODS = {
  "米饭/套餐":   ["宫保鸡丁盖饭","鱼香肉丝盖饭","红烧肉套餐","糖醋里脊套餐","番茄炒蛋盖饭","回锅肉盖饭","咖喱鸡块饭","照烧鸡腿饭","黑椒牛柳饭","卤肉饭"],
  "面食/粉":     ["兰州拉面","重庆小面","炸酱面","酸辣粉","螺蛳粉","热干面","刀削面","过桥米线","葱油拌面","牛肉板面"],
  "麻辣烫/冒菜": ["麻辣烫","冒菜","麻辣拌","关东煮","钵钵鸡","串串香"],
  "快餐/汉堡":   ["炸鸡汉堡","鸡肉卷","薯条鸡米花","披萨","热狗","三明治"],
  "饺子/馄饨":   ["猪肉白菜饺子","韭菜鸡蛋饺子","鲜肉馄饨","虾仁馄饨","煎饺","小笼包","灌汤包"],
  "夜宵零食":    ["烧烤","炸鸡","烤冷面","煎饼果子","手抓饼","铁板鱿鱼","炒酸奶","臭豆腐","烤红薯","狼牙土豆"],
  "饮品/甜品":   ["珍珠奶茶","杨枝甘露","冰粉","双皮奶","水果捞","芒果班戟","烧仙草","冰淇淋"],
  "日韩料理":    ["寿司","石锅拌饭","日式拉面","炸猪排饭","韩式炸鸡","蛋包饭","乌冬面"],
  "其他":        ["黄焖鸡","麻辣香锅","砂锅米线","煲仔饭","干锅","烤鱼饭","酸菜鱼","炒饭"]
}

const CATEGORIES = Object.keys(BUILTIN_FOODS)
// ["米饭/套餐","面食/粉","麻辣烫/冒菜","快餐/汉堡","饺子/馄饨","夜宵零食","饮品/甜品","日韩料理","其他"]
```

---

## 七、组件完整清单（9 个）

| 组件名 | 路径 | 职责 | 实现方式 |
|--------|------|------|----------|
| `mode-switcher` | `components/mode-switcher/` | 4 模式横向滑动选择器 | WXML + WXSS |
| `category-filter` | `components/category-filter/` | 9 分类多选网格 | WXML + WXSS |
| `count-selector` | `components/count-selector/` | 开奖数量 1/2/3/5 按钮组 | WXML + WXSS |
| `game-wheel` | `components/game-wheel/` | 大转盘 | Canvas 2D |
| `game-blindbox` | `components/game-blindbox/` | 盲盒 | CSS Animation |
| `game-scratch` | `components/game-scratch/` | 刮刮乐 | Canvas 2D |
| `game-lottery` | `components/game-lottery/` | 抽签 | CSS Animation |
| `result-panel` | `components/result-panel/` | 结果展示面板（四模式共用） | WXML + WXSS |
| `food-card` | `components/food-card/` | 菜品卡片（管理页/历史页复用） | WXML + WXSS |

### 组件属性与事件约定

```javascript
// === mode-switcher ===
Properties: {
  current: { type: String, value: 'blindbox' }  // 当前模式
}
Events: {
  change: { mode: 'blindbox' | 'wheel' | 'scratch' | 'lottery' }
}

// === category-filter ===
Properties: {
  selected: { type: Array, value: [] }           // 已选分类数组
}
Events: {
  change: { selected: ['米饭/套餐', ...] }
}

// === count-selector ===
Properties: {
  value: { type: Number, value: 1 }              // 当前数量
}
Events: {
  change: { count: 1 | 2 | 3 | 5 }
}

// === game-wheel ===
Properties: {
  foods: { type: Array, value: [] }              // 候选菜品名数组
  spinning: { type: Boolean, value: false }
}
Methods: {
  spin(): void                                   // 外部调用，触发旋转
}
Events: {
  complete: { food: '麻辣香锅' }                  // 旋转结束，返回结果
}

// === game-blindbox ===
Properties: {
  food: { type: String, value: '' }              // 预设结果
  opening: { type: Boolean, value: false }
}
Methods: {
  open(): void
}
Events: {
  complete: { food: '麻辣香锅' }
}

// === game-scratch ===
Properties: {
  food: { type: String, value: '' }
}
Methods: {
  reset(): void                                  // 重新绘制涂层
}
Events: {
  complete: { food: '麻辣香锅' }
}

// === game-lottery ===
Properties: {
  foods: { type: Array, value: [] }              // 多个结果
  drawing: { type: Boolean, value: false }
}
Methods: {
  draw(): void
}
Events: {
  complete: { foods: ['烧烤', '炸鸡'] }
}

// === result-panel ===
Properties: {
  visible: { type: Boolean, value: false }
  mode: { type: String, value: 'blindbox' }
  foods: { type: Array, value: [] }
}
Events: {
  close: {}
  again: {}                                      // 再来一次
}

// === food-card ===
Properties: {
  food: { type: Object, value: {} }              // { name, category }
  showDelete: { type: Boolean, value: false }
  showEdit: { type: Boolean, value: false }
}
Events: {
  tap: { food }
  delete: { food }
  edit: { food }
}
```

---

## 八、工具函数（utils/）完整接口

### `utils/constants.js`

```javascript
module.exports = {
  BUILTIN_FOODS,   // 内置美食对象
  CATEGORIES       // 分类名数组
}
```

### `utils/storage.js`

```javascript
module.exports = {
  // custom_food
  getCustomFoods()                    // 返回 Array，异常返回 []
  setCustomFoods(arr)                 // 保存数组

  // select_history
  getHistory()                        // 返回 Array，异常返回 []
  addHistory(record)                  // 追加到数组头部
  deleteHistory(id)                   // 按 id 删除
  clearHistory()                      // 清空

  // filter_config
  getFilterConfig()                   // 返回 Object，异常返回默认值
  setFilterConfig(obj)                // 保存
}
```

### `utils/random.js`

```javascript
module.exports = {
  /**
   * 无重复随机抽取
   * @param {string[]} pool - 菜品名数组
   * @param {number} n - 抽取数量
   * @returns {string[]|null} - 结果数组；n > pool.length 返回 null
   */
  drawWithoutRepeat(pool, n)
}
```

### `utils/filter.js`

```javascript
const { BUILTIN_FOODS } = require('./constants')
const { getCustomFoods } = require('./storage')

module.exports = {
  /**
   * 构建有效菜品池
   * @param {string[]} selectedCategories - 勾选的分类数组，空数组 = 全选
   * @returns {string[]} 去重后的菜品名数组
   */
  buildFoodPool(selectedCategories)
}
```

### `utils/validator.js`

```javascript
module.exports = {
  /**
   * 校验自定义菜品名
   * @param {string} name - 原始输入
   * @returns {{ valid: boolean, error: string, sanitized: string }}
   *   valid: true 通过
   *   error: 错误原因（valid=false 时有值）
   *   sanitized: trim 后的安全字符串
   */
  validateFoodName(name),

  /**
   * 校验分类是否合法
   * @param {string} category
   * @returns {boolean}
   */
  isValidCategory(category)
}
```

**校验规则：**

1. `trim()` 后长度为 0 → `"菜名不能为空"`
2. `trim()` 后长度 > 20 → `"菜名不能超过20个字"`
3. 包含 `<script`、`<img`、`onerror=`、`javascript:` 等 → `"菜名包含非法字符"`
4. 以上均通过 → `valid: true`，`sanitized` 为 trim 后的值

---

## 九、页面与组件交互流程图（首页核心逻辑）

```
用户打开小程序（首页）
    │
    ├── 1. onLoad：读取 filter_config，回填上次的 Mode / Count / Categories
    │
    ├── 2. 用户可操作：
    │   ├── 切换模式 → mode-switcher 触发 change → 更新 gameMode，切换动效组件
    │   ├── 勾选分类 → category-filter 触发 change → 更新 selectedCategories
    │   └── 选择数量 → count-selector 触发 change → 更新 drawCount
    │
    └── 3. 用户点击「帮我决定！」
        │
        ├── Step A：buildFoodPool(selectedCategories)
        │   └── 若返回空数组 → wx.showToast("还没有可选美食，请先勾选分类或添加自定义菜品")
        │
        ├── Step B：drawWithoutRepeat(pool, drawCount)
        │   └── 若返回 null → wx.showToast("备选美食不够啦，快去添加或减少抽取数量吧！")
        │
        ├── Step C：将抽取结果传给当前动效组件
        │   ├── 盲盒模式：game-blindbox.food = result[0]，调用 open()
        │   ├── 大转盘模式：game-wheel.foods = pool，调用 spin()（内部随机选 index）
        │   ├── 刮刮乐模式：game-scratch.food = result[0]，调用 reset()
        │   └── 抽签模式：game-lottery.foods = result，调用 draw()
        │
        ├── Step D：wx.vibrateShort() 震动反馈
        │
        ├── Step E：监听动效组件 complete 事件
        │   └── 显示 result-panel（visible=true，传入 mode + foods）
        │
        ├── Step F：调用 addHistory(record) 存入历史
        │
        └── Step G：调用 setFilterConfig(config) 保存当前偏好
```

---

## 十、核心算法详细说明

### 10.1 有效菜品池构建 `buildFoodPool`

```
输入：selectedCategories（string[]）
      - 非空数组：只取这些分类
      - 空数组 []：视为全选，取所有 9 个分类

Step 1：确定有效分类
    if selectedCategories.length === 0:
        effectiveCategories = CATEGORIES  // 全部 9 个
    else:
        effectiveCategories = selectedCategories

Step 2：从内置库取菜品
    pool = []
    for each cat in effectiveCategories:
        if BUILTIN_FOODS[cat] exists:
            pool.push(...BUILTIN_FOODS[cat])

Step 3：从自定义菜品取
    customs = getCustomFoods()
    for each food in customs:
        if food.category in effectiveCategories:
            pool.push(food.name)

Step 4：去重（使用 Set）
    return [...new Set(pool)]
```

### 10.2 无重复随机抽取 `drawWithoutRepeat`

```
输入：pool（string[]），n（number）

if pool.length === 0 → return []
if n > pool.length → return null

算法：Fisher-Yates 洗牌
    shuffled = [...pool]
    for i from shuffled.length-1 down to 1:
        j = Math.floor(Math.random() * (i + 1))
        swap shuffled[i], shuffled[j]

    return shuffled.slice(0, n)
```

### 10.3 大转盘物理阻尼动画

```
Canvas 尺寸：320×320 rpx（正方形）
扇形数量：min(pool.length, 12)，若 pool.length < 2 则显示 2 个占位扇形

旋转参数：
    - 目标 index：预先用 drawWithoutRepeat 算出结果，在 pool 中找到其 index
    - 目标角度 = index 对应的扇形中位线角度 + N 圈完整旋转（N = 3~5 圈随机）
    - 总时长：2000ms ~ 3000ms

每帧计算（requestAnimationFrame）：
    elapsed / duration → progress（0→1）
    easedProgress = 1 - Math.pow(1 - progress, 3)  // easeOutCubic
    currentAngle = startAngle + (targetAngle - startAngle) * easedProgress

结束时：精确停在目标角度，emit complete 事件
```

### 10.4 刮刮乐自动全开判定

```
Canvas 尺寸：300×200 rpx（矩形）

涂层绘制：fillRect 整个 Canvas，颜色 #C0C0C0，可叠加细微纹理

触摸擦除：
    touchstart/move 时，以触摸点为中心画圆（radius 20rpx）
    globalCompositeOperation = 'destination-out'

面积判定（每次 touchend 后执行）：
    读取 Canvas 像素数据（ImageData）
    统计 alpha === 0 的像素占比
    if 占比 >= 60%:
        清除剩余涂层（0.3s 淡出动画）
        emit complete

reset()：重新 fillRect 绘制完整涂层
```

---

## 十一、输入校验详细规则（validator.js）

```javascript
function validateFoodName(name) {
  // 1. trim
  const trimmed = (name || '').trim()

  // 2. 空值检查
  if (trimmed.length === 0) {
    return { valid: false, error: '菜名不能为空', sanitized: '' }
  }

  // 3. 长度检查
  if (trimmed.length > 20) {
    return { valid: false, error: '菜名不能超过20个字', sanitized: trimmed }
  }

  // 4. XSS/非法字符检查（不区分大小写）
  const dangerous = ['<script', '<img', 'onerror=', 'onload=', 'javascript:', '<iframe', '<a ']
  for (const pattern of dangerous) {
    if (trimmed.toLowerCase().includes(pattern.toLowerCase())) {
      return { valid: false, error: '菜名包含非法字符', sanitized: trimmed }
    }
  }

  return { valid: true, error: '', sanitized: trimmed }
}
```

---

## 十二、页面结构详细说明

### 12.1 首页 `pages/index/index`

**WXML 结构（从上到下）：**

```
1. 顶部标题区
   <view class="header">
     <text class="title">干饭盲选社</text>
     <text class="subtitle">今天吃什么？</text>
   </view>

2. 模式切换区
   <mode-switcher current="{{gameMode}}" bind:change="onModeChange" />

3. 动效展示区（条件渲染，高度 400rpx 左右）
   <view class="game-area">
     <game-blindbox wx:if="{{gameMode==='blindbox'}}" food="{{resultFood}}" opening="{{isPlaying}}" bind:complete="onGameComplete" />
     <game-wheel wx:if="{{gameMode==='wheel'}}" foods="{{foodPool}}" spinning="{{isPlaying}}" bind:complete="onGameComplete" />
     <game-scratch wx:if="{{gameMode==='scratch'}}" food="{{resultFood}}" bind:complete="onGameComplete" />
     <game-lottery wx:if="{{gameMode==='lottery'}}" foods="{{resultFoods}}" drawing="{{isPlaying}}" bind:complete="onGameComplete" />
   </view>

4. 结果展示区
   <result-panel visible="{{showResult}}" mode="{{gameMode}}" foods="{{resultFoods}}" bind:close="onCloseResult" bind:again="onDrawAgain" />

5. 底部操作栏
   <view class="bottom-bar">
     <category-filter selected="{{selectedCategories}}" bind:change="onCategoryChange" />
     <count-selector value="{{drawCount}}" bind:change="onCountChange" />
     <button class="cta-btn" bindtap="onDraw" disabled="{{isPlaying}}">帮我决定！</button>
   </view>
```

**JS 关键逻辑：**

```javascript
Page({
  data: {
    gameMode: 'blindbox',       // 当前模式
    drawCount: 1,               // 开奖数量
    selectedCategories: [],     // 已选分类
    foodPool: [],               // 有效菜品池
    resultFood: '',             // 单结果
    resultFoods: [],            // 多结果
    isPlaying: false,           // 动效进行中
    showResult: false           // 结果面板
  },

  onLoad() {
    const config = getFilterConfig()
    this.setData({
      gameMode: config.gameMode,
      drawCount: config.drawCount,
      selectedCategories: config.selectedCategories
    })
    this.refreshPool()
  },

  onModeChange(e) {
    this.setData({ gameMode: e.detail.mode })
  },

  onCategoryChange(e) {
    this.setData({ selectedCategories: e.detail.selected }, () => {
      this.refreshPool()
    })
  },

  onCountChange(e) {
    this.setData({ drawCount: e.detail.count })
  },

  refreshPool() {
    const pool = buildFoodPool(this.data.selectedCategories)
    this.setData({ foodPool: pool })
  },

  onDraw() {
    const { foodPool, drawCount, gameMode } = this.data
    if (foodPool.length === 0) {
      wx.showToast({ title: '还没有可选美食，请先勾选分类', icon: 'none' })
      return
    }
    const result = drawWithoutRepeat(foodPool, drawCount)
    if (result === null) {
      wx.showToast({ title: '备选美食不够啦，快去添加或减少抽取数量吧！', icon: 'none' })
      return
    }
    this.setData({
      isPlaying: true,
      resultFood: result[0],
      resultFoods: result
    })
    wx.vibrateShort()

    // 保存偏好
    setFilterConfig({
      gameMode, drawCount,
      selectedCategories: this.data.selectedCategories
    })
  },

  onGameComplete(e) {
    this.setData({ isPlaying: false, showResult: true })
    // 保存历史
    addHistory({
      id: 'h_' + Date.now() + '_' + Math.random().toString(16).slice(2,6),
      mode: this.data.gameMode,
      modeName: { blindbox:'盲盒', wheel:'大转盘', scratch:'刮刮乐', lottery:'抽签' }[this.data.gameMode],
      selectedFoods: this.data.resultFoods,
      count: this.data.drawCount,
      filterCategories: this.data.selectedCategories,
      timestamp: Date.now(),
      dateStr: new Date().toISOString().replace('T',' ').slice(0,16)
    })
  },

  onCloseResult() {
    this.setData({ showResult: false })
  },

  onDrawAgain() {
    this.setData({ showResult: false }, () => { this.onDraw() })
  }
})
```

### 12.2 美食管理页 `pages/food-manage/food-manage`

**功能要点：**

- 顶部：「内置美食库」折叠面板（默认折叠）
- 中部：自定义菜品列表（空态：插图 + "还没有自定义美食，去添加吧~"）
- 底部：大按钮 `+ 添加我的美食`
- 点击添加/编辑 → 弹出表单弹窗（菜名 input + 分类 picker）
- 左滑 → 红色删除按钮 → 二次确认弹窗
- 表单校验使用 `validateFoodName()`

### 12.3 历史记录页 `pages/history/history`

**功能要点：**

- 列表按时间倒序，每项显示：模式 icon + 菜品名（多个用 `·` 分隔）+ 日期
- 点击→弹出详情弹窗（含「再来一次」按钮）
- 「再来一次」→ 回填 filter_config + 跳转首页 + 自动触发抽取
- 左滑单条删除
- 顶部「清空全部」按钮 + 二次确认
- 空态：插图 + "还没有记录，去首页抽一个吧~"

---

## 十三、全局 app.json 完整配置

```json
{
  "pages": [
    "pages/index/index",
    "pages/food-manage/food-manage",
    "pages/history/history"
  ],
  "window": {
    "navigationBarBackgroundColor": "#FF6B35",
    "navigationBarTitleText": "干饭盲选社",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#FFF3E0"
  },
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#FF6B35",
    "backgroundColor": "#FFFFFF",
    "borderStyle": "white",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "首页",
        "iconPath": "images/tab-home.png",
        "selectedIconPath": "images/tab-home-active.png"
      },
      {
        "pagePath": "pages/food-manage/food-manage",
        "text": "美食管理",
        "iconPath": "images/tab-food.png",
        "selectedIconPath": "images/tab-food-active.png"
      },
      {
        "pagePath": "pages/history/history",
        "text": "历史记录",
        "iconPath": "images/tab-history.png",
        "selectedIconPath": "images/tab-history-active.png"
      }
    ]
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

---

## 十四、全局样式 app.wxss

```css
page {
  background-color: #FFF3E0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 28rpx;
  color: #333333;
  line-height: 1.6;
}

/* 通用卡片 */
.card {
  background: #FFFFFF;
  border-radius: 24rpx;
  padding: 24rpx;
  margin: 16rpx 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(255, 107, 53, 0.15);
}

/* 主按钮 */
.btn-primary {
  background: linear-gradient(135deg, #FF6B35, #FFA726);
  color: #FFFFFF;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: bold;
  padding: 20rpx 48rpx;
  border: none;
  min-width: 200rpx;
  min-height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary:active {
  opacity: 0.85;
  transform: scale(0.97);
}

.btn-primary[disabled] {
  background: #CCCCCC;
  color: #999999;
}

/* 次要按钮 */
.btn-secondary {
  background: #FFFFFF;
  color: #FF6B35;
  border: 2rpx solid #FF6B35;
  border-radius: 48rpx;
  font-size: 28rpx;
  padding: 16rpx 32rpx;
  min-height: 72rpx;
}

/* 标签 */
.tag {
  display: inline-block;
  background: #FFF3E0;
  color: #FF6B35;
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  margin: 4rpx;
}

.tag.active {
  background: #FF6B35;
  color: #FFFFFF;
}

/* 空态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 48rpx;
}

.empty-state image {
  width: 240rpx;
  height: 240rpx;
  margin-bottom: 24rpx;
}

.empty-state text {
  color: #999999;
  font-size: 28rpx;
}
```

---

## 十五、Canvas 组件开发注意事项（重要）

生成 Canvas 相关代码时，必须遵循以下规范：

1. **使用 Canvas 2D API**：`<canvas type="2d" id="myCanvas" />`
2. **获取上下文**：在 `ready` 生命周期中用 `wx.createSelectorQuery()` 获取 node，再 `node.getContext('2d')`
3. **rpx 转 px**：Canvas 内所有坐标需转换为 px，使用 `wx.getSystemInfoSync().pixelRatio` 和屏幕宽度计算
4. **释放资源**：组件 `detached` 时必须 `canvas.requestAnimationFrame` 停止，避免内存泄漏
5. **真机兼容**：避免使用 `ctx.roundRect`（部分旧机不支持），用 `arc` + `lineTo` 手动绘制圆角矩形

### Canvas 初始化模板代码

```javascript
Component({
  lifetimes: {
    ready() {
      const query = this.createSelectorQuery()
      query.select('#myCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          const canvas = res[0].node
          const ctx = canvas.getContext('2d')
          const dpr = wx.getSystemInfoSync().pixelRatio
          canvas.width = res[0].width * dpr
          canvas.height = res[0].height * dpr
          ctx.scale(dpr, dpr)
          this.canvas = canvas
          this.ctx = ctx
          this.canvasWidth = res[0].width
          this.canvasHeight = res[0].height
          this._draw()
        })
    },
    detached() {
      if (this._rafId) {
        this.canvas.cancelAnimationFrame(this._rafId)
      }
    }
  }
})
```

---

## 十六、错误处理与边界情况（所有生成代码必须处理）

| 场景 | 处理方式 |
|------|----------|
| `wx.getStorageSync` 读取失败 | try-catch，返回安全默认值（`[]`、`{}`） |
| 菜品池为空（无分类 + 无自定义） | `wx.showToast` 提示，按钮不执行抽取 |
| 菜品池数量 < 开奖数量 | `wx.showToast` 友好提示，不报错 |
| 用户输入纯空格 | `validateFoodName` 拦截 |
| 用户输入 `<script>` 等 | `validateFoodName` 拦截 |
| 用户输入超过 20 字 | `validateFoodName` 拦截 |
| 历史记录超过 200 条 | `addHistory` 内部自动删除最旧记录 |
| Canvas 组件未初始化完就被调用 | 在 spin()/draw() 等方法内检查 `this.ctx` 是否存在 |
| 快速连续点击「帮我决定」 | 按钮在 `isPlaying=true` 时 disabled |
| 大转盘旋转中切换页面 | detached 时 cancelAnimationFrame |
| 自定义菜品分类被误删（极端情况） | `buildFoodPool` 只取匹配的自定义菜品 |

---

## 十七、代码风格约定

```javascript
// ✅ 正确：CommonJS
const { getCustomFoods, setCustomFoods } = require('../../utils/storage')
module.exports = { ... }

// ❌ 错误：ES6 import/export（页面和组件中）
import { getCustomFoods } from '../../utils/storage'

// ✅ 正确：函数声明
function buildFoodPool(categories) { ... }

// ✅ 正确：箭头函数用于回调
const result = list.map(item => item.name)

// ✅ 正确：命名规范
// 文件名：kebab-case（game-wheel）
// 变量/函数：camelCase（buildFoodPool）
// 常量：UPPER_SNAKE（BUILTIN_FOODS）
// Storage Key：snake_case（custom_food）
// 组件事件：kebab-case（bind:mode-change）

// ✅ 正确：注释用中文，JSDoc 风格
/**
 * 从菜品数组中无重复抽取 n 个
 * @param {string[]} pool - 菜品名数组
 * @param {number} n - 抽取数量
 * @returns {string[]|null}
 */
```

---

## 十八、开发顺序（按此顺序生成代码）

| 阶段 | 文件 | 优先级 |
|------|------|:--:|
| 1 | `utils/constants.js` | 🔴 最高 |
| 2 | `utils/validator.js` | 🔴 最高 |
| 3 | `utils/storage.js` | 🔴 最高 |
| 4 | `utils/random.js` | 🔴 最高 |
| 5 | `utils/filter.js` | 🔴 最高 |
| 6 | `app.json` + `app.wxss` + `app.js` | 🔴 最高 |
| 7 | `components/mode-switcher/` | 🟡 高 |
| 8 | `components/category-filter/` | 🟡 高 |
| 9 | `components/count-selector/` | 🟡 高 |
| 10 | `components/result-panel/` | 🟡 高 |
| 11 | `components/food-card/` | 🟡 高 |
| 12 | `pages/index/index`（静态布局 + 数据联通） | 🟡 高 |
| 13 | `components/game-blindbox/` | 🟢 中 |
| 14 | `components/game-lottery/` | 🟢 中 |
| 15 | `components/game-wheel/` | 🟢 中 |
| 16 | `components/game-scratch/` | 🟢 中 |
| 17 | `pages/food-manage/food-manage` | 🟢 中 |
| 18 | `pages/history/history` | 🟢 中 |
| 19 | 首页四种模式联动调试 | 🔵 收尾 |
| 20 | UI 美化、动效微调 | 🔵 收尾 |

---

## 十九、每次对话的上下文模板

当开启新的 VibeCoding 对话时，请使用以下模板：

```
【项目】干饭盲选社 - 微信小程序
【文档】请先阅读本文档（开发指南 README）的全部内容，理解项目全貌。

【当前任务】
[在此描述本次需要生成的具体代码/组件/页面]

【涉及文件】
- 需要修改/新建的文件路径列表

【依赖关系】
- 该文件依赖哪些已有的 utils / components（引用路径）

【输出要求】
- 完整可运行的代码，不要省略
- 每个文件分别标注文件名和路径
- 使用 CommonJS 模块化
- 遵循本文档的代码风格和组件接口约定
- 处理所有边界情况和错误
```

---

## 二十、验收标准速查（生成代码后自检）

| # | 检查项 | ✓ |
|---|--------|---|
| 1 | 代码使用 CommonJS（`require`/`module.exports`），无 ES6 import | ☐ |
| 2 | 单位使用 rpx，无 px | ☐ |
| 3 | Canvas 使用 type="2d" | ☐ |
| 4 | 存储使用 `wx.setStorageSync` / `wx.getStorageSync` | ☐ |
| 5 | 所有异步存储操作有 try-catch | ☐ |
| 6 | 输入校验覆盖：空值、超长、XSS | ☐ |
| 7 | 菜品池为空 / 不足时有 toast 提示 | ☐ |
| 8 | 按钮在动效进行中 disabled | ☐ |
| 9 | 组件 detached 时释放 Canvas 资源 | ☐ |
| 10 | 按钮最小点击区域 ≥ 88rpx | ☐ |

---

<p align="center">
  <strong>⚠️ 以上为 AI 开发本项目所需知道的全部上下文。</strong>
  <br>
  <sub>每次新对话请包含本文档 · 数据结构不可随意变更 · 遇到不确定请先询问</sub>
</p>