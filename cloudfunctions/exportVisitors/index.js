// 导出访客数据云函数
const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { date, orgId = 'default' } = event;
  
  try {
    // 构建查询条件
    const query = { orgId };
    
    if (date) {
      // 查询指定日期的记录
      const startTime = new Date(date + ' 00:00:00').getTime();
      const endTime = new Date(date + ' 23:59:59').getTime();
      
      query.submitTime = db.command.gte(startTime).and(db.command.lte(endTime));
    }
    
    // 查询访客记录
    const { data } = await db.collection('visitors')
      .where(query)
      .orderBy('submitTime', 'desc')
      .limit(1000) // 限制最多导出1000条
      .get();
    
    // 状态映射
    const statusMap = {
      'pending': '待入内',
      'checked-in': '已入内',
      'checked-out': '已离开'
    };
    
    // 格式化数据为CSV格式
    const csvData = data.map(item => {
      const submitTime = new Date(item.submitTime);
      const submitTimeStr = `${submitTime.getFullYear()}-${String(submitTime.getMonth() + 1).padStart(2, '0')}-${String(submitTime.getDate()).padStart(2, '0')} ${String(submitTime.getHours()).padStart(2, '0')}:${String(submitTime.getMinutes()).padStart(2, '0')}`;
      
      return {
        姓名: item.name || '',
        手机号: item.phone || '',
        被访部门: item.department || '',
        被访人: item.contactName || '',
        被访人电话: item.contactPhone || '',
        拜访事由: item.reason || '',
        到访时间: item.arrivalTime || '',
        离开时间: item.leaveTime || '',
        提交时间: submitTimeStr,
        状态: statusMap[item.status] || '待入内'
      };
    });
    
    // 生成CSV内容
    if (csvData.length === 0) {
      return {
        success: false,
        message: '没有数据可导出'
      };
    }
    
    // CSV表头
    const headers = Object.keys(csvData[0]);
    let csvContent = headers.join(',') + '\n';
    
    // CSV数据行
    csvData.forEach(row => {
      const values = headers.map(header => {
        const value = row[header] || '';
        // 处理包含逗号的字段，用双引号包裹
        if (value.toString().includes(',') || value.toString().includes('\n')) {
          return `"${value}"`;
        }
        return value;
      });
      csvContent += values.join(',') + '\n';
    });
    
    return {
      success: true,
      data: csvContent,
      count: csvData.length,
      filename: `访客记录_${date || '全部'}.csv`
    };
    
  } catch (error) {
    console.error('导出失败：', error);
    return {
      success: false,
      message: '导出失败：' + error.message
    };
  }
};
