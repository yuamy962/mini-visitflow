/**
 * 权限验证工具
 * 统一管理用户登录状态和权限验证
 */

// 角色权限配置
const ROLE_PERMISSIONS = {
  'super_admin': {
    name: '超级管理员',
    pages: ['index', 'admin', 'settings', 'user-manage', 'scan-verify', 'operation-logs', 'visitor-pass', 'guard-work'],
    canManageUsers: true,
    canManageOrg: true,
    canViewLogs: true,
    canScanVerify: true
  },
  'admin': {
    name: '管理员',
    pages: ['index', 'admin', 'settings', 'scan-verify', 'visitor-pass'],
    canManageUsers: false,
    canManageOrg: true,
    canViewLogs: false,
    canScanVerify: true
  },
  'guard': {
    name: '门卫',
    pages: ['guard-work', 'scan-verify'],
    canManageUsers: false,
    canManageOrg: false,
    canViewLogs: false,
    canScanVerify: true
  },
  'visitor': {
    name: '普通用户',
    pages: ['index', 'visitor-pass'],
    canManageUsers: false,
    canManageOrg: false,
    canViewLogs: false,
    canScanVerify: false
  }
};

/**
 * 获取当前用户信息
 */
function getCurrentUser() {
  try {
    const userInfo = wx.getStorageSync('userInfo');
    return userInfo || null;
  } catch (error) {
    console.error('获取用户信息失败：', error);
    return null;
  }
}

/**
 * 保存用户信息
 */
function setCurrentUser(userInfo) {
  try {
    wx.setStorageSync('userInfo', userInfo);
    return true;
  } catch (error) {
    console.error('保存用户信息失败：', error);
    return false;
  }
}

/**
 * 清除用户信息（登出）
 */
function clearCurrentUser() {
  try {
    wx.removeStorageSync('userInfo');
    return true;
  } catch (error) {
    console.error('清除用户信息失败：', error);
    return false;
  }
}

/**
 * 检查用户是否已登录
 */
function isLoggedIn() {
  const userInfo = getCurrentUser();
  return userInfo && userInfo.openId && userInfo.role;
}

/**
 * 获取用户角色信息
 */
function getUserRole() {
  const userInfo = getCurrentUser();
  if (!userInfo || !userInfo.role) {
    return null;
  }
  return ROLE_PERMISSIONS[userInfo.role] || null;
}

/**
 * 检查用户是否有权限访问指定页面
 * @param {string} pageName - 页面名称（如：'admin'、'user-manage'）
 */
function canAccessPage(pageName) {
  const roleInfo = getUserRole();
  if (!roleInfo) {
    return false;
  }
  return roleInfo.pages.includes(pageName);
}

/**
 * 检查用户是否有指定权限
 * @param {string} permission - 权限名称（如：'canManageUsers'）
 */
function hasPermission(permission) {
  const roleInfo = getUserRole();
  if (!roleInfo) {
    return false;
  }
  return roleInfo[permission] === true;
}

/**
 * 页面权限验证（在页面onLoad中调用）
 * @param {string} pageName - 页面名称
 * @param {function} successCallback - 验证成功回调
 * @param {function} failCallback - 验证失败回调（可选）
 */
function checkPagePermission(pageName, successCallback, failCallback) {
  // 检查是否登录
  if (!isLoggedIn()) {
    wx.showModal({
      title: '未登录',
      content: '请先登录后再访问',
      showCancel: false,
      success: () => {
        wx.redirectTo({
          url: '/pages/login/login',
          fail: () => {
            wx.reLaunch({
              url: '/pages/login/login'
            });
          }
        });
      }
    });
    if (failCallback) failCallback('not_logged_in');
    return false;
  }

  // 检查页面权限
  if (!canAccessPage(pageName)) {
    const userInfo = getCurrentUser();
    wx.showModal({
      title: '权限不足',
      content: `您的角色（${ROLE_PERMISSIONS[userInfo.role].name}）无权访问此页面`,
      showCancel: false,
      success: () => {
        // 根据角色跳转到默认页面
        const defaultPage = getDefaultPage(userInfo.role);
        wx.redirectTo({
          url: defaultPage,
          fail: () => {
            wx.reLaunch({
              url: defaultPage
            });
          }
        });
      }
    });
    if (failCallback) failCallback('no_permission');
    return false;
  }

  // 验证通过
  if (successCallback) successCallback();
  return true;
}

/**
 * 获取角色的默认首页
 */
function getDefaultPage(role) {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return '/pages/admin/admin';
    case 'guard':
      return '/pages/guard-work/guard-work';
    case 'visitor':
    default:
      return '/pages/index/index';
  }
}

/**
 * 获取角色的中文名称
 */
function getRoleName(role) {
  return ROLE_PERMISSIONS[role] ? ROLE_PERMISSIONS[role].name : '未知角色';
}

/**
 * 获取所有角色列表
 */
function getAllRoles() {
  return Object.keys(ROLE_PERMISSIONS).map(key => ({
    value: key,
    name: ROLE_PERMISSIONS[key].name
  }));
}

/**
 * 记录操作日志（调用云函数）
 */
async function logOperation(action, actionText, targetType, targetId, details) {
  try {
    const userInfo = getCurrentUser();
    if (!userInfo) {
      console.warn('未登录，无法记录操作日志');
      return false;
    }

    await wx.cloud.callFunction({
      name: 'logOperation',
      data: {
        userId: userInfo._id,
        userName: userInfo.nickName,
        userRole: userInfo.role,
        action,
        actionText,
        targetType,
        targetId,
        details: JSON.stringify(details || {})
      }
    });
    return true;
  } catch (error) {
    console.error('记录操作日志失败：', error);
    return false;
  }
}

module.exports = {
  // 用户信息管理
  getCurrentUser,
  setCurrentUser,
  clearCurrentUser,
  isLoggedIn,
  
  // 权限验证
  getUserRole,
  canAccessPage,
  hasPermission,
  checkPagePermission,
  
  // 工具方法
  getDefaultPage,
  getRoleName,
  getAllRoles,
  
  // 操作日志
  logOperation,
  
  // 常量
  ROLE_PERMISSIONS
};
