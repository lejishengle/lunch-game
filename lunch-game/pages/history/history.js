Page({
  data: {
    historyList: [],
    stats: {
      total: 0,
      today: 0,
      week: 0,
      topCategory: '-'
    }
  },

  onShow() {
    this.loadHistory();
  },

  loadHistory() {
    try {
      let historyList = wx.getStorageSync('history') || [];
      historyList.sort((a, b) => new Date(b.time) - new Date(a.time));
      this.setData({ historyList });
      this.calcStats(historyList);
    } catch (e) {
      console.error('读取历史记录失败', e);
    }
  },

  calcStats(list) {
    const now = new Date();
    const todayStr = now.toDateString();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    let today = 0;
    let week = 0;
    const categoryCount = {};

    list.forEach(item => {
      const itemDate = new Date(item.time);
      if (itemDate.toDateString() === todayStr) {
        today++;
      }
      if (itemDate >= weekAgo) {
        week++;
      }
      const cat = item.category || '其他';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });

    let topCategory = '-';
    let maxCount = 0;
    Object.entries(categoryCount).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topCategory = cat;
      }
    });

    this.setData({
      stats: {
        total: list.length,
        today,
        week,
        topCategory
      }
    });
  },

  onClearHistory() {
    if (this.data.historyList.length === 0) return;
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有历史记录吗？此操作不可恢复。',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('history', []);
          this.setData({ historyList: [] });
          this.calcStats([]);
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  },

  formatTime(isoStr) {
    const d = new Date(isoStr);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;

    const month = d.getMonth() + 1;
    const day = d.getDate();
    return `${month}月${day}日`;
  }
});
