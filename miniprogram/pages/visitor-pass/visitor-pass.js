// 引入二维码生成库
import QRCode from '../../utils/qrcode.js';

// 访客电子凭证页面
Page({
  /**
   * 页面的初始数据
   */
  data: {
    visitorInfo: {},
    qrcodeSize: 200 // 二维码尺寸（rpx转px后的实际尺寸）
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 从页面参数获取访客信息
    if (options.visitorData) {
      try {
        const visitorInfo = JSON.parse(decodeURIComponent(options.visitorData));
        
        // 格式化提交时间
        if (visitorInfo.submitTime) {
          visitorInfo.submitTimeStr = this.formatTime(visitorInfo.submitTime);
        }
        
        // 确保被访人信息被正确传递
        if (!visitorInfo.contactName) {
          visitorInfo.contactName = '未填写';
        }
        if (!visitorInfo.contactPhone) {
          visitorInfo.contactPhone = '未填写';
        }
        
        this.setData({
          visitorInfo
        });
        
        // 生成二维码
        this.generateQRCode(visitorInfo._id);
        
      } catch (error) {
        console.error('解析访客信息失败：', error);
        wx.showToast({
          title: '数据加载失败',
          icon: 'none'
        });
      }
    } else {
      wx.showToast({
        title: '访客信息不存在',
        icon: 'none'
      });
      
      // 延迟返回首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 2000);
    }
  },

  /**
   * 生成二维码
   */
  generateQRCode(visitorId) {
    // 二维码内容：包含访客ID的JSON字符串
    const qrData = JSON.stringify({
      type: 'visitor_pass',
      id: visitorId,
      timestamp: Date.now()
    });
    
    // 创建二维码实例
    const qrcode = new QRCode('qrcode', {
      text: qrData,
      width: 200,
      height: 200,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  },

  /**
   * 格式化时间戳
   */
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hour}:${minute}`;
  },

  /**
   * 保存凭证图片
   */
  onSaveImage() {
    wx.showLoading({
      title: '正在保存...'
    });
    
    // 使用canvas截图并保存
    wx.canvasToTempFilePath({
      canvasId: 'qrcode',
      success: (res) => {
        // 保存图片到相册
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.hideLoading();
            wx.showToast({
              title: '二维码已保存',
              icon: 'success'
            });
          },
          fail: (err) => {
            wx.hideLoading();
            
            // 检查是否是权限问题
            if (err.errMsg.includes('auth')) {
              wx.showModal({
                title: '需要授权',
                content: '需要您的授权才能保存图片到相册',
                confirmText: '去授权',
                success: (modalRes) => {
                  if (modalRes.confirm) {
                    // 打开设置页面
                    wx.openSetting();
                  }
                }
              });
            } else {
              wx.showToast({
                title: '保存失败',
                icon: 'none'
              });
            }
          }
        });
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('截图失败：', err);
        
        // 提示用户截屏保存
        wx.showModal({
          title: '保存提示',
          content: '暂时无法保存二维码，您可以截屏保存此页面',
          showCancel: false
        });
      }
    });
  },

  /**
   * 返回首页
   */
  onBackHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  /**
   * 页面分享
   */
  onShareAppMessage() {
    return {
      title: '访客登记凭证',
      path: '/pages/index/index'
    };
  }
});
