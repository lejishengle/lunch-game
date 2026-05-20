/**
 * 菜品池构建模块
 * 合并内置美食数据与用户自定义美食数据
 */

var constants = require('./constants');
var storage = require('./storage');

/**
 * 根据用户勾选的分类构造可选菜品池
 * 内置美食 + 自定义美食 均按分类筛选，最终合并去重
 *
 * @param {Array<string>} selectedCategories - 用户勾选的分类名称数组
 * @returns {Array<string>} 去重后的菜品名数组
 *
 * @example
 *   buildFoodPool(['米饭/套餐', '面食/粉类'])
 *   // 返回该两个分类下所有菜品名的并集
 */
function buildFoodPool(selectedCategories) {
  if (!Array.isArray(selectedCategories) || selectedCategories.length === 0) {
    return [];
  }

  var categorySet = {};
  for (var i = 0; i < selectedCategories.length; i++) {
    categorySet[selectedCategories[i]] = true;
  }

  var nameSet = {};

  // 1. 内置美食
  var BUILTIN_FOODS = constants.BUILTIN_FOODS;
  for (var cat in BUILTIN_FOODS) {
    if (BUILTIN_FOODS.hasOwnProperty(cat) && categorySet[cat]) {
      var dishes = BUILTIN_FOODS[cat];
      for (var d = 0; d < dishes.length; d++) {
        nameSet[dishes[d]] = true;
      }
    }
  }

  // 2. 自定义美食（从 storage 读取）
  var customList = storage.getCustomFoods();
  for (var c = 0; c < customList.length; c++) {
    var food = customList[c];
    if (food && food.name && categorySet[food.category]) {
      nameSet[food.name] = true;
    }
  }

  return Object.keys(nameSet);
}

module.exports = {
  buildFoodPool
};
