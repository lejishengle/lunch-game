/**
 * 历史记录页面
 *
 * 功能：
 *   ① 列表展示（最新在前），含统计摘要
 *   ② 点击记录 → 详情弹窗 + "再来一次"回填跳转
 *   ③ 左滑单条删除 + 顶部清空全部（二次确认）
 *   ④ 分页加载（每页 20 条），超过 50 条自动启用
 *   ⑤ 空态引导跳转首页
 */

var storage = require('../../utils/storage');

var PAGE_SIZE = 20;                   // 每页条数
var PAGINATION_THRESHOLD = 50;       // 超过此条数启用分页

/* 模式映射 */
var MODE_EMOJI = {
  0: '🎁', 1: '🎡', 2: '🎫', 3: '🎋'
};
var MODE_NAMES = {
  0: '盲盒', 1: '大转盘', 2: '刮刮乐', 3: '抽签'
};

/* 分类 emoji */
var CAT_EMOJI = {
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
    /* 统计 */
    stats: { total: 0, today: 0, week: 0, topCategory: '-' },

    /* 列表 + 分页 */
    fullList: [],
    displayList: [],
    page: 1,
    pageSize: PAGE_SIZE,
    hasMore: false,
    remaining: 0,

    /* 映射 */
    modeEmoji: MODE_EMOJI,
    modeNames: MODE_NAMES,
    catEmoji: CAT_EMOJI,

    /* 左滑 */
    swipedId: null,
    _touchStartX: 0,
    _touchStartY: 0,

    /* 详情弹窗 */
    showDetail: false,
    detailItem: null
  },

  /* ===== 生命周期 ===== */
  onShow: function () {
    this.loadHistory();
  },

  /* =================================================================
     ===== 数据加载 =====
     ================================================================= */
  loadHistory: function () {
    var list = storage.getHistory();

    // 按时间降序排列（最新在上）
    list.sort(function (a, b) {
      return new Date(b.time) - new Date(a.time);
    });

    // 统计
    var stats = this._calcStats(list);

    // 分页：超过阈值时仅展示首页
    var hasMore = list.length > PAGINATION_THRESHOLD;
    var displayList = hasMore ? list.slice(0, PAGE_SIZE) : list;
    var remaining = hasMore ? list.length - PAGE_SIZE : 0;

    this.setData({
      fullList: list,
      displayList: displayList,
      page: 1,
      hasMore: hasMore,
      remaining: remaining,
      stats: stats
    });
  },

  /* 加载更多 */
  loadMore: function () {
    if (!this.data.hasMore) return;

    var nextPage = this.data.page + 1;
    var start = 0;
    var end = nextPage * PAGE_SIZE;
    var fullList = this.data.fullList;

    if (start >= fullList.length) {
      this.setData({ hasMore: false, remaining: 0 });
      return;
    }

    var displayList = fullList.slice(0, Math.min(end, fullList.length));
    var remaining = fullList.length - displayList.length;

    this.setData({
      displayList: displayList,
      page: nextPage,
      hasMore: remaining > 0,
      remaining: remaining
    });
  },

  /* ---- 统计计算 ---- */
  _calcStats: function (list) {
    var now = new Date();
    var todayStr = now.toDateString();
    var weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    var today = 0;
    var week = 0;
    var catCount = {};

    for (var i = 0; i < list.length; i++) {
      var d = new Date(list[i].time);
      if (d.toDateString() === todayStr) today++;
      if (d >= weekAgo) week++;
      var cat = list[i].category || '其他';
      catCount[cat] = (catCount[cat] || 0) + 1;
    }

    var topCat = '-';
    var max = 0;
    for (var k in catCount) {
      if (catCount.hasOwnProperty(k) && catCount[k] > max) {
        max = catCount[k];
        topCat = k;
      }
    }

    return {
      total: list.length,
      today: today,
      week: week,
      topCategory: topCat
    };
  },

  /* =================================================================
     ===== 清空全部 =====
     ================================================================= */
  onClearHistory: function () {
    var that = this;
    if (this.data.fullList.length === 0) return;

    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有历史记录吗？此操作不可恢复。',
      confirmText: '清空',
      confirmColor: '#F44336',
      success: function (res) {
        if (res.confirm) {
          storage.clearHistory();
          that.setData({
            fullList: [],
            displayList: [],
            hasMore: false,
            remaining: 0,
            page: 1,
            stats: { total: 0, today: 0, week: 0, topCategory: '-' },
            swipedId: null
          });
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  },

  /* =================================================================
     ===== 左滑单条删除 =====
     ================================================================= */
  onSwipeStart: function (e) {
    this.data._touchStartX = e.touches[0].clientX;
    this.data._touchStartY = e.touches[0].clientY;
  },

  onSwipeEnd: function (e) {
    var id = e.currentTarget.dataset.id;
    var dx = e.changedTouches[0].clientX - this.data._touchStartX;
    var dy = e.changedTouches[0].clientY - this.data._touchStartY;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
      this.setData({
        swipedId: dx < 0 ? id : null
      });
    }
  },

  onTapList: function () {
    if (this.data.swipedId) {
      this.setData({ swipedId: null });
    }
  },

  onDeleteItem: function (e) {
    var that = this;
    var id = e.currentTarget.dataset.id;
    var name = e.currentTarget.dataset.name;

    // 收起左滑
    that.setData({ swipedId: null });

    wx.showModal({
      title: '确认删除',
      content: '确定要删除「' + name + '」这条记录吗？',
      confirmText: '删除',
      confirmColor: '#F44336',
      success: function (res) {
        if (res.confirm) {
          // 从内存 & 存储中删除
          var fullList = that.data.fullList.filter(function (item) {
            return item.id !== id;
          });
          var displayList = that.data.displayList.filter(function (item) {
            return item.id !== id;
          });

          storage.setHistory(fullList);

          var stats = that._calcStats(fullList);
          var hasMore = fullList.length > displayList.length;
          var remaining = hasMore ? fullList.length - displayList.length : 0;

          that.setData({
            fullList: fullList,
            displayList: displayList,
            stats: stats,
            hasMore: hasMore,
            remaining: remaining
          });

          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  /* =================================================================
     ===== 详情弹窗 =====
     ================================================================= */
  onShowDetail: function (e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.fullList;
    var item = null;

    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        item = list[i];
        break;
      }
    }

    if (!item) return;

    // 收起左滑
    this.setData({ swipedId: null, showDetail: true, detailItem: item });
  },

  onHideDetail: function () {
    this.setData({ showDetail: false, detailItem: null });
  },

  preventTouchMove: function () {
    return false;
  },

  /* =================================================================
     ===== "再来一次" → 回填跳转首页 =====
     ================================================================= */
  onReplay: function () {
    var item = this.data.detailItem;
    if (!item) return;

    // 通过 globalData 传递回填参数
    var app = getApp();
    app.globalData.pendingDraw = {
      mode: typeof item.mode === 'number' ? item.mode : 0,
      categories: item.category ? [item.category] : [],
      quantity: item.quantity || 1
    };

    // 关闭详情
    this.setData({ showDetail: false, detailItem: null });

    // 切换到首页 Tab
    wx.switchTab({ url: '/pages/index/index' });
  },

  /* =================================================================
     ===== 空态 → 去抽取 =====
     ================================================================= */
  onGoDecide: function () {
    wx.switchTab({ url: '/pages/index/index' });
  },

});
