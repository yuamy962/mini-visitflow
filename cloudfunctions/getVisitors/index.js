// 云函数：查询访客记录
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  try {
    const { date, orgId } = event;
    
    // 如果提供了日期，查询指定日期的记录
    if (date) {
      // 将日期字符串转换为时间戳范围
      const startTime = new Date(date + ' 00:00:00').getTime();
      const endTime = new Date(date + ' 23:59:59').getTime();
      
      const result = await db.collection('visitors')
        .where({
          submitTime: _.gte(startTime).and(_.lte(endTime)),
          orgId: orgId || 'default'
        })
        .orderBy('submitTime', 'desc')
        .get();
      
      return {
        success: true,
        data: result.data,
        count: result.data.length
      };
    } else {
      // 如果没有提供日期，查询今天的记录
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const todayStr = `${year}-${month}-${day}`;
      
      const startTime = new Date(todayStr + ' 00:00:00').getTime();
      const endTime = new Date(todayStr + ' 23:59:59').getTime();
      
      const result = await db.collection('visitors')
        .where({
          submitTime: _.gte(startTime).and(_.lte(endTime)),
          orgId: orgId || 'default'
        })
        .orderBy('submitTime', 'desc')
        .get();
      
      return {
        success: true,
        data: result.data,
        count: result.data.length,
        date: todayStr
      };
    }
    
  } catch (error) {
    console.error('查询访客记录失败：', error);
    return {
      success: false,
      message: '查询失败，请稍后重试',
      error: error.message
    };
  }
};
