// 云函数：更新访客状态
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { visitorId, status } = event;

  // 参数验证
  if (!visitorId) {
    return {
      success: false,
      message: '缺少访客ID'
    };
  }

  if (!status) {
    return {
      success: false,
      message: '缺少状态参数'
    };
  }

  // 验证状态值
  const validStatuses = ['pending', 'checked-in', 'checked-out'];
  if (!validStatuses.includes(status)) {
    return {
      success: false,
      message: '无效的状态值'
    };
  }

  try {
    // 准备更新数据
    const updateData = {
      status: status
    };

    // 根据状态添加时间戳
    const now = new Date();
    if (status === 'checked-in') {
      updateData.checkInTime = now;
    } else if (status === 'checked-out') {
      updateData.checkOutTime = now;
    }

    // 更新数据库
    const result = await db.collection('visitors')
      .doc(visitorId)
      .update({
        data: updateData
      });

    if (result.stats.updated === 1) {
      return {
        success: true,
        message: '状态更新成功',
        data: {
          visitorId,
          status,
          updateTime: now
        }
      };
    } else {
      return {
        success: false,
        message: '未找到该访客记录或更新失败'
      };
    }
  } catch (error) {
    console.error('更新访客状态失败：', error);
    return {
      success: false,
      message: '更新失败：' + error.message,
      error: error
    };
  }
};
