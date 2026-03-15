// 访客登记页面逻辑
Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 表单数据
    formData: {
      name: '',
      phone: '',
      department: '',
      contactName: '',
      contactPhone: '',
      reason: '',
      arrivalTime: '',
      leaveTime: ''
    },
    
    // 部门列表（后期从数据库读取）
    departments: ['渠道部', '技术智能云网运营中心', '行办公室', '财务部', '人力资源部', '市场部', '网发部','客服部'],
    departmentIndex: -1,
    
    // 时间列表（30分钟间隔）
    arrivalTimeList: [],
    arrivalTimeIndex: -1,
    
    leaveTimeList: [],
    leaveTimeIndex: -1,
    
    // 提交状态
    submitting: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 生成时间列表
    this.generateTimeList();
    
    // 从数据库加载部门列表（后续实现）
    // this.loadDepartments();
  },

  /**
   * 生成时间列表（30分钟间隔，从08:00到20:00）
   */
  generateTimeList() {
    const timeList = [];
    for (let hour = 8; hour <= 20; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        timeList.push(timeStr);
      }
    }
    this.setData({
      arrivalTimeList: timeList,
      leaveTimeList: timeList
    });
  },

  /**
   * 姓名输入事件
   */
  onNameInput(e) {
    this.setData({
      'formData.name': e.detail.value
    });
  },

  /**
   * 手机号输入事件
   */
  onPhoneInput(e) {
    this.setData({
      'formData.phone': e.detail.value
    });
  },

  /**
   * 被访人姓名输入事件
   */
  onContactNameInput(e) {
    this.setData({
      'formData.contactName': e.detail.value
    });
  },

  /**
   * 被访人电话输入事件
   */
  onContactPhoneInput(e) {
    this.setData({
      'formData.contactPhone': e.detail.value
    });
  },

  /**
   * 部门选择事件
   */
  onDepartmentChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      departmentIndex: index,
      'formData.department': this.data.departments[index]
    });
  },

  /**
   * 事由输入事件
   */
  onReasonInput(e) {
    this.setData({
      'formData.reason': e.detail.value
    });
  },

  /**
   * 到访时间选择事件
   */
  onArrivalTimeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      arrivalTimeIndex: index,
      'formData.arrivalTime': this.data.arrivalTimeList[index]
    });
  },

  /**
   * 离开时间选择事件
   */
  onLeaveTimeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      leaveTimeIndex: index,
      'formData.leaveTime': this.data.leaveTimeList[index]
    });
  },

  /**
   * 表单验证
   */
  validateForm() {
    const { name, phone, department, contactName, contactPhone, reason, arrivalTime, leaveTime } = this.data.formData;
    
    // 验证姓名
    if (!name || name.trim() === '') {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      });
      return false;
    }
    
    // 验证手机号
    if (!phone || phone.trim() === '') {
      wx.showToast({
        title: '请输入手机号',
        icon: 'none'
      });
      return false;
    }
    
    const phoneReg = /^1[3-9]\d{9}$/;
    if (!phoneReg.test(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return false;
    }
    
    // 验证部门
    if (!department) {
      wx.showToast({
        title: '请选择被访部门',
        icon: 'none'
      });
      return false;
    }
    
    // 验证被访人姓名
    if (!contactName || contactName.trim() === '') {
      wx.showToast({
        title: '请输入被访人姓名',
        icon: 'none'
      });
      return false;
    }
    
    // 验证被访人电话
    if (!contactPhone || contactPhone.trim() === '') {
      wx.showToast({
        title: '请输入被访人电话',
        icon: 'none'
      });
      return false;
    }
    
    if (!phoneReg.test(contactPhone)) {
      wx.showToast({
        title: '请输入正确的被访人电话',
        icon: 'none'
      });
      return false;
    }
    
    // 验证事由
    if (!reason || reason.trim() === '') {
      wx.showToast({
        title: '请输入拜访事由',
        icon: 'none'
      });
      return false;
    }
    
    // 验证到访时间
    if (!arrivalTime) {
      wx.showToast({
        title: '请选择到访时间',
        icon: 'none'
      });
      return false;
    }
    
    // 验证离开时间
    if (!leaveTime) {
      wx.showToast({
        title: '请选择离开时间',
        icon: 'none'
      });
      return false;
    }
    
    // 验证离开时间是否晚于到访时间
    if (leaveTime <= arrivalTime) {
      wx.showToast({
        title: '离开时间必须晚于到访时间',
        icon: 'none'
      });
      return false;
    }
    
    return true;
  },

  /**
   * 提交表单
   */
  async onSubmit() {
    // 验证表单
    if (!this.validateForm()) {
      return;
    }
    
    // 设置提交状态
    this.setData({
      submitting: true
    });
    
    try {
      // 准备提交的数据
      const submitData = {
        ...this.data.formData,
        submitTime: new Date().getTime(), // 提交时间戳
        orgId: 'default' // 默认组织ID，后续从用户信息获取
      };
      
      // 调用云函数保存数据
      const result = await wx.cloud.callFunction({
        name: 'addVisitor',
        data: submitData
      });
      
      // 检查返回结果
      if (result.result.success) {
        // 提交成功，获取返回的访客ID
        const visitorId = result.result.id;
        
        // 准备跳转到凭证页面的数据
        const visitorData = {
          _id: visitorId,
          name: submitData.name,
          phone: submitData.phone,
          department: submitData.department,
          contactName: submitData.contactName,
          contactPhone: submitData.contactPhone,
          reason: submitData.reason,
          arrivalTime: submitData.arrivalTime,
          leaveTime: submitData.leaveTime,
          submitTime: submitData.submitTime
        };
        
        // 跳转到访客凭证页面
        wx.navigateTo({
          url: `/pages/visitor-pass/visitor-pass?visitorData=${encodeURIComponent(JSON.stringify(visitorData))}`
        });
        
        // 重置表单
        this.resetForm();
      } else {
        // 提交失败
        wx.showToast({
          title: result.result.message || '登记失败',
          icon: 'none'
        });
      }
      
    } catch (error) {
      console.error('提交失败：', error);
      wx.showToast({
        title: '登记失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({
        submitting: false
      });
    }
  },


  /**
   * 重置表单
   */
  resetForm() {
    this.setData({
      formData: {
        name: '',
        phone: '',
        department: '',
        contactName: '',
        contactPhone: '',
        reason: '',
        arrivalTime: '',
        leaveTime: ''
      },
      departmentIndex: -1,
      arrivalTimeIndex: -1,
      leaveTimeIndex: -1
    });
  },

  /**
   * 从数据库加载部门列表（后续实现）
   */
  async loadDepartments() {
    try {
      // 调用云函数获取部门列表
      // const result = await wx.cloud.callFunction({
      //   name: 'manageOrg',
      //   data: {
      //     action: 'getDepartments'
      //   }
      // });
      // 
      // if (result.result.success) {
      //   this.setData({
      //     departments: result.result.departments
      //   });
      // }
    } catch (error) {
      console.error('加载部门列表失败：', error);
    }
  }
});
