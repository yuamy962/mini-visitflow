// 云函数：获取用户信息
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openId = wxContext.OPENID;

  try {
    // 查询用户是否已存在
    const userQuery = await db.collection('users')
      .where({
        openId: openId
      })
      .get();

    let userInfo;

    if (userQuery.data && userQuery.data.length > 0) {
      // 用户已存在，更新最后登录时间
      userInfo = userQuery.data[0];
      
      await db.collection('users')
        .doc(userInfo._id)
        .update({
          data: {
            lastLoginTime: Date.now(),
            updateTime: Date.now()
          }
        });

      userInfo.lastLoginTime = Date.now();
      userInfo.updateTime = Date.now();

      return {
        success: true,
        isNewUser: false,
        userInfo: userInfo
      };
    } else {
      // 新用户，创建用户记录
      const { nickName, avatarUrl } = event;
      
      const newUser = {
        openId: openId,
        nickName: nickName || '微信用户',
        avatarUrl: avatarUrl || '',
        phone: '',
        role: 'visitor', // 默认角色为visitor
        orgId: '',
        status: 'active',
        createTime: Date.now(),
        updateTime: Date.now(),
        lastLoginTime: Date.now()
      };

      const addResult = await db.collection('users').add({
        data: newUser
      });

      userInfo = {
        ...newUser,
        _id: addResult._id
      };

      // 记录登录日志
      try {
        await db.collection('operation_logs').add({
          data: {
            userId: userInfo._id,
            userName: userInfo.nickName,
            userRole: userInfo.role,
            action: 'login',
            actionText: '首次登录',
            targetType: 'user',
            targetId: userInfo._id,
            details: JSON.stringify({
              isNewUser: true,
              platform: 'wechat_miniprogram'
            }),
            createTime: Date.now()
          }
        });
      } catch (logError) {
        console.error('记录登录日志失败：', logError);
      }

      return {
        success: true,
        isNewUser: true,
        userInfo: userInfo
      };
    }
  } catch (error) {
    console.error('获取用户信息失败：', error);
    return {
      success: false,
      message: '获取用户信息失败',
      error: error.message
    };
  }
};
