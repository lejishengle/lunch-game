/**
 * 刮刮乐组件 — Canvas 2D 实现
 *
 * 双层结构：底层结果文字 + 顶层 Canvas 涂层
 * 手指滑动时使用 globalCompositeOperation='destination-out' 擦除涂层
 * 当擦除面积 ≥ 60% 时自动揭开剩余涂层（0.3s 淡出动画）
 *
 * Properties:
 *   foodName  {String}   预设结果菜品名（为空时从 pool 随机取一个）
 *   pool      {Array}    候选菜品池
 *   disabled  {Boolean}  是否禁用刮开交互
 *
 * Methods (父组件通过 selectComponent 调用):
 *   reset()              重新绘制涂层（会重新随机菜品）
 *   reveal()             强制揭开涂层
 *
 * Events:
 *   bind:complete  e.detail = { foodName }
 */

/* 配色常量 */
var CANVAS_W = 300;           // 逻辑宽度
var CANVAS_H = 200;           // 逻辑高度
var COATING_COLOR = '#C0C0C0';
var BRUSH_RADIUS = 18;        // 擦除笔刷半径
var REVEAL_THRESHOLD = 0.6;   // 自动揭开阈值（60%）
var FADE_DURATION = 300;      // 淡出动画时长（ms）
var PROGRESS_STRIDE = 6;      // getImageData 采样步长（越大越快越粗略）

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
    displayEmoji: '🍽️',   // 🍽️
    coatingOpacity: 1,
    coatingShow: true
  },

  /* ===== 生命周期 ===== */
  lifetimes: {
    attached: function () {
      this._ctx = null;
      this._canvas = null;
      this._dpr = 1;
      this._erased = false;        // 是否已揭开
      this._lastX = undefined;     // 上一个触摸点 X
      this._lastY = undefined;     // 上一个触摸点 Y
      this._lastCheck = 0;         // 上次进度检查时间戳
      this._rect = null;           // Canvas 屏幕 rect 缓存

      var that = this;
      setTimeout(function () {
        that.initCanvas();
      }, 100);
    },

    detached: function () {
      this._ctx = null;
      this._canvas = null;
    }
  },

  /* ===== 方法 ===== */
  methods: {

    /* ---------- 初始化 Canvas ---------- */
    initCanvas: function () {
      var that = this;
      var query = this.createSelectorQuery();
      query.select('#scratch-canvas')
        .fields({ node: true, size: true })
        .exec(function (res) {
          if (!res || !res[0] || !res[0].node) {
            console.error('[game-scratch] Canvas 节点获取失败');
            return;
          }

          var canvas = res[0].node;
          var dpr = wx.getSystemInfoSync().pixelRatio || 2;

          that._canvas = canvas;
          that._ctx = canvas.getContext('2d');
          that._dpr = dpr;

          canvas.width = CANVAS_W * dpr;
          canvas.height = CANVAS_H * dpr;
          that._ctx.scale(dpr, dpr);

          // 确定展示的菜品
          that.resolveFood();
          // 绘制涂层
          that.drawCoating();
          // 延迟缓存 canvas 屏幕位置（等布局稳定）
          setTimeout(function () {
            that.cacheRect();
          }, 80);
        });
    },

    /* ---------- 确定展示菜品 ---------- */
    resolveFood: function () {
      var foodName = this.properties.foodName;
      var pool = this.properties.pool || [];

      // 没有预设值时从 pool 随机取
      if (!foodName && pool.length > 0) {
        var idx = Math.floor(Math.random() * pool.length);
        foodName = pool[idx];
      }

      if (!foodName) {
        foodName = '神秘菜品';
      }

      // 简单 emoji 匹配：按关键词映射
      var emoji = '🍽️'; // 🍽️ 默认
      var emojiRules = [
        { keys: ['饭', '盖饭', '拌饭', '丼', '咖喱'], e: '🍚' },       // 🍚
        { keys: ['面', '粉', '米线', '拉面'], e: '🍜' },                 // 🍜
        { keys: ['火锅', '冒菜', '麻辣', '串', '钵钵鸡'], e: '🍲' },     // 🍲
        { keys: ['汉堡', '炸鸡', '鸡排', '薯条', '鸡块', '鸡米花', '鸡腿', '鸡翅'], e: '🍔' }, // 🍔
        { keys: ['寿司', '刺身', '日料', '鳗鱼', '天妇罗', '乌冬'], e: '🍣' }, // 🍣
        { keys: ['烤肉', '韩餐', '石锅', '部队锅'], e: '🥩' },           // 🥩
        { keys: ['饺子', '包子', '饼', '灌汤', '抄手', '煎饼', '凉皮'], e: '🥟' }, // 🥟
        { keys: ['甜', '冰', '奶', '茶', '露', '蛋挞', '提拉', '蛋糕'], e: '🍰' }, // 🍰
        { keys: ['粥', '汤', '羹'], e: '🥣' },                           // 🥣
        { keys: ['螺蛳粉', '酸辣粉'], e: '🍜' },                         // 🍜
        { keys: ['鸡', '鸭', '鹅'], e: '🍗' },                           // 🍗
        { keys: ['鱼', '虾', '蟹', '海鲜'], e: '🦐' },                   // 🦐
        { keys: ['肉', '牛', '羊', '猪', '排'], e: '🥩' }                // 🥩
      ];

      for (var i = 0; i < emojiRules.length; i++) {
        var rule = emojiRules[i];
        for (var k = 0; k < rule.keys.length; k++) {
          if (foodName.indexOf(rule.keys[k]) !== -1) {
            emoji = rule.e;
            break;
          }
        }
        if (emoji !== '🍽️') break;
      }

      this.setData({
        displayFood: foodName,
        displayEmoji: emoji
      });
    },

    /* ---------- 绘制涂层 ---------- */
    drawCoating: function () {
      var ctx = this._ctx;
      var w = CANVAS_W;
      var h = CANVAS_H;

      // 重置状态
      ctx.globalCompositeOperation = 'source-over';

      // 清空
      ctx.clearRect(0, 0, w, h);

      // 1. 基色填充
      ctx.fillStyle = COATING_COLOR;
      ctx.fillRect(0, 0, w, h);

      // 2. 细微渐变叠加（上深下浅，模拟金属光泽）
      var grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.08)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 3. 纹理：伪随机微小噪点
      this._drawTexture(ctx, w, h);

      // 4. 提示文字
      ctx.fillStyle = 'rgba(120, 120, 120, 0.65)';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👆 手指滑动刮开', w / 2, h / 2);

      // 提示框
      var boxW = 140;
      var boxH = 32;
      ctx.strokeStyle = 'rgba(150, 150, 150, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.roundRect(w / 2 - boxW / 2, h / 2 - boxH / 2, boxW, boxH, 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // 更新状态
      this.setData({
        coatingShow: true,
        coatingOpacity: 1
      });
      this._erased = false;
    },

    /* 生成确定性伪随机纹理（每次绘制结果一致） */
    _drawTexture: function (ctx, w, h) {
      var seed = w * 1000 + h;
      var dotCount = Math.floor(w * h / 35); // 每 35 px² 一个噪点

      for (var i = 0; i < dotCount; i++) {
        // 伪随机数生成器 (Lehmer / Park-Miller)
        seed = (seed * 16807) % 2147483647;
        var x = (seed % 10000) / 10000 * w;
        seed = (seed * 16807) % 2147483647;
        var y = (seed % 10000) / 10000 * h;
        seed = (seed * 16807) % 2147483647;
        var alpha = 0.02 + (seed % 10000) / 10000 * 0.06;
        seed = (seed * 16807) % 2147483647;
        var radius = 0.3 + (seed % 10000) / 10000 * 1.8;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(0, 0, 0, ' + alpha.toFixed(3) + ')';
        ctx.fill();
      }
    },

    /* =================================================================
       ===== 触摸交互 =====
       ================================================================= */

    onTouchStart: function (e) {
      if (this.properties.disabled || this._erased) return;
      if (!this._ctx) return;

      var touch = e.touches[0];
      if (!touch) return;

      var pos = this._getCanvasPos(touch);
      this._lastX = pos.x;
      this._lastY = pos.y;

      // 画一个擦除圆点
      this._drawBrush(pos.x, pos.y);
    },

    onTouchMove: function (e) {
      if (this.properties.disabled || this._erased) return;
      if (!this._ctx || this._lastX === undefined) return;

      var touch = e.touches[0];
      if (!touch) return;

      var pos = this._getCanvasPos(touch);

      // 绘制从上一个点到当前点的擦除线段
      this._drawLine(this._lastX, this._lastY, pos.x, pos.y);

      this._lastX = pos.x;
      this._lastY = pos.y;

      // 节流进度检查（每 200ms）
      var now = Date.now();
      if (now - this._lastCheck > 200) {
        this._lastCheck = now;
        this.checkProgress();
      }
    },

    onTouchEnd: function (e) {
      if (this.properties.disabled || this._erased) return;

      this._lastX = undefined;
      this._lastY = undefined;

      // 抬起时做最终检查
      this.checkProgress();
    },

    /* 触摸坐标 → Canvas 逻辑坐标 */
    _getCanvasPos: function (touch) {
      if (!this._rect) {
        // rect 尚未缓存时的退化处理
        return { x: touch.x || 0, y: touch.y || 0 };
      }

      var scaleX = CANVAS_W / this._rect.width;
      var scaleY = CANVAS_H / this._rect.height;

      return {
        x: (touch.x || 0) * scaleX,
        y: (touch.y || 0) * scaleY
      };
    },

    /* 缓存 canvas 元素的屏幕 rect（CSS 像素） */
    cacheRect: function () {
      var that = this;
      var query = this.createSelectorQuery();
      query.select('#scratch-canvas')
        .boundingClientRect()
        .exec(function (res) {
          if (res && res[0]) {
            that._rect = res[0];
          }
        });
    },

    /* 绘制擦除圆点（起点用） */
    _drawBrush: function (x, y) {
      var ctx = this._ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, BRUSH_RADIUS, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
    },

    /* 绘制擦除线段 */
    _drawLine: function (fromX, fromY, toX, toY) {
      var ctx = this._ctx;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = BRUSH_RADIUS * 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();
      ctx.restore();
    },

    /* ---------- 检查擦除进度 ---------- */
    checkProgress: function () {
      if (this._erased) return;
      if (!this._ctx) return;

      var w = CANVAS_W;
      var h = CANVAS_H;

      try {
        // getImageData 在 logical 坐标系下工作
        var imageData = this._ctx.getImageData(0, 0, w, h);
        var pixels = imageData.data;

        // 根据 DPR 动态调整采样步长，保证物理像素级别的采样密度
        var stride = Math.max(2, Math.round(PROGRESS_STRIDE * (this._dpr || 1)));

        var total = 0;
        var transparent = 0;

        // 只检查 alpha 通道（每 4 字节一组，RGBA，alpha 在 offset 3）
        for (var i = 3; i < pixels.length; i += 4 * stride) {
          total++;
          if (pixels[i] === 0) {
            transparent++;
          }
        }

        if (total === 0) return;

        var ratio = transparent / total;

        if (ratio >= REVEAL_THRESHOLD) {
          this.revealAll();
        }
      } catch (err) {
        console.error('[game-scratch] getImageData 失败', err);
      }
    },

    /* ---------- 自动揭开全部涂层 ---------- */
    revealAll: function () {
      var that = this;

      if (this._erased) return;
      this._erased = true;

      // 0.3s opacity 淡出（CSS transition 驱动）
      this.setData({ coatingOpacity: 0 });

      setTimeout(function () {
        that.setData({ coatingShow: false });

        // 触发完成事件
        that.triggerEvent('complete', { foodName: that.data.displayFood });
      }, FADE_DURATION);
    },

    /* ---------- 重置涂层（供父组件调用） ---------- */
    reset: function () {
      if (!this._ctx) return; // Canvas 尚未初始化，initCanvas 会自行 resolve

      // 重新随机菜品（如果 pool 已更新）
      this.resolveFood();
      // 重绘涂层
      this.drawCoating();
      this._lastX = undefined;
      this._lastY = undefined;
    },

    /* ---------- 强制揭开（供父组件调用） ---------- */
    reveal: function () {
      this.revealAll();
    }
  }
});
