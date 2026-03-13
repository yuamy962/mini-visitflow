// miniprogram/pages/settings/settings.js
Page({
  data: {
    currentOrgId: '', // 当前选中的组织ID
    currentOrgName: '',
    currentDepartments: [],
    orgList: [], // 用户所有组织列表
    loading: true,
    hasOrg: false, // 是否已创建组织
    showOrgList: false // 是否显示组织列表
  },

  onLoad() {
    this.loadUserOrgs();
  },

  // 加载用户所有组织
  async loadUserOrgs() {
    try {
      wx.showLoading({
        title: '加载中...',
        mask: true
      });

      const res = await wx.cloud.callFunction({
        name: 'manageOrg',
        data: {
          action: 'getUserOrgs'
        }
      });

      wx.hideLoading();

      if (res.result.success && res.result.data.length > 0) {
        const orgs = res.result.data;
        // 默认选中第一个组织
        const firstOrg = orgs[0];
        
        this.setData({
          orgList: orgs,
          hasOrg: true,
          currentOrgId: firstOrg._id,
          currentOrgName: firstOrg.name,
          currentDepartments: firstOrg.departments || [],
          loading: false
        });

        // 保存当前组织ID到本地存储
        wx.setStorageSync('currentOrgId', firstOrg._id);
      } else {
        // 没有组织，显示创建提示
        this.setData({
          hasOrg: false,
          loading: false,
          orgList: []
        });
      }
    } catch (err) {
      wx.hideLoading();
      console.error('加载组织列表失败', err);
      this.setData({
        hasOrg: false,
        loading: false
      });
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 切换组织
  onSwitchOrg(e) {
    const orgId = e.currentTarget.dataset.id;
    const org = this.data.orgList.find(item => item._id === orgId);
    
    if (org) {
      this.setData({
        currentOrgId: org._id,
        currentOrgName: org.name,
        currentDepartments: org.departments || [],
        showOrgList: false
      });

      // 保存当前组织ID到本地存储
      wx.setStorageSync('currentOrgId', org._id);

      wx.showToast({
        title: '已切换组织',
        icon: 'success'
      });
    }
  },

  // 显示/隐藏组织列表
  toggleOrgList() {
    this.setData({
      showOrgList: !this.data.showOrgList
    });
  },

  // 修改组织名称
  onEditOrgName() {
    wx.showModal({
      title: '修改组织名称',
      content: '请输入新的组织名称',
      editable: true,
      placeholderText: this.data.currentOrgName,
      success: async (res) => {
        if (res.confirm && res.content) {
          const newName = res.content.trim();
          if (!newName) {
            wx.showToast({
              title: '组织名称不能为空',
              icon: 'none'
            });
            return;
          }

          try {
            wx.showLoading({
              title: '修改中...',
              mask: true
            });

            const result = await wx.cloud.callFunction({
              name: 'manageOrg',
              data: {
                action: 'updateOrgName',
                orgId: this.data.currentOrgId,
                orgName: newName
              }
            });

            wx.hideLoading();

            if (result.result.success) {
              wx.showToast({
                title: '修改成功',
                icon: 'success'
              });
              
              // 更新本地数据
              const updatedOrgList = this.data.orgList.map(org => {
                if (org._id === this.data.currentOrgId) {
                  return { ...org, name: newName };
                }
                return org;
              });

              this.setData({
                currentOrgName: newName,
                orgList: updatedOrgList
              });
            } else {
              wx.showToast({
                title: result.result.message || '修改失败',
                icon: 'none'
              });
            }
          } catch (err) {
            wx.hideLoading();
            console.error('修改组织名称失败', err);
            wx.showToast({
              title: '修改失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 创建组织（首次使用或新增组织）
  onCreateOrg() {
    wx.showModal({
      title: '创建组织',
      content: '请输入组织名称',
      editable: true,
      placeholderText: '例如：XX公司',
      success: async (res) => {
        if (res.confirm && res.content) {
          const orgName = res.content.trim();
          if (!orgName) {
            wx.showToast({
              title: '组织名称不能为空',
              icon: 'none'
            });
            return;
          }

          try {
            wx.showLoading({
              title: '创建中...',
              mask: true
            });

            const result = await wx.cloud.callFunction({
              name: 'manageOrg',
              data: {
                action: 'createOrg',
                orgName: orgName
              }
            });

            wx.hideLoading();

            if (result.result.success) {
              wx.showToast({
                title: '创建成功',
                icon: 'success'
              });
              // 重新加载组织列表
              this.loadUserOrgs();
            } else {
              wx.showToast({
                title: result.result.message || '创建失败',
                icon: 'none'
              });
            }
          } catch (err) {
            wx.hideLoading();
            console.error('创建组织失败', err);
            wx.showToast({
              title: '创建失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 添加部门
  onAddDepartment() {
    wx.showModal({
      title: '添加部门',
      content: '请输入部门名称',
      editable: true,
      placeholderText: '例如：技术部',
      success: async (res) => {
        if (res.confirm && res.content) {
          const deptName = res.content.trim();
          if (!deptName) {
            wx.showToast({
              title: '部门名称不能为空',
              icon: 'none'
            });
            return;
          }

          // 检查部门是否已存在
          if (this.data.currentDepartments.includes(deptName)) {
            wx.showToast({
              title: '部门已存在',
              icon: 'none'
            });
            return;
          }

          try {
            wx.showLoading({
              title: '添加中...',
              mask: true
            });

            const result = await wx.cloud.callFunction({
              name: 'manageOrg',
              data: {
                action: 'addDepartment',
                orgId: this.data.currentOrgId,
                departmentName: deptName
              }
            });

            wx.hideLoading();

            if (result.result.success) {
              wx.showToast({
                title: '添加成功',
                icon: 'success'
              });
              
              // 更新本地数据
              const newDepts = [...this.data.currentDepartments, deptName];
              const updatedOrgList = this.data.orgList.map(org => {
                if (org._id === this.data.currentOrgId) {
                  return { ...org, departments: newDepts };
                }
                return org;
              });

              this.setData({
                currentDepartments: newDepts,
                orgList: updatedOrgList
              });
            } else {
              wx.showToast({
                title: result.result.message || '添加失败',
                icon: 'none'
              });
            }
          } catch (err) {
            wx.hideLoading();
            console.error('添加部门失败', err);
            wx.showToast({
              title: '添加失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 删除部门
  onDeleteDepartment(e) {
    const deptName = e.currentTarget.dataset.name;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除「${deptName}」部门吗？`,
      confirmText: '删除',
      confirmColor: '#ff6b6b',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({
              title: '删除中...',
              mask: true
            });

            const result = await wx.cloud.callFunction({
              name: 'manageOrg',
              data: {
                action: 'deleteDepartment',
                orgId: this.data.currentOrgId,
                departmentName: deptName
              }
            });

            wx.hideLoading();

            if (result.result.success) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              
              // 更新本地数据
              const newDepts = this.data.currentDepartments.filter(d => d !== deptName);
              const updatedOrgList = this.data.orgList.map(org => {
                if (org._id === this.data.currentOrgId) {
                  return { ...org, departments: newDepts };
                }
                return org;
              });

              this.setData({
                currentDepartments: newDepts,
                orgList: updatedOrgList
              });
            } else {
              wx.showToast({
                title: result.result.message || '删除失败',
                icon: 'none'
              });
            }
          } catch (err) {
            wx.hideLoading();
            console.error('删除部门失败', err);
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadUserOrgs().then(() => {
      wx.stopPullDownRefresh();
    });
  }
});
