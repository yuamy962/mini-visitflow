// 云函数：管理用户
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const { action, userId, updateData, filter } = event;

  try {
    // 验证操作用户权限
    const operatorQuery = await db.collection('users')
      .where({
        openId: wxContext.OPENID
      })
      .get();

    if (!operatorQuery.data || operatorQuery.data.length === 0) {
      return {
        success: false,
        message: '操作用户不存在'
      };
    }

    const operator = operatorQuery.data[0];

    // 只有super_admin可以管理用户
    if (operator.role !== 'super_admin') {
      return {
        success: false,
        message: '权限不足，只有超级管理员可以管理用户'
      };
    }

    // 根据action执行不同操作
    switch (action) {
      case 'list':
        return await listUsers(filter);
      
      case 'update':
        return await updateUser(userId, updateData, operator);
      
      case 'get':
        return await getUserById(userId);
      
      default:
        return {
          success: false,
          message: '未知操作'
        };
    }
  } catch (error) {
    console.error('管理用户失败：', error);
    return {
      success: false,
      message: '操作失败',
      error: error.message
    };
  }
};

/**
 * 获取用户列表
 */
async function listUsers(filter = {}) {
  try {
    let query = db.collection('users');
    
    // 应用筛选条件
    const whereCondition = {};
    
    if (filter.role) {
      whereCondition.role = filter.role;
    }
    
    if (filter.status) {
      whereCondition.status = filter.status;
    }
    
    if (filter.keyword) {
      // 按昵称或手机号搜索（模糊搜索需要用正则）
      const _ = db.command;
      whereCondition.nickName = db.RegExp({
        regexp: filter.keyword,
        options: 'i'
      });
    }
    
    if (Object.keys(whereCondition).length > 0) {
      query = query.where(whereCondition);
    }
    
    // 排序：按创建时间降序
    query = query.orderBy('createTime', 'desc');
    
    // 分页
    const page = filter.page || 1;
    const pageSize = filter.pageSize || 20;
    const skip = (page - 1) * pageSize;
    
    const result = await query.skip(skip).limit(pageSize).get();
    
    // 获取总数
    const countResult = await db.collection('users')
      .where(whereCondition)
      .count();
    
    return {
      success: true,
      users: result.data,
      total: countResult.total,
      page: page,
      pageSize: pageSize
    };
  } catch (error) {
    console.error('获取用户列表失败：', error);
    return {
      success: false,
      message: '获取用户列表失败',
      error: error.message
    };
  }
}

/**
 * 更新用户信息
 */
async function updateUser(userId, updateData, operator) {
  try {
    if (!userId) {
      return {
        success: false,
        message: '缺少用户ID'
      };
    }
    
    // 获取要更新的用户信息
    const userResult = await db.collection('users').doc(userId).get();
    
    if (!userResult.data) {
      return {
        success: false,
        message: '用户不存在'
      };
    }
    
    const targetUser = userResult.data;
    
    // 不允许修改自己的角色
    if (targetUser._id === operator._id && updateData.role) {
      return {
        success: false,
        message: '不能修改自己的角色'
      };
    }
    
    // 准备更新数据
    const data = {
      updateTime: Date.now()
    };
    
    if (updateData.role !== undefined) {
      data.role = updateData.role;
    }
    
    if (updateData.status !== undefined) {
      data.status = updateData.status;
    }
    
    if (updateData.phone !== undefined) {
      data.phone = updateData.phone;
    }
    
    if (updateData.orgId !== undefined) {
      data.orgId = updateData.orgId;
    }
    
    // 执行更新
    await db.collection('users').doc(userId).update({
      data: data
    });
    
    // 记录操作日志
    const logDetails = {
      targetUserId: userId,
      targetUserName: targetUser.nickName,
      oldRole: targetUser.role,
      newRole: updateData.role || targetUser.role,
      oldStatus: targetUser.status,
      newStatus: updateData.status || targetUser.status
    };
    
    await db.collection('operation_logs').add({
      data: {
        userId: operator._id,
        userName: operator.nickName,
        userRole: operator.role,
        action: 'manage_user',
        actionText: `编辑用户：${targetUser.nickName}`,
        targetType: 'user',
        targetId: userId,
        details: JSON.stringify(logDetails),
        createTime: Date.now()
      }
    });
    
    return {
      success: true,
      message: '更新成功'
    };
  } catch (error) {
    console.error('更新用户失败：', error);
    return {
      success: false,
      message: '更新失败',
      error: error.message
    };
  }
}

/**
 * 获取单个用户信息
 */
async function getUserById(userId) {
  try {
    const result = await db.collection('users').doc(userId).get();
    
    if (!result.data) {
      return {
        success: false,
        message: '用户不存在'
      };
    }
    
    return {
      success: true,
      user: result.data
    };
  } catch (error) {
    console.error('获取用户信息失败：', error);
    return {
      success: false,
      message: '获取用户信息失败',
      error: error.message
    };
  }
}
