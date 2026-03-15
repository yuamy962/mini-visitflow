// 扫码核验页面逻辑
// 状态映射
const STATUS_CONFIG = {
  'pending': {
    icon: '⏰',
    text: '待审核'
  },
  'checked-in': {
    icon: '✅',
    text: '已入内'
  },
  'checked-out': {
    icon: '👋',
    text: '已离开'
  },
  'rejected': {
    icon: '❌',
    text: '已拒绝'
  }
};

Page({
  data: {
    visitorId: '',
    visitor: null,
    loading: true,
    submitting: false,
    errorMessage: '',
    statusIcon: '',
    statusText: ''
  },

  onLoad(options) {
    // 获取访客ID
    if (options.visitorId) {
      this.setData({
        visitorId: options.visitorId
      });
      this.loadVisitorInfo();
    } else {
      this.setData({
        loading: false,
        errorMessage: '缺少访客ID参数'
      });
    }
  },

  // 加载访客信息
  async loadVisitorInfo() {
    this.setData({ loading: true });

    try {
      const db = wx.cloud.database();
      const result = await db.collection('visitors')
        .doc(this.data.visitorId)
        .get();

      if (result.data) {
        const visitor = result.data;
        
        // 格式化时间
        const submitTime = new Date(visitor.submitTime);
        const submitTimeStr = this.formatDateTime(submitTime);
        
        // 格式化入内时间（如果有）
        let checkInTimeStr = '';
        if (visitor.checkInTime) {
          checkInTimeStr = this.formatDateTime(new Date(visitor.checkInTime));
        }
        
        // 格式化离开时间（如果有）
        let checkOutTimeStr = '';
        if (visitor.checkOutTime) {
          checkOutTimeStr = this.formatDateTime(new Date(visitor.checkOutTime));
        }
        
        // 获取状态配置
        const status = visitor.status || 'pending';
        const statusConfig = STATUS_CONFIG[status];
        
        // 调试信息
        console.log('访客状态信息：', {
          status: visitor.status,
          computedStatus: status,
          statusConfig: statusConfig
        });
        
        this.setData({
          visitor: {
            ...visitor,
            status: status, // 确保status字段存在
            submitTimeStr,
            checkInTimeStr,
            checkOutTimeStr
          },
          loading: false,
          statusIcon: statusConfig.icon,
          statusText: statusConfig.text
        });
        
        // 再次确认数据
        console.log('setData后的visitor.status:', this.data.visitor.status);
      } else {
        this.setData({
          loading: false,
          errorMessage: '未找到该访客记录'
        });
      }
    } catch (error) {
      console.error('加载访客信息失败：', error);
      this.setData({
        loading: false,
        errorMessage: '加载失败，请重试'
      });
    }
  },

  // 确认入内
  async onCheckIn() {
    if (this.data.submitting) return;

    wx.showModal({
      title: '确认入内',
      content: `确认访客 ${this.data.visitor.name} 已到达并入内？`,
      success: async (res) => {
        if (res.confirm) {
          await this.updateVisitorStatus('checked-in');
        }
      }
    });
  },

  // 确认离开
  async onCheckOut() {
    if (this.data.submitting) return;

    wx.showModal({
      title: '确认离开',
      content: `确认访客 ${this.data.visitor.name} 已离开？`,
      success: async (res) => {
        if (res.confirm) {
          await this.updateVisitorStatus('checked-out');
        }
      }
    });
  },

  // 拒绝访问
  async onReject() {
    if (this.data.submitting) return;

    wx.showModal({
      title: '拒绝访问',
      content: `确认拒绝访客 ${this.data.visitor.name} 的访问申请？`,
      confirmText: '确认拒绝',
      confirmColor: '#d63031',
      success: async (res) => {
        if (res.confirm) {
          await this.updateVisitorStatus('rejected');
        }
      }
    });
  },

  // 更新访客状态
  async updateVisitorStatus(newStatus) {
    this.setData({ submitting: true });

    try {
      // 调用云函数更新状态
      const result = await wx.cloud.callFunction({
        name: 'updateVisitorStatus',
        data: {
          visitorId: this.data.visitorId,
          status: newStatus
        }
      });

      if (result.result.success) {
        wx.showToast({
          title: '操作成功',
          icon: 'success',
          duration: 2000
        });
        
        // 重新加载访客信息
        setTimeout(() => {
          this.loadVisitorInfo();
        }, 500);
      } else {
        wx.showToast({
          title: result.result.message || '操作失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('更新状态失败：', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 返回管理后台
  onBack() {
    wx.navigateBack({
      fail: () => {
        // 如果返回失败（可能是直接扫码进入），则跳转到管理后台
        wx.redirectTo({
          url: '/pages/admin/admin'
        });
      }
    });
  },

  // 格式化日期时间
  formatDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
});
