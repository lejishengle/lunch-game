/**
 * 本地存储工具模块
 * 封装三个 Storage Key 的读写操作，内置 try-catch 与安全默认值
 */

const KEYS = {
  CUSTOM_FOODS: 'custom_foods',
  HISTORY: 'history',
  FILTER_CONFIG: 'filter_config'
};

/* ===== custom_foods ===== */

/**
 * 获取自定义美食列表
 * @returns {Array<{id: string, name: string, category: string, createTime: string}>}
 */
function getCustomFoods() {
  try {
    return wx.getStorageSync(KEYS.CUSTOM_FOODS) || [];
  } catch (e) {
    console.error('[storage] getCustomFoods 读取失败', e);
    return [];
  }
}

/**
 * 写入自定义美食列表
 * @param {Array} arr
 */
function setCustomFoods(arr) {
  try {
    wx.setStorageSync(KEYS.CUSTOM_FOODS, arr || []);
  } catch (e) {
    console.error('[storage] setCustomFoods 写入失败', e);
  }
}

/* ===== history ===== */

/**
 * 获取历史记录列表
 * @returns {Array<{id: string, foodName: string, category: string, time: string}>}
 */
function getHistory() {
  try {
    return wx.getStorageSync(KEYS.HISTORY) || [];
  } catch (e) {
    console.error('[storage] getHistory 读取失败', e);
    return [];
  }
}

/**
 * 覆写历史记录列表
 * @param {Array} arr
 */
function setHistory(arr) {
  try {
    wx.setStorageSync(KEYS.HISTORY, arr || []);
  } catch (e) {
    console.error('[storage] setHistory 写入失败', e);
  }
}

/**
 * 追加一条历史记录到列表头部，超过 100 条自动截断
 * @param {Object} record - { id, foodName, category, time }
 */
function addHistory(record) {
  try {
    const list = getHistory();
    list.unshift(record);
    if (list.length > 100) {
      list.length = 100;
    }
    setHistory(list);
  } catch (e) {
    console.error('[storage] addHistory 写入失败', e);
  }
}

/**
 * 清空历史记录
 */
function clearHistory() {
  setHistory([]);
}

/* ===== filter_config ===== */

/**
 * 获取筛选配置
 * @returns {{ categories: string[], priceRange: {min: number, max: number}, maxDistance: number, sortBy: string, excludeRecent: number }}
 */
function getFilterConfig() {
  const DEFAULT = {
    categories: [],
    priceRange: { min: 0, max: 200 },
    maxDistance: 3000,
    sortBy: 'random',
    excludeRecent: 3
  };
  try {
    const saved = wx.getStorageSync(KEYS.FILTER_CONFIG);
    return saved || DEFAULT;
  } catch (e) {
    console.error('[storage] getFilterConfig 读取失败', e);
    return DEFAULT;
  }
}

/**
 * 写入筛选配置
 * @param {Object} config
 */
function setFilterConfig(config) {
  try {
    wx.setStorageSync(KEYS.FILTER_CONFIG, config);
  } catch (e) {
    console.error('[storage] setFilterConfig 写入失败', e);
  }
}

module.exports = {
  getCustomFoods,
  setCustomFoods,
  getHistory,
  setHistory,
  addHistory,
  clearHistory,
  getFilterConfig,
  setFilterConfig
};
