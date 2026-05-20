var constants = require('../../utils/constants');
var storage = require('../../utils/storage');
var randomUtils = require('../../utils/random');
var filterUtils = require('../../utils/filter');

/** 分类→emoji 映射表 */
var FOOD_EMOJI_MAP = {
  '米饭/套餐': '🍚',
  '面食/粉类': '🍜',
  '火锅/冒菜': '🍲',
  '炸鸡/汉堡': '🍔',
  '日料/寿司': '🍣',
  '韩餐/烤肉': '🥩',
  '小吃/凉菜': '🥟',
  '甜品/饮品': '🍰',
  '粥/汤类': '🥣'
};

Page({
  data: {
    /** 状态栏高度 */
    statusBarHeight: 0,

    /** 模式列表 */
    modes: [
      { name: '盲盒', emoji: '🎁' },
      { name: '大转盘', emoji: '🎡' },
      { name: '刮刮乐', emoji: '🎫' },
      { name: '抽签', emoji: '🎋' }
    ],
    activeMode: 0,

    /** 分类 */
    categories: constants.CATEGORIES,
    selectedCategories: [],

    /** 数量 */
    quantities: [1, 2, 3, 5],
    quantity: 1,

    /** 大转盘专用 */
    wheelPool: [],
    isSpinning: false,

    /** 结果 */
    results: [],
    foodEmojis: FOOD_EMOJI_MAP
  },

  onLoad: function () {
    var sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight });
    this.restoreFilter();
  },

  /* ===== 模式切换 ===== */
  onSwitchMode: function (e) {
    var index = parseInt(e.currentTarget.dataset.index);
    if (index === this.data.activeMode) return;
    this.setData({ activeMode: index, results: [] });
    wx.vibrateShort({ type: 'light' }).catch(function () {});
  },

  /* ===== 分类筛选 ===== */
  onToggleCategory: function (e) {
    var category = e.currentTarget.dataset.category;
    var selected = this.data.selectedCategories.slice();
    var idx = selected.indexOf(category);

    if (idx > -1) {
      selected.splice(idx, 1);
    } else {
      selected.push(category);
    }

    this.setData({ selectedCategories: selected, results: [] });
    this.persistFilter(selected, this.data.quantity);
  },

  /* ===== 数量选择 ===== */
  onSelectQuantity: function (e) {
    var value = parseInt(e.currentTarget.dataset.value);
    if (value === this.data.quantity) return;

    this.setData({ quantity: value, results: [] });
    this.persistFilter(this.data.selectedCategories, value);
    wx.vibrateShort({ type: 'light' }).catch(function () {});
  },

  /* ===== 帮我决定！ ===== */
  onDecide: function () {
    var that = this;
    var selected = that.data.selectedCategories;

    if (selected.length === 0) {
      wx.showToast({ title: '请至少选择一个分类', icon: 'none' });
      return;
    }

    // 构建菜品池
    var pool = filterUtils.buildFoodPool(selected);
    if (pool.length < 1) {
      wx.showToast({ title: '可选菜品不足', icon: 'none' });
      return;
    }

    // 大转盘模式：走组件旋转流程（仅支持单抽）
    if (that.data.activeMode === 1) {
      that.startWheelSpin(pool);
      return;
    }

    // 其他模式：直接随机抽取
    var quantity = that.data.quantity;
    if (pool.length < quantity) {
      wx.showToast({
        title: '可选菜品不足 ' + quantity + ' 个',
        icon: 'none'
      });
      return;
    }

    var results = randomUtils.drawWithoutRepeat(pool, quantity);
    if (!results) {
      wx.showToast({ title: '抽取失败，请重试', icon: 'none' });
      return;
    }

    that.setData({ results: results });
    that.saveResults(results);
    wx.vibrateLong().catch(function () {});
  },

  /* ===== 大转盘旋转 ===== */
  startWheelSpin: function (pool) {
    var that = this;

    // 限制扇区数量
    var displayCount = Math.min(pool.length, 12);
    var wheelPool = pool.slice(0, displayCount);

    // 随机抽取一个作为目标
    var targetIndex = Math.floor(Math.random() * wheelPool.length);

    that.setData({
      wheelPool: wheelPool,
      isSpinning: true,
      results: []
    });

    // 等待组件渲染完毕再触发旋转
    var wheel = that.selectComponent('#game-wheel');
    if (!wheel) {
      console.error('[index] 未找到 game-wheel 组件');
      that.setData({ isSpinning: false });
      return;
    }

    // 给 Canvas 初始化留一点时间（首次渲染）
    setTimeout(function () {
      wheel.rotate(targetIndex);
    }, 150);
  },

  /* ===== 大转盘旋转完成 ===== */
  onWheelComplete: function (e) {
    var foodName = e.detail.foodName;
    this.setData({
      results: [foodName],
      isSpinning: false
    });
    this.saveResults([foodName]);
  },

  /* ===== 批量保存结果到历史 ===== */
  saveResults: function (results) {
    var that = this;
    var now = new Date().toISOString();
    for (var i = 0; i < results.length; i++) {
      storage.addHistory({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + i,
        foodName: results[i],
        category: that.resolveCategory(results[i]),
        time: now
      });
    }
  },

  /* ===== 辅助：反查菜品所属分类 ===== */
  resolveCategory: function (foodName) {
    var builtin = constants.BUILTIN_FOODS;
    for (var cat in builtin) {
      if (builtin.hasOwnProperty(cat)) {
        var dishes = builtin[cat];
        if (dishes.indexOf(foodName) > -1) return cat;
      }
    }
    var customs = storage.getCustomFoods();
    for (var i = 0; i < customs.length; i++) {
      if (customs[i].name === foodName) return customs[i].category;
    }
    return '';
  },

  /* ===== 筛选持久化 ===== */
  persistFilter: function (categories, quantity) {
    var config = storage.getFilterConfig();
    config.categories = categories;
    config.quantity = quantity;
    storage.setFilterConfig(config);
  },

  restoreFilter: function () {
    var config = storage.getFilterConfig();
    var selected = [];
    var quantity = 1;

    if (config) {
      if (Array.isArray(config.categories)) {
        selected = config.categories;
      }
      if (typeof config.quantity === 'number' && [1, 2, 3, 5].indexOf(config.quantity) > -1) {
        quantity = config.quantity;
      }
    }

    if (selected.length === 0) {
      selected = constants.CATEGORIES.slice();
    }

    this.setData({
      selectedCategories: selected,
      quantity: quantity
    });
  }
});
