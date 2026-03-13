// 云函数：管理组织和部门
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  try {
    const { action, orgId, orgName, departments, department, departmentName } = event;
    const wxContext = cloud.getWXContext();
    const openId = wxContext.OPENID;
    
    switch (action) {
      // 获取用户所有组织
      case 'getUserOrgs':
        // 查询用户创建的或加入的所有组织
        const userOrgsResult = await db.collection('organizations')
          .where({
            _openid: openId
          })
          .get();
        
        return {
          success: true,
          data: userOrgsResult.data
        };
      
      // 更新组织名称
      case 'updateOrgName':
        if (!orgId || !orgName) {
          return {
            success: false,
            message: '组织ID和名称不能为空'
          };
        }
        
        await db.collection('organizations')
          .doc(orgId)
          .update({
            data: {
              name: orgName,
              updateTime: db.serverDate()
            }
          });
        
        return {
          success: true,
          message: '组织名称更新成功'
        };
      
      // 创建组织
      case 'createOrg':
        if (!orgName) {
          return {
            success: false,
            message: '组织名称不能为空'
          };
        }
        
        const createResult = await db.collection('organizations').add({
          data: {
            name: orgName,
            departments: departments || [],
            createTime: db.serverDate(),
            updateTime: db.serverDate()
          }
        });
        
        return {
          success: true,
          message: '组织创建成功',
          orgId: createResult._id
        };
      
      // 获取组织信息
      case 'getOrg':
        try {
          const getResult = await db.collection('organizations')
            .doc(orgId)
            .get();
          
          return {
            success: true,
            data: getResult.data
          };
        } catch (error) {
          return {
            success: false,
            message: '组织不存在',
            needCreate: true
          };
        }
      
      // 添加部门
      case 'addDepartment':
        const deptName = departmentName || department;
        if (!deptName) {
          return {
            success: false,
            message: '部门名称不能为空'
          };
        }
        
        const addResult = await db.collection('organizations')
          .doc(orgId)
          .update({
            data: {
              departments: db.command.push(deptName),
              updateTime: db.serverDate()
            }
          });
        
        return {
          success: true,
          message: '部门添加成功'
        };
      
      // 删除部门
      case 'deleteDepartment':
        const delDeptName = departmentName || department;
        if (!delDeptName) {
          return {
            success: false,
            message: '部门名称不能为空'
          };
        }
        
        const deleteResult = await db.collection('organizations')
          .doc(orgId)
          .update({
            data: {
              departments: db.command.pull(delDeptName),
              updateTime: db.serverDate()
            }
          });
        
        return {
          success: true,
          message: '部门删除成功'
        };
      
      // 更新部门列表
      case 'updateDepartments':
        if (!departments || !Array.isArray(departments)) {
          return {
            success: false,
            message: '部门列表格式不正确'
          };
        }
        
        const updateResult = await db.collection('organizations')
          .doc(orgId)
          .update({
            data: {
              departments: departments,
              updateTime: db.serverDate()
            }
          });
        
        return {
          success: true,
          message: '部门列表更新成功'
        };
      
      // 获取部门列表
      case 'getDepartments':
        const org = await db.collection('organizations')
          .doc(orgId)
          .get();
        
        return {
          success: true,
          departments: org.data.departments || []
        };
      
      default:
        return {
          success: false,
          message: '不支持的操作类型'
        };
    }
    
  } catch (error) {
    console.error('管理组织失败：', error);
    
    // 如果是文档不存在错误，返回特殊标识
    if (error.errCode === -1) {
      return {
        success: false,
        message: '组织不存在',
        needCreate: true
      };
    }
    
    return {
      success: false,
      message: '操作失败，请稍后重试',
      error: error.message
    };
  }
};
