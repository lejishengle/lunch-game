Page({
  data: {
    foodList: [],
    categories: ['中餐', '西餐', '日料', '韩餐', '快餐', '小吃', '甜品'],
    showAddPanel: false,
    newFoodName: '',
    newFoodCategory: '',
    categoryIndex: 0
  },

  onLoad() {
    this.loadFoodList();
  },

  onShow() {
    this.loadFoodList();
  },

  loadFoodList() {
    try {
      const foodList = wx.getStorageSync('food_list') || [];
      this.setData({ foodList });
    } catch (e) {
      console.error('读取美食列表失败', e);
    }
  },

  saveFoodList(list) {
    wx.setStorageSync('food_list', list);
    this.setData({ foodList: list });
  },

  onToggleAdd() {
    this.setData({
      showAddPanel: !this.data.showAddPanel,
      newFoodName: '',
      newFoodCategory: '',
      categoryIndex: 0
    });
  },

  onInputName(e) {
    this.setData({ newFoodName: e.detail.value.trim() });
  },

  onPickerChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      categoryIndex: index,
      newFoodCategory: this.data.categories[index]
    });
  },

  onConfirmAdd() {
    const { newFoodName, newFoodCategory, categories, categoryIndex } = this.data;
    const category = newFoodCategory || categories[categoryIndex];

    if (!newFoodName) {
      wx.showToast({ title: '请输入美食名称', icon: 'none' });
      return;
    }
    if (!category) {
      wx.showToast({ title: '请选择分类', icon: 'none' });
      return;
    }

    const foodList = this.data.foodList;
    const isDuplicate = foodList.some(
      item => item.name === newFoodName && item.category === category
    );
    if (isDuplicate) {
      wx.showToast({ title: '该美食已存在', icon: 'none' });
      return;
    }

    foodList.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: newFoodName,
      category: category,
      createTime: new Date().toISOString()
    });

    this.saveFoodList(foodList);
    this.setData({
      showAddPanel: false,
      newFoodName: '',
      newFoodCategory: '',
      categoryIndex: 0
    });
    wx.showToast({ title: '添加成功', icon: 'success' });
  },

  onDeleteFood(e) {
    const { id, name } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${name}」吗？`,
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          const foodList = this.data.foodList.filter(item => item.id !== id);
          this.saveFoodList(foodList);
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  },

  onClearAll() {
    if (this.data.foodList.length === 0) return;
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有美食吗？此操作不可恢复。',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          this.saveFoodList([]);
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  },

  // 按分类分组
  getGroupedList() {
    const { foodList } = this.data;
    const grouped = {};
    foodList.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });
    return grouped;
  }
});
