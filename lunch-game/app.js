App({
  onLaunch() {
    this.initFilterConfig();
  },

  initFilterConfig() {
    const DEFAULT_FILTER = {
      categories: ['中餐', '西餐', '日料', '韩餐', '快餐', '小吃', '甜品'],
      priceRange: { min: 0, max: 200 },
      maxDistance: 3000,
      sortBy: 'random',
      excludeRecent: 3
    };

    try {
      const saved = wx.getStorageSync('filter_config');
      if (!saved) {
        wx.setStorageSync('filter_config', DEFAULT_FILTER);
        console.log('初始化默认筛选配置');
      }
    } catch (e) {
      console.error('读取筛选配置失败，使用默认值', e);
      wx.setStorageSync('filter_config', DEFAULT_FILTER);
    }
  },

  globalData: {
    userInfo: null,
    version: '1.0.0'
  }
});
