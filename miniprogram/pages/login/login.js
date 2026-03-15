// 登录页面逻辑
const auth = require('../../utils/auth');

Page({
  data: {
    loading: false
  },

  onLoad(options) {
    // 检查是否已登录
    if (auth.isLoggedIn()) {
      // 已登录，跳转到默认页面
      const userInfo = auth.getCurrentUser();
      const defaultPage = auth.getDefaultPage(userInfo.role);
      wx.redirectTo({
        url: defaultPage,
        fail: () => {
          wx.reLaunch({
            url: defaultPage
          });
        }
      });
    }
  },

  /**
   * 获取用户信息并登录
   */
  async onGetUserInfo(e) {
    if (!e.detail.userInfo) {
      wx.showToast({
        title: '需要授权才能登录',
        icon: 'none'
      });
      return;
    }

    const { nickName, avatarUrl } = e.detail.userInfo;

    this.setData({ loading: true });

    try {
      // 调用云函数获取用户信息
      const result = await wx.cloud.callFunction({
        name: 'getUserInfo',
        data: {
          nickName,
          avatarUrl
        }
      });

      if (result.result.success) {
        const userInfo = result.result.userInfo;
        const isNewUser = result.result.isNewUser;

        // 保存用户信息到本地
        auth.setCurrentUser(userInfo);

        // 显示欢迎提示
        const roleName = auth.getRoleName(userInfo.role);
        wx.showToast({
          title: isNewUser ? `欢迎，${roleName}` : '登录成功',
          icon: 'success',
          duration: 2000
        });

        // 延迟跳转到默认页面
        setTimeout(() => {
          const defaultPage = auth.getDefaultPage(userInfo.role);
          wx.reLaunch({
            url: defaultPage
          });
        }, 2000);

      } else {
        wx.showToast({
          title: result.result.message || '登录失败',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    } catch (error) {
      console.error('登录失败：', error);
      wx.showModal({
        title: '登录失败',
        content: '网络错误，请稍后重试',
        showCancel: false
      });
      this.setData({ loading: false });
    }
  }
});
