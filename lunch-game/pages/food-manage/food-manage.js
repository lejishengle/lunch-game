/**
 * 美食管理页面
 *
 * 功能：
 *   ① 内置美食库折叠面板（9 分类 + 菜品浏览）
 *   ② 自定义菜品列表（左滑删除、点击编辑）
 *   ③ 新增/编辑弹窗（表单校验 + 分类选择）
 *   ④ 数据通过 utils/storage.js 读写
 */

var storage = require('../../utils/storage');
var constants = require('../../utils/constants');

/* 分类 → emoji 映射（用于内置库展示） */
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

/* XSS 非法字符正则 */
var ILLEGAL_RE = /<script|<img|onerror|onload|onclick|onfocus|onblur|javascript:|<iframe|<link|<style|<svg|<object|<embed|onmouseover|onmouseout|onkeydown|onkeyup/i;

Page({
  data: {
    /* 内置美食库 */
    builtinFoods: constants.BUILTIN_FOODS,
    builtinExpanded: false,
    catEmoji: CAT_EMOJI,

    /* 真实分类列表（9 个） */
    categories: constants.CATEGORIES,

    /* picker 用：首项为占位提示 */
    pickerRange: [],

    /* 自定义列表 */
    foodList: [],

    /* 左滑状态 */
    swipedId: null,
    _touchStartX: 0,
    _touchStartY: 0,

    /* 弹窗 */
    showModal: false,
    editingId: null,       // null=新增, 非null=编辑
    formName: '',
    formCategory: '',      // 选中的分类文本
    categoryIndex: 0,      // picker 索引（0=占位）
    submitting: false      // 防重复提交
  },

  onLoad: function () {
    // 构建 picker 数据源：占位 + 9 分类
    var pickerRange = ['请选择分类'].concat(constants.CATEGORIES);
    this.setData({ pickerRange: pickerRange });
    this.loadFoodList();
  },

  onShow: function () {
    this.loadFoodList();
  },

  /* ===== 方法 ===== */

    /* =================================================================
       ===== 数据加载 =====
       ================================================================= */
    loadFoodList: function () {
      var list = storage.getCustomFoods();
      this.setData({ foodList: list });
    },

    /* =================================================================
       ===== 内置美食库折叠 =====
       ================================================================= */
    onToggleBuiltin: function () {
      this.setData({ builtinExpanded: !this.data.builtinExpanded });
    },

    /* =================================================================
       ===== 左滑删除手势 =====
       ================================================================= */
    onSwipeStart: function (e) {
      this.data._touchStartX = e.touches[0].clientX;
      this.data._touchStartY = e.touches[0].clientY;
    },

    onSwipeEnd: function (e) {
      var id = e.currentTarget.dataset.id;
      var endX = e.changedTouches[0].clientX;
      var endY = e.changedTouches[0].clientY;
      var dx = endX - this.data._touchStartX;
      var dy = endY - this.data._touchStartY;

      // 仅水平滑动有效：水平位移 > 垂直位移 且 左滑 > 60px
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
        if (dx < 0) {
          // 左滑 → 展开
          this.setData({ swipedId: id });
        } else {
          // 右滑 → 收起
          this.setData({ swipedId: null });
        }
      }
    },

    /* 点击列表项空白区收起所有左滑 */
    onTapListItem: function () {
      if (this.data.swipedId) {
        this.setData({ swipedId: null });
      }
    },

    /* =================================================================
       ===== 弹窗控制 =====
       ================================================================= */

    /* 打开新增弹窗 */
    onShowAddModal: function () {
      this.setData({
        showModal: true,
        editingId: null,
        formName: '',
        formCategory: '',
        categoryIndex: 0,
        submitting: false
      });
    },

    /* 打开编辑弹窗（回填数据） */
    onShowEditModal: function (e) {
      var id = e.currentTarget.dataset.id;
      var food = null;
      var list = this.data.foodList;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          food = list[i];
          break;
        }
      }
      if (!food) return;

      // 回填分类索引
      var catIdx = 0;
      for (var j = 0; j < constants.CATEGORIES.length; j++) {
        if (constants.CATEGORIES[j] === food.category) {
          catIdx = j + 1; // +1 因为 pickerRange 首项是占位
          break;
        }
      }

      this.setData({
        showModal: true,
        editingId: id,
        formName: food.name,
        formCategory: food.category,
        categoryIndex: catIdx,
        submitting: false,
        swipedId: null // 收起左滑
      });
    },

    /* 关闭弹窗 */
    onHideModal: function () {
      this.setData({
        showModal: false,
        editingId: null,
        formName: '',
        formCategory: '',
        categoryIndex: 0,
        submitting: false
      });
    },

    /* 阻止弹窗背景滚动穿透 */
    preventTouchMove: function () {
      return false;
    },

    /* =================================================================
       ===== 表单输入 =====
       ================================================================= */
    onInputName: function (e) {
      // 使用 trim 实时去除首尾空格（仅前端展示，存储时再次 trim）
      this.setData({ formName: e.detail.value });
    },

    onPickerChange: function (e) {
      var idx = parseInt(e.detail.value);
      var cat = idx > 0 ? constants.CATEGORIES[idx - 1] : '';
      this.setData({
        categoryIndex: idx,
        formCategory: cat
      });
    },

    /* =================================================================
       ===== 确认提交（新增 / 编辑）=====
       ================================================================= */
    onConfirm: function () {
      if (this.data.submitting) return;

      /* ---- 1. trim & 空校验 ---- */
      var name = this.data.formName.trim();
      if (name.length === 0) {
        wx.showToast({ title: '菜名不能为空', icon: 'none' });
        return;
      }

      /* ---- 2. 长度校验 ---- */
      if (name.length > 20) {
        wx.showToast({ title: '菜名不能超过20个字', icon: 'none' });
        return;
      }

      /* ---- 3. XSS / 非法字符校验 ---- */
      if (ILLEGAL_RE.test(name)) {
        wx.showToast({ title: '菜名包含非法字符', icon: 'none' });
        return;
      }

      /* ---- 4. 分类校验 ---- */
      var category = this.data.formCategory;
      if (!category) {
        wx.showToast({ title: '请选择分类', icon: 'none' });
        return;
      }

      /* ---- 5. 保存 ---- */
      this.setData({ submitting: true });

      var list = this.data.foodList.slice();
      var editingId = this.data.editingId;

      if (editingId) {
        // 编辑模式：更新已有项
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === editingId) {
            list[i].name = name;
            list[i].category = category;
            break;
          }
        }
      } else {
        // 新增模式：插入头部
        list.unshift({
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: name,
          category: category,
          createTime: new Date().toISOString()
        });
      }

      storage.setCustomFoods(list);
      this.loadFoodList();
      this.onHideModal();

      wx.showToast({
        title: editingId ? '修改成功' : '添加成功',
        icon: 'success'
      });
    },

    /* =================================================================
       ===== 删除 =====
       ================================================================= */
    onDeleteFood: function (e) {
      var that = this;
      var id = e.currentTarget.dataset.id;
      var name = e.currentTarget.dataset.name;

      // 收起左滑
      that.setData({ swipedId: null });

      wx.showModal({
        title: '确认删除',
        content: '确定要删除「' + name + '」吗？',
        confirmText: '删除',
        confirmColor: '#F44336',
        success: function (res) {
          if (res.confirm) {
            var list = that.data.foodList.filter(function (item) {
              return item.id !== id;
            });
            storage.setCustomFoods(list);
            that.loadFoodList();
            wx.showToast({ title: '已删除', icon: 'success' });
          }
        }
      });
    }
});
