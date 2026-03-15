const auth = require('../../utils/auth');

Page({
  data: {
    users: [],              // 用户列表
    total: 0,               // 用户总数
    loading: false,         // 加载状态
    keyword: '',            // 搜索关键词
    
    // 角色统计
    roleStats: {
      super_admin: 0,
      admin: 0,
      guard: 0,
      visitor: 0
    },
    
    // 筛选选项
    roleIndex: 0,           // 当前选中的角色索引
    statusIndex: 0,         // 当前选中的状态索引
    roleOptions: [          // 角色筛选选项
      { value: '', name: '全部角色' },
      { value: 'super_admin', name: '超级管理员' },
      { value: 'admin', name: '管理员' },
      { value: 'guard', name: '门卫' },
      { value: 'visitor', name: '普通用户' }
    ],
    statusOptions: [        // 状态筛选选项
      { value: '', name: '全部状态' },
      { value: 'active', name: '正常' },
      { value: 'disabled', name: '已禁用' }
    ],
    
    // 编辑对话框
    showEditModal: false,   // 是否显示编辑对话框
    editUser: {},           // 正在编辑的用户
    editRoleIndex: 0,       // 编辑时选中的角色索引
    allRoles: [],           // 所有角色选项（用于编辑）
    
    currentUserId: ''       // 当前登录用户ID
  },

  onLoad() {
    // 权限验证
    auth.checkPagePermission('user-manage', () => {
      // 初始化
      this.initData();
      // 加载用户列表
      this.loadUsers();
    });
  },

  // 初始化数据
  initData() {
    const currentUser = auth.getCurrentUser();
    const allRoles = auth.getAllRoles();
    
    this.setData({
      currentUserId: currentUser._id,
      allRoles: allRoles
    });
  },

  // 加载用户列表
  async loadUsers() {
    this.setData({ loading: true });
    
    try {
      // 构建筛选条件
      const filter = {};
      
      if (this.data.roleIndex > 0) {
        filter.role = this.data.roleOptions[this.data.roleIndex].value;
      }
      
      if (this.data.statusIndex > 0) {
        filter.status = this.data.statusOptions[this.data.statusIndex].value;
      }
      
      if (this.data.keyword) {
        filter.keyword = this.data.keyword;
      }
      
      // 调用云函数
      const result = await wx.cloud.callFunction({
        name: 'manageUser',
        data: {
          action: 'list',
          filter: filter
        }
      });
      
      if (result.result.success) {
        const users = result.result.users.map(user => ({
          ...user,
          roleName: auth.getRoleName(user.role),
          createTimeStr: this.formatTime(user.createTime)
        }));
        
        // 统计各角色数量
        const roleStats = {
          super_admin: 0,
          admin: 0,
          guard: 0,
          visitor: 0
        };
        
        users.forEach(user => {
          if (roleStats.hasOwnProperty(user.role)) {
            roleStats[user.role]++;
          }
        });
        
        this.setData({
          users: users,
          total: result.result.total,
          roleStats: roleStats,
          loading: false
        });
      } else {
        throw new Error(result.result.message);
      }
    } catch (error) {
      console.error('加载用户列表失败：', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
      this.setData({ loading: false });
    }
  },

  // 角色筛选变化
  onRoleChange(e) {
    this.setData({
      roleIndex: parseInt(e.detail.value)
    }, () => {
      this.loadUsers();
    });
  },

  // 状态筛选变化
  onStatusChange(e) {
    this.setData({
      statusIndex: parseInt(e.detail.value)
    }, () => {
      this.loadUsers();
    });
  },

  // 关键词输入
  onKeywordInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  // 清除关键词
  onClearKeyword() {
    this.setData({
      keyword: ''
    }, () => {
      this.loadUsers();
    });
  },

  // 搜索
  onSearch() {
    this.loadUsers();
  },

  // 添加用户
  onAddUser() {
    wx.showModal({
      title: '添加用户说明',
      content: '新用户首次登录小程序时会自动创建账号。\n\n您可以在用户登录后，在此列表中找到该用户，然后修改其角色权限。\n\n默认新用户角色为"普通用户"。',
      confirmText: '知道了',
      showCancel: false
    });
  },

  // 刷新
  onRefresh() {
    this.setData({
      roleIndex: 0,
      statusIndex: 0,
      keyword: ''
    }, () => {
      this.loadUsers();
    });
  },

  // 编辑用户
  onEditUser(e) {
    const user = e.currentTarget.dataset.user;
    const roleIndex = this.data.allRoles.findIndex(r => r.value === user.role);
    
    this.setData({
      showEditModal: true,
      editUser: { ...user },
      editRoleIndex: roleIndex >= 0 ? roleIndex : 0
    });
  },

  // 编辑对话框角色选择
  onEditRoleChange(e) {
    this.setData({
      editRoleIndex: parseInt(e.detail.value)
    });
  },

  // 手机号输入
  onPhoneInput(e) {
    this.setData({
      'editUser.phone': e.detail.value
    });
  },

  // 确认编辑
  async onConfirmEdit() {
    const { editUser, editRoleIndex, allRoles } = this.data;
    
    wx.showLoading({ title: '保存中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'manageUser',
        data: {
          action: 'update',
          userId: editUser._id,
          updateData: {
            role: allRoles[editRoleIndex].value,
            phone: editUser.phone
          }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        });
        
        this.setData({ showEditModal: false });
        this.loadUsers();
      } else {
        wx.showToast({
          title: result.result.message || '更新失败',
          icon: 'none'
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('更新用户失败：', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  },

  // 切换用户状态
  async onToggleStatus(e) {
    const user = e.currentTarget.dataset.user;
    const newStatus = user.status === 'active' ? 'disabled' : 'active';
    const actionText = newStatus === 'disabled' ? '禁用' : '启用';
    
    const confirm = await new Promise((resolve) => {
      wx.showModal({
        title: `确认${actionText}`,
        content: `确定要${actionText}用户"${user.nickName}"吗？`,
        success: (res) => resolve(res.confirm)
      });
    });
    
    if (!confirm) return;
    
    wx.showLoading({ title: '处理中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'manageUser',
        data: {
          action: 'update',
          userId: user._id,
          updateData: {
            status: newStatus
          }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        wx.showToast({
          title: '操作成功',
          icon: 'success'
        });
        this.loadUsers();
      } else {
        wx.showToast({
          title: result.result.message || '操作失败',
          icon: 'none'
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('切换状态失败：', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  },

  // 关闭对话框
  onCloseModal() {
    this.setData({
      showEditModal: false
    });
  },

  // 阻止冒泡
  onStopPropagation() {},

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hour}:${minute}`;
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadUsers().then(() => {
      wx.stopPullDownRefresh();
    });
  }
});
