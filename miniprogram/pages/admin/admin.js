// 管理后台页面逻辑
const auth = require('../../utils/auth');

// 访客状态文字映射
const STATUS_TEXT_MAP = {
  'pending': '待入内',
  'checked-in': '已入内',
  'checked-out': '已离开'
};

Page({
  data: {
    visitorList: [],
    visitorCount: 0,
    selectedDate: '',
    loading: false,
    isSuperAdmin: false
  },

  onLoad() {
    // 检查是否为超级管理员
    this.checkSuperAdmin();
    // 设置今天的日期
    this.setTodayDate();
    // 加载今天的访客记录
    this.loadVisitors();
  },

  // 检查是否为超级管理员
  checkSuperAdmin() {
    const currentUser = auth.getCurrentUser();
    const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
    this.setData({
      isSuperAdmin: isSuperAdmin
    });
  },

  // 设置今天的日期
  setTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    
    this.setData({
      selectedDate: todayStr
    });
  },

  // 加载访客记录
  async loadVisitors(date) {
    this.setData({ loading: true });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'getVisitors',
        data: {
          date: date || this.data.selectedDate,
          orgId: 'default'
        }
      });
      
      if (result.result.success) {
        // 格式化时间显示和状态文字
        const formattedList = result.result.data.map(item => {
          const submitTime = new Date(item.submitTime);
          const timeStr = `${String(submitTime.getHours()).padStart(2, '0')}:${String(submitTime.getMinutes()).padStart(2, '0')}`;
          const status = item.status || 'pending';
          
          return {
            ...item,
            submitTimeStr: timeStr,
            status: status,
            statusText: STATUS_TEXT_MAP[status] || '待入内'
          };
        });
        
        this.setData({
          visitorList: formattedList,
          visitorCount: result.result.count
        });
      } else {
        wx.showToast({
          title: result.result.message || '加载失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('加载访客记录失败：', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 日期选择变化
  onDateChange(e) {
    this.setData({
      selectedDate: e.detail.value
    });
    this.loadVisitors(e.detail.value);
  },

  // 点击"今天"按钮
  onTodayTap() {
    this.setTodayDate();
    this.loadVisitors();
  },

  // 刷新
  onRefresh() {
    this.loadVisitors();
    wx.showToast({
      title: '已刷新',
      icon: 'success',
      duration: 1000
    });
  },

  // 扫码核验
  async onScanCode() {
    try {
      // 调用微信扫码API
      const scanResult = await wx.scanCode({
        onlyFromCamera: false,
        scanType: ['qrCode']
      });
      
      // 解析二维码内容
      let qrData;
      try {
        qrData = JSON.parse(scanResult.result);
      } catch (e) {
        wx.showModal({
          title: '二维码无效',
          content: '请扫描访客凭证二维码',
          showCancel: false,
          confirmText: '知道了'
        });
        return;
      }
      
      // 验证是否为访客凭证二维码
      if (qrData.type !== 'visitor_pass' || !qrData.id) {
        wx.showModal({
          title: '二维码无效',
          content: '这不是有效的访客凭证二维码',
          showCancel: false,
          confirmText: '知道了'
        });
        return;
      }
      
      // 跳转到扫码核验页面
      wx.navigateTo({
        url: `/pages/scan-verify/scan-verify?visitorId=${qrData.id}`
      });
      
    } catch (error) {
      // 用户取消扫码时不提示错误
      if (error.errMsg && error.errMsg.includes('cancel')) {
        return;
      }
      console.error('扫码失败：', error);
      wx.showToast({
        title: '扫码失败，请重试',
        icon: 'none'
      });
    }
  },

  // 用户管理
  onUserManage() {
    wx.navigateTo({
      url: '/pages/user-manage/user-manage'
    });
  },

  // 导出Excel（提示功能）
  onExport() {
    wx.showModal({
      title: '导出功能',
      content: '此功能需要后续开发云函数来生成Excel文件。目前可以通过云开发控制台手动导出数据。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadVisitors();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  }
});
