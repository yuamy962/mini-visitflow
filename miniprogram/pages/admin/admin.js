// 管理后台页面逻辑
Page({
  data: {
    visitorList: [],
    visitorCount: 0,
    selectedDate: '',
    loading: false
  },

  onLoad() {
    // 设置今天的日期
    this.setTodayDate();
    // 加载今天的访客记录
    this.loadVisitors();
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
        // 格式化时间显示
        const formattedList = result.result.data.map(item => {
          const submitTime = new Date(item.submitTime);
          const timeStr = `${String(submitTime.getHours()).padStart(2, '0')}:${String(submitTime.getMinutes()).padStart(2, '0')}`;
          
          return {
            ...item,
            submitTimeStr: timeStr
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
