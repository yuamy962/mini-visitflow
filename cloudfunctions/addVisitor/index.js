// 云函数：添加访客记录
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  try {
    // 获取访客数据
    const { name, phone, department, contactName, contactPhone, reason, arrivalTime, leaveTime, submitTime, orgId } = event;
    
    // 数据验证
    if (!name || !phone || !department || !contactName || !contactPhone || !reason || !arrivalTime || !leaveTime) {
      return {
        success: false,
        message: '缺少必填字段'
      };
    }
    
    // 手机号格式验证
    const phoneReg = /^1[3-9]\d{9}$/;
    if (!phoneReg.test(phone)) {
      return {
        success: false,
        message: '手机号格式不正确'
      };
    }
    
    // 被访人电话格式验证
    if (!phoneReg.test(contactPhone)) {
      return {
        success: false,
        message: '被访人电话格式不正确'
      };
    }
    
    // 插入数据到visitors集合
    const result = await db.collection('visitors').add({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        department: department,
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        reason: reason.trim(),
        arrivalTime: arrivalTime,
        leaveTime: leaveTime,
        submitTime: submitTime || Date.now(),
        status: 'pending', // 默认状态为待入内
        orgId: orgId || 'default',
        createTime: db.serverDate() // 服务器时间
      }
    });
    
    return {
      success: true,
      message: '登记成功',
      id: result._id
    };
    
  } catch (error) {
    console.error('添加访客记录失败：', error);
    return {
      success: false,
      message: '系统错误，请稍后重试',
      error: error.message
    };
  }
};
