/**
 * 大转盘组件 — Canvas 2D 实现
 *
 * Properties:
 *   pool    {Array<string>}  候选菜品名数组
 *   spinning {Boolean}       外部控制旋转状态
 *
 * Methods (父组件通过 selectComponent 调用):
 *   rotate(targetIndex)      旋转至目标扇区
 *
 * Events:
 *   bind:complete  e.detail = { foodName }
 */

/* 扇形填充色板（暖色系） */
var PALETTE = [
  '#FF6B35', '#FF8C42', '#FFA726', '#FFB74D',
  '#FF7043', '#F57C00', '#EF6C00', '#E65100',
  '#FFAB91', '#FFCC80', '#FFE0B2', '#FF9800'
];

/* 文字颜色（深色，保证在暖色底上可读） */
var TEXT_COLOR = '#FFFFFF';

/* 配色常量 */
var CANVAS_SIZE = 300;
var MAX_SECTORS = 12;
var MIN_SECTORS = 2;

Component({
  properties: {
    pool: {
      type: Array,
      value: [],
      observer: 'onPoolChange'
    },
    spinning: {
      type: Boolean,
      value: false
    }
  },

  data: {},

  /* ===== 生命周期 ===== */
  lifetimes: {
    attached: function () {
      this._ctx = null;
      this._canvas = null;
      this._rafId = null;
      this._currentRotation = 0;
      this._displayFoods = [];
      this._dpr = 1;
      // 延迟初始化，等待 DOM 就绪
      var that = this;
      setTimeout(function () {
        that.initCanvas();
      }, 100);
    },

    detached: function () {
      this.stopAnimation();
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
      query.select('#wheel-canvas')
        .fields({ node: true, size: true })
        .exec(function (res) {
          if (!res || !res[0] || !res[0].node) {
            console.error('[game-wheel] Canvas 节点获取失败');
            return;
          }

          var canvas = res[0].node;
          var dpr = wx.getSystemInfoSync().pixelRatio || 2;

          that._canvas = canvas;
          that._ctx = canvas.getContext('2d');
          that._dpr = dpr;

          canvas.width = CANVAS_SIZE * dpr;
          canvas.height = CANVAS_SIZE * dpr;
          that._ctx.scale(dpr, dpr);

          that.buildDisplayFoods();
          that.drawWheel();
        });
    },

    /* ---------- 菜品池变化时重绘 ---------- */
    onPoolChange: function () {
      if (!this._ctx) return;
      this.stopAnimation();
      this._currentRotation = 0;
      this.buildDisplayFoods();
      this.drawWheel();
    },

    /* 从 pool 中取前 MAX_SECTORS 个作为扇区 */
    buildDisplayFoods: function () {
      var pool = this.properties.pool || [];
      var n = Math.min(pool.length, MAX_SECTORS);
      if (n < MIN_SECTORS) {
        this._displayFoods = [];
        return;
      }
      this._displayFoods = pool.slice(0, n);
    },

    /* ---------- 绘制转盘 ---------- */
    drawWheel: function () {
      var ctx = this._ctx;
      var foods = this._displayFoods;
      var rotation = this._currentRotation;
      var cx = CANVAS_SIZE / 2;
      var cy = CANVAS_SIZE / 2;
      var radius = 140;

      // 清空
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      if (foods.length < MIN_SECTORS) {
        this.drawEmpty(ctx, cx, cy, radius);
        return;
      }

      var count = foods.length;
      var angleStep = (2 * Math.PI) / count;

      // 绘制阴影
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx + 2, cy + 2, radius + 4, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fill();
      ctx.restore();

      // 绘制扇形
      for (var i = 0; i < count; i++) {
        var startAngle = -Math.PI / 2 + i * angleStep - angleStep / 2 + rotation;
        var endAngle = startAngle + angleStep;

        // 扇形路径
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.closePath();

        // 填充
        ctx.fillStyle = PALETTE[i % PALETTE.length];
        ctx.fill();

        // 扇形边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 文字
        this.drawSectorText(ctx, cx, cy, radius, startAngle, endAngle, foods[i]);
      }

      // 绘制中心装饰 + 指针
      this.drawCenter(ctx, cx, cy);
      this.drawPointer(ctx, cx, cy);
    },

    /* ---------- 空状态绘制 ---------- */
    drawEmpty: function (ctx, cx, cy, radius) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#F5F5F5';
      ctx.fill();

      ctx.fillStyle = '#BDBDBD';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('菜品不足', cx, cy);
    },

    /* ---------- 扇形文字 ---------- */
    drawSectorText: function (ctx, cx, cy, radius, startAngle, endAngle, text) {
      var midAngle = (startAngle + endAngle) / 2;
      var textRadius = radius * 0.62;

      // 截断长名
      var maxLen = 6;
      var displayText = text;
      if (text.length > maxLen) {
        displayText = text.substring(0, maxLen) + '…';
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);

      // 文字阴影
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayText, textRadius + 1, 1);

      // 文字主体
      ctx.fillStyle = TEXT_COLOR;
      ctx.fillText(displayText, textRadius, 0);

      ctx.restore();
    },

    /* ---------- 中心圆 ---------- */
    drawCenter: function (ctx, cx, cy) {
      // 外环（渐变）
      var grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 38);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.6, '#FFE0B2');
      grad.addColorStop(1, '#FFB74D');

      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, 2 * Math.PI);
      ctx.fillStyle = grad;
      ctx.fill();

      // 阴影
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(255, 107, 53, 0.4)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 内圆
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    },

    /* ---------- 指针（固定指向正上方） ---------- */
    drawPointer: function (ctx, cx, cy) {
      var pointerLen = 34;
      var pointerBase = 12;

      ctx.save();

      // 指针阴影
      ctx.beginPath();
      ctx.moveTo(cx - 1, cy - 29);
      ctx.lineTo(cx - pointerBase, cy - 6);
      ctx.lineTo(cx + pointerBase, cy - 6);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fill();

      // 指针主体
      ctx.beginPath();
      ctx.moveTo(cx, cy - 32);
      ctx.lineTo(cx - pointerBase, cy - 8);
      ctx.lineTo(cx + pointerBase, cy - 8);
      ctx.closePath();

      var pointerGrad = ctx.createLinearGradient(cx, cy - 32, cx, cy - 8);
      pointerGrad.addColorStop(0, '#FF6B35');
      pointerGrad.addColorStop(1, '#E65100');
      ctx.fillStyle = pointerGrad;
      ctx.fill();

      ctx.restore();
    },

    /* =================================================================
       ===== 旋转动画 =====
       ================================================================= */
    rotate: function (targetIndex) {
      var that = this;
      if (this._isAnimating) return;

      var count = this._displayFoods.length;
      if (count < MIN_SECTORS || targetIndex < 0 || targetIndex >= count) {
        console.warn('[game-wheel] 无效的 targetIndex:', targetIndex);
        return;
      }

      this._isAnimating = true;
      this.triggerEvent('statuschange', { animating: true });

      var angleStep = (2 * Math.PI) / count;

      // 目标：扇区 targetIndex 的中心 → 顶部（-PI/2）
      // 扇区 i 中心在 canvas 坐标中的角度（旋转后）：
      //   screenAngle = -PI/2 + angleStep * i + rotation
      // 令 screenAngle = -PI/2  →  rotation = -angleStep * i
      // 转换为正角：targetRotation = 2*PI - angleStep * targetIndex
      var targetRotation = 2 * Math.PI - angleStep * targetIndex;

      // 追加 4~6 圈
      var extraRounds = 4 + Math.floor(Math.random() * 3);
      var totalTarget = extraRounds * 2 * Math.PI + targetRotation;

      // 确保至少转过起始角度
      var startRotation = this._currentRotation;
      while (totalTarget < startRotation + 2 * Math.PI) {
        totalTarget += 2 * Math.PI;
      }

      var duration = 2200 + Math.random() * 800; // 2.2 ~ 3.0 秒
      var startTime = Date.now();

      var animate = function () {
        var elapsed = Date.now() - startTime;
        var t = Math.min(elapsed / duration, 1);

        // 缓出曲线：前半段快，后半段慢（模拟物理阻尼）
        var eased = that.easeOutQuart(t);

        that._currentRotation = startRotation + (totalTarget - startRotation) * eased;
        that.drawWheel();

        if (t < 1) {
          that._rafId = that._canvas.requestAnimationFrame(animate);
        } else {
          // 确保精确停在目标角度
          that._currentRotation = totalTarget;
          that.drawWheel();
          that._isAnimating = false;
          that._rafId = null;

          // 触发完成事件
          var foodName = that._displayFoods[targetIndex];
          that.triggerEvent('complete', { foodName: foodName });
          that.triggerEvent('statuschange', { animating: false });
        }
      };

      this._rafId = this._canvas.requestAnimationFrame(animate);
    },

    /* 缓出函数：四次方，模拟强阻尼减速 */
    easeOutQuart: function (t) {
      return 1 - Math.pow(1 - t, 4);
    },

    /* ---------- 停止动画 ---------- */
    stopAnimation: function () {
      if (this._rafId && this._canvas) {
        this._canvas.cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      this._isAnimating = false;
    }
  }
});
