/**
 * 盲盒组件 — 纯 CSS 3D 动画实现
 *
 * 动画流程：
 *   ① 0.0~0.5s  盒子上下弹跳（translateY 波动）
 *   ② 0.5~1.0s  盒盖向上翻转打开（rotateX，transform-origin: top）
 *   ③ 1.0~1.3s  菜品名从盒内弹性弹出（scale 0→1.2→1）
 *   ④ 1.3s+      触发 bind:complete 事件
 *
 * 各阶段伴随 wx.vibrateShort() 震动反馈
 *
 * Properties:
 *   foodName  {String}   预设结果菜品名（为空时从 pool 随机取）
 *   pool      {Array}    候选菜品池
 *   disabled  {Boolean}  是否禁用交互
 *
 * Methods (父组件通过 selectComponent 调用):
 *   open()               触发开盒动画
 *   reset()              重置为初始闭合状态
 *
 * Events:
 *   bind:complete  e.detail = { foodName }
 */

/* 动画阶段常量 */
var PHASE_IDLE = 'idle';
var PHASE_SHAKE = 'shaking';
var PHASE_OPEN = 'opening';
var PHASE_POP = 'popping';
var PHASE_DONE = 'done';

/* 时间节点（ms） */
var T_SHAKE = 500;
var T_OPEN = 500;
var T_POP = 400;     // 实际 pop 动画 0.3s，多留余量
var T_COMPLETE = T_SHAKE + T_OPEN + T_POP; // 1400ms

Component({
  properties: {
    foodName: {
      type: String,
      value: ''
    },
    pool: {
      type: Array,
      value: []
    },
    disabled: {
      type: Boolean,
      value: false
    }
  },

  data: {
    displayFood: '',
    displayEmoji: '🍽️',
    animState: PHASE_IDLE // idle | shaking | opening | popping | done
  },

  lifetimes: {
    attached: function () {
      this._timers = [];
      this.resolveFood();
    },

    detached: function () {
      this._clearTimers();
    }
  },

  methods: {

    /* ---------- 确定展示菜品 ---------- */
    resolveFood: function () {
      var foodName = this.properties.foodName;
      var pool = this.properties.pool || [];

      if (!foodName && pool.length > 0) {
        var idx = Math.floor(Math.random() * pool.length);
        foodName = pool[idx];
      }

      if (!foodName) {
        foodName = '神秘菜品';
      }

      // emoji 关键词匹配
      var emoji = '🎁';
      var emojiRules = [
        { keys: ['饭', '盖饭', '拌饭', '丼', '咖喱'], e: '🍚' },
        { keys: ['面', '粉', '米线', '拉面'], e: '🍜' },
        { keys: ['火锅', '冒菜', '麻辣', '串', '钵钵鸡'], e: '🍲' },
        { keys: ['汉堡', '炸鸡', '鸡排', '薯条', '鸡块', '鸡米花', '鸡腿', '鸡翅'], e: '🍔' },
        { keys: ['寿司', '刺身', '日料', '鳗鱼', '天妇罗', '乌冬'], e: '🍣' },
        { keys: ['烤肉', '韩餐', '石锅', '部队锅'], e: '🥩' },
        { keys: ['饺子', '包子', '饼', '灌汤', '抄手', '煎饼', '凉皮'], e: '🥟' },
        { keys: ['甜', '冰', '奶', '茶', '露', '蛋挞', '提拉', '蛋糕'], e: '🍰' },
        { keys: ['粥', '汤', '羹'], e: '🥣' },
        { keys: ['鸡', '鸭', '鹅'], e: '🍗' },
        { keys: ['鱼', '虾', '蟹', '海鲜'], e: '🦐' },
        { keys: ['肉', '牛', '羊', '猪', '排'], e: '🥩' },
        { keys: ['螺蛳粉', '酸辣粉'], e: '🍜' }
      ];

      for (var i = 0; i < emojiRules.length; i++) {
        var rule = emojiRules[i];
        for (var k = 0; k < rule.keys.length; k++) {
          if (foodName.indexOf(rule.keys[k]) !== -1) {
            emoji = rule.e;
            break;
          }
        }
        if (emoji !== '🎁') break;
      }

      this.setData({
        displayFood: foodName,
        displayEmoji: emoji
      });
    },

    /* ---------- 开盒动画入口 ---------- */
    open: function () {
      if (this.properties.disabled) return;
      if (this.data.animState !== PHASE_IDLE && this.data.animState !== PHASE_DONE) return;

      // 重新随机菜品
      this.resolveFood();

      var that = this;

      // ① 弹跳阶段
      that.setData({ animState: PHASE_SHAKE });
      wx.vibrateShort({ type: 'light' }).catch(function () {});

      that._schedule(function () {
        // ② 开盖阶段
        that.setData({ animState: PHASE_OPEN });
        wx.vibrateShort({ type: 'medium' }).catch(function () {});
      }, T_SHAKE);

      that._schedule(function () {
        // ③ 弹出阶段
        that.setData({ animState: PHASE_POP });
        wx.vibrateShort({ type: 'light' }).catch(function () {});
      }, T_SHAKE + T_OPEN);

      that._schedule(function () {
        // ④ 完成
        that.setData({ animState: PHASE_DONE });
        that.triggerEvent('complete', { foodName: that.data.displayFood });
      }, T_COMPLETE);
    },

    /* ---------- 重置为闭合状态 ---------- */
    reset: function () {
      this._clearTimers();
      this.resolveFood();
      this.setData({ animState: PHASE_IDLE });
    },

    /* ---------- 内部：定时器管理 ---------- */
    _schedule: function (fn, delay) {
      var id = setTimeout(fn, delay);
      this._timers.push(id);
      return id;
    },

    _clearTimers: function () {
      for (var i = 0; i < this._timers.length; i++) {
        clearTimeout(this._timers[i]);
      }
      this._timers = [];
    }
  }
});
