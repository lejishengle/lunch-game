/**
 * 随机抽取工具模块
 */

/**
 * 从候选池中无放回地随机抽取 n 个元素
 * 使用 Fisher-Yates 洗牌算法保证公平性
 *
 * @param {Array<string>} pool - 候选菜品名数组
 * @param {number} n - 需要抽取的数量（> 0）
 * @returns {Array<string>|null} 抽取结果数组；若 n > pool.length 返回 null
 *
 * @example
 *   drawWithoutRepeat(['A', 'B', 'C', 'D'], 2)
 *   // 可能返回 ['C', 'A']
 */
function drawWithoutRepeat(pool, n) {
  if (!Array.isArray(pool) || typeof n !== 'number') {
    return null;
  }
  if (n <= 0) {
    return [];
  }
  if (n > pool.length) {
    return null;
  }

  // 复制一份避免修改原数组
  const shuffled = pool.slice();

  // Fisher-Yates 洗牌（只洗前 n 个即可）
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (shuffled.length - i));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  return shuffled.slice(0, n);
}

module.exports = {
  drawWithoutRepeat
};
