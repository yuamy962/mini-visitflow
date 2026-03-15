# 访客登记小程序 - 完整版

一个基于微信小程序云开发的访客管理系统，支持访客登记、二维码核验、用户权限管理和数据导出等功能。

## 📋 目录

- [项目概述](#项目概述)
- [功能特性](#功能特性)
- [技术架构](#技术架构)
- [系统角色](#系统角色)
- [核心功能](#核心功能)
- [项目结构](#项目结构)
- [部署指南](#部署指南)
- [使用说明](#使用说明)
- [开发文档](#开发文档)

---

## 🎯 项目概述

**访客登记小程序**是一个完整的企业访客管理解决方案，帮助企业实现：
- ✅ 访客信息登记与管理
- ✅ 二维码凭证生成与核验
- ✅ 多角色权限管理
- ✅ 访客数据统计与导出
- ✅ 多组织管理支持

### 适用场景
- 企业园区访客管理
- 办公楼访客登记
- 工厂访客控制
- 学校访客管理

---

## ✨ 功能特性

### 1. 访客登记 📝
- 支持手机号、姓名等基本信息录入
- 填写被访部门、被访人、拜访事由
- 选择到访时段（到达时间-离开时间）
- 自动生成访客二维码凭证
- OCR身份证识别（可选）

### 2. 二维码核验 🔍
- 门卫扫码核验访客凭证
- 显示访客详细信息
- 支持签入/签出状态更新
- 实时更新访客状态

### 3. 用户权限管理 👥
**四级角色体系：**
- **超级管理员（super_admin）**：全部权限
- **管理员（admin）**：访客管理、数据查看
- **门卫（guard）**：扫码核验、状态更新
- **普通用户（visitor）**：仅访客登记

**用户管理功能：**
- 用户列表查看
- 角色分配与修改
- 用户启用/禁用
- 按角色/状态筛选
- 用户搜索功能
- 角色数量统计

### 4. 访客管理 📊
- 按日期查询访客记录
- 访客列表展示（含状态）
- 访客数量统计
- 数据刷新功能
- 下拉刷新支持

### 5. 数据导出 📤
- 导出CSV格式数据
- 按日期导出
- 支持微信分享
- 包含完整访客信息

### 6. 其他功能 🔧
- 微信授权登录
- 精美的紫色渐变UI
- 下拉刷新
- 缓存管理
- 操作日志记录

---

## 🏗️ 技术架构

### 前端技术栈
- **框架**：微信小程序原生框架
- **云服务**：微信云开发
- **UI设计**：紫色渐变主题 + 卡片式布局
- **数据存储**：云数据库
- **文件存储**：云存储

### 后端服务
- **云函数**：Node.js 12+
- **数据库**：云数据库（NoSQL）
- **权限控制**：基于角色的访问控制（RBAC）

### 核心模块

```
┌─────────────────────────────────────┐
│         微信小程序前端              │
├─────────────────────────────────────┤
│  登录  │  登记  │  管理  │  核验   │
└────────┬────────────────────────────┘
         │
    ┌────┴─────┐
    │  云函数层 │
    ├──────────┤
    │ getUserInfo       │ - 用户登录认证
    │ addVisitor        │ - 添加访客记录
    │ getVisitors       │ - 获取访客列表
    │ updateVisitorStatus│ - 更新访客状态
    │ manageUser        │ - 用户管理
    │ manageOrg         │ - 组织管理
    │ exportVisitors    │ - 导出访客数据
    └────┬─────┘
         │
    ┌────┴─────┐
    │  数据库层 │
    ├──────────┤
    │ users            │ - 用户表
    │ visitors         │ - 访客记录表
    │ organizations    │ - 组织表
    │ operation_logs   │ - 操作日志表
    └──────────┘
```

---

## 👤 系统角色

### 角色权限矩阵

| 功能模块 | super_admin | admin | guard | visitor |
|---------|-------------|-------|-------|---------|
| 访客登记 | ✅ | ✅ | ✅ | ✅ |
| 访客管理 | ✅ | ✅ | ❌ | ❌ |
| 扫码核验 | ✅ | ✅ | ✅ | ❌ |
| 用户管理 | ✅ | ❌ | ❌ | ❌ |
| 数据导出 | ✅ | ✅ | ❌ | ❌ |
| 组织管理 | ✅ | ❌ | ❌ | ❌ |

### 角色说明

#### 超级管理员（super_admin）
- 系统最高权限
- 可管理所有用户
- 可访问所有功能
- 首个注册用户默认为此角色

#### 管理员（admin）
- 访客数据查看与管理
- 数据导出功能
- 无法管理用户权限

#### 门卫（guard）
- 扫码核验访客
- 更新访客状态
- 访客登记

#### 普通用户（visitor）
- 仅可进行访客登记
- 查看自己的访客凭证

---

## 🎨 核心功能

### 1. 登录流程

```
用户打开小程序
    ↓
微信授权获取用户信息
    ↓
调用getUserInfo云函数
    ↓
检查用户是否存在
    ├─ 存在 → 更新登录时间 → 返回用户信息
    └─ 不存在 → 创建新用户（默认visitor） → 返回用户信息
    ↓
缓存用户信息到本地
    ↓
根据角色跳转对应页面
    ├─ super_admin/admin → 访客管理页面
    ├─ guard → 扫码核验页面
    └─ visitor → 访客登记页面
```

### 2. 访客登记流程

```
用户填写访客信息
    ├─ 姓名、手机号（必填）
    ├─ 被访部门、被访人（必填）
    ├─ 拜访事由（必填）
    └─ 到访时段（必填）
    ↓
提交表单
    ↓
调用addVisitor云函数
    ↓
保存到visitors集合
    ↓
生成访客二维码
    ↓
显示访客凭证页面
    ├─ 访客信息
    ├─ 二维码（包含访客ID）
    └─ 提示门卫扫码
```

### 3. 扫码核验流程

```
门卫点击"扫码核验"
    ↓
调用微信扫码API
    ↓
解析二维码内容
    ↓
验证二维码类型
    ├─ 无效 → 提示错误
    └─ 有效 → 继续
    ↓
跳转到核验页面
    ↓
显示访客详细信息
    ├─ 基本信息
    ├─ 被访信息
    └─ 当前状态
    ↓
门卫操作
    ├─ 签入（pending → checked-in）
    ├─ 签出（checked-in → checked-out）
    └─ 取消操作
    ↓
调用updateVisitorStatus云函数
    ↓
更新访客状态
    ↓
显示操作结果
```

### 4. 用户管理流程

```
super_admin进入用户管理页面
    ↓
加载用户列表（调用manageUser云函数）
    ↓
显示用户信息
    ├─ 头像、昵称
    ├─ 手机号、注册时间
    ├─ 角色标签
    └─ 状态标签
    ↓
筛选/搜索
    ├─ 按角色筛选
    ├─ 按状态筛选
    └─ 关键词搜索
    ↓
编辑用户
    ├─ 修改角色
    ├─ 修改手机号
    └─ 启用/禁用
    ↓
保存更改
    ↓
更新users集合
    ↓
记录操作日志
```

### 5. 数据导出流程

```
管理员选择日期
    ↓
点击"导出"按钮
    ↓
调用exportVisitors云函数
    ↓
查询指定日期的访客记录
    ↓
格式化数据为CSV
    ├─ 生成表头
    └─ 生成数据行
    ↓
返回CSV内容
    ↓
写入临时文件
    ↓
通过微信分享文件
    ↓
用户接收CSV文件
    ↓
在电脑上打开查看
```

---

## 📁 项目结构

```
mini-visitflow/
├── cloudfunctions/              # 云函数目录
│   ├── getUserInfo/            # 用户登录认证
│   │   ├── index.js
│   │   └── package.json
│   ├── addVisitor/             # 添加访客
│   │   ├── index.js
│   │   └── package.json
│   ├── getVisitors/            # 获取访客列表
│   │   ├── index.js
│   │   └── package.json
│   ├── updateVisitorStatus/    # 更新访客状态
│   │   ├── index.js
│   │   └── package.json
│   ├── manageUser/             # 用户管理
│   │   ├── index.js
│   │   └── package.json
│   ├── manageOrg/              # 组织管理
│   │   ├── index.js
│   │   └── package.json
│   └── exportVisitors/         # 导出访客数据
│       ├── index.js
│       └── package.json
│
├── miniprogram/                 # 小程序目录
│   ├── pages/                  # 页面目录
│   │   ├── login/             # 登录页面
│   │   │   ├── login.js
│   │   │   ├── login.wxml
│   │   │   ├── login.wxss
│   │   │   └── login.json
│   │   ├── index/             # 访客登记页面
│   │   │   ├── index.js
│   │   │   ├── index.wxml
│   │   │   ├── index.wxss
│   │   │   └── index.json
│   │   ├── visitor-pass/      # 访客凭证页面
│   │   │   ├── visitor-pass.js
│   │   │   ├── visitor-pass.wxml
│   │   │   ├── visitor-pass.wxss
│   │   │   └── visitor-pass.json
│   │   ├── admin/             # 访客管理页面
│   │   │   ├── admin.js
│   │   │   ├── admin.wxml
│   │   │   ├── admin.wxss
│   │   │   └── admin.json
│   │   ├── scan-verify/       # 扫码核验页面
│   │   │   ├── scan-verify.js
│   │   │   ├── scan-verify.wxml
│   │   │   ├── scan-verify.wxss
│   │   │   └── scan-verify.json
│   │   ├── user-manage/       # 用户管理页面
│   │   │   ├── user-manage.js
│   │   │   ├── user-manage.wxml
│   │   │   ├── user-manage.wxss
│   │   │   └── user-manage.json
│   │   └── settings/          # 设置页面
│   │       ├── settings.js
│   │       ├── settings.wxml
│   │       ├── settings.wxss
│   │       └── settings.json
│   │
│   ├── utils/                  # 工具类
│   │   ├── auth.js            # 权限管理工具
│   │   └── qrcode.js          # 二维码生成工具
│   │
│   ├── images/                 # 图片资源
│   │   └── icons/             # 图标
│   │
│   ├── app.js                  # 小程序入口
│   ├── app.json                # 小程序配置
│   ├── app.wxss                # 全局样式
│   └── sitemap.json            # 索引配置
│
├── docs/                        # 文档目录
│   ├── 需求文档.md
│   ├── 用户权限管理方案.md
│   ├── 用户权限管理开发计划.md
│   ├── 用户权限系统测试指南.md
│   ├── 角色修改后刷新缓存指南.md
│   ├── 数据库测试数据.md
│   ├── 云函数部署说明.md
│   └── ...
│
├── project.config.json          # 项目配置
├── project.private.config.json  # 私有配置
└── README.md                    # 项目说明（本文件）
```

---

## 🚀 部署指南

### 前置要求

1. **微信开发者工具** - 最新版本
2. **微信小程序账号** - 已认证
3. **云开发环境** - 已开通

### 部署步骤

#### 1. 克隆项目

```bash
git clone https://github.com/yourusername/mini-visitflow.git
cd mini-visitflow
```

#### 2. 开通云开发

1. 打开微信开发者工具
2. 导入项目
3. 点击"云开发"按钮
4. 创建云环境（推荐创建两个：开发环境、生产环境）

#### 3. 创建数据库集合

在云开发控制台 → 数据库中创建以下集合：

```javascript
// 1. users - 用户表
{
  "_id": "自动生成",
  "openid": "用户openid",
  "nickName": "用户昵称",
  "avatarUrl": "头像URL",
  "phone": "手机号",
  "role": "角色(super_admin/admin/guard/visitor)",
  "status": "状态(active/disabled)",
  "createTime": "注册时间戳",
  "lastLoginTime": "最后登录时间戳"
}

// 2. visitors - 访客记录表
{
  "_id": "自动生成",
  "name": "访客姓名",
  "phone": "访客手机号",
  "department": "被访部门",
  "contactName": "被访人姓名",
  "contactPhone": "被访人电话",
  "reason": "拜访事由",
  "arrivalTime": "到访时间",
  "leaveTime": "离开时间",
  "status": "状态(pending/checked-in/checked-out)",
  "submitTime": "提交时间戳",
  "orgId": "组织ID"
}

// 3. organizations - 组织表
{
  "_id": "自动生成",
  "name": "组织名称",
  "description": "组织描述",
  "createTime": "创建时间戳"
}

// 4. operation_logs - 操作日志表
{
  "_id": "自动生成",
  "userId": "操作用户ID",
  "userRole": "操作用户角色",
  "action": "操作类型",
  "targetId": "目标ID",
  "details": "操作详情",
  "timestamp": "操作时间戳"
}
```

#### 4. 部署云函数

方法一：使用微信开发者工具
```
1. 右键点击 cloudfunctions 下的每个云函数文件夹
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成
```

方法二：使用命令行（如果配置了uploadCloudFunction.sh）
```bash
./uploadCloudFunction.sh getUserInfo
./uploadCloudFunction.sh addVisitor
./uploadCloudFunction.sh getVisitors
./uploadCloudFunction.sh updateVisitorStatus
./uploadCloudFunction.sh manageUser
./uploadCloudFunction.sh manageOrg
./uploadCloudFunction.sh exportVisitors
```

#### 5. 配置数据库权限

在云开发控制台 → 数据库 → 每个集合的权限设置：
```
建议权限：仅创建者及管理员可读写
```

#### 6. 初始化超级管理员

第一个注册的用户会被自动设置为super_admin，或手动在数据库中修改：

```javascript
// 在云开发控制台 → 数据库 → users集合中
// 找到你的用户记录，修改role字段为'super_admin'
{
  "_id": "xxx",
  "role": "super_admin",  // 修改这里
  // ...其他字段
}
```

#### 7. 测试功能

1. 编译并预览小程序
2. 使用微信扫码登录
3. 测试各项功能

---

## 📖 使用说明

### 用户使用指南

#### 普通用户（visitor）

1. **访客登记**
   - 打开小程序 → 自动进入登记页面
   - 填写访客信息
   - 点击"提交"
   - 查看访客凭证二维码
   - 截图保存或展示给门卫

#### 门卫（guard）

1. **扫码核验**
   - 打开小程序 → 自动进入核验页面
   - 点击"扫码核验"按钮
   - 扫描访客凭证二维码
   - 查看访客信息
   - 点击"签入"或"签出"

2. **访客登记**
   - 可为到访访客代为登记

#### 管理员（admin）

1. **查看访客记录**
   - 打开小程序 → 自动进入管理页面
   - 选择日期查看
   - 查看访客数量统计

2. **导出数据**
   - 选择要导出的日期
   - 点击"导出"按钮
   - 通过微信分享CSV文件
   - 在电脑上打开文件

3. **扫码核验**
   - 同门卫操作

#### 超级管理员（super_admin）

1. **用户管理**
   - 点击"用户管理"按钮
   - 查看所有用户
   - 筛选/搜索用户
   - 编辑用户角色
   - 启用/禁用用户

2. **所有其他功能**
   - 同管理员和门卫

### 管理员操作指南

#### 如何添加新用户

**方法一：让用户自行注册**
1. 让新用户打开小程序
2. 首次登录自动创建账号（默认visitor角色）
3. 在用户管理中找到该用户
4. 修改其角色

**方法二：数据库直接添加**
1. 进入云开发控制台 → 数据库 → users
2. 点击"添加记录"
3. 输入用户信息
4. 保存

#### 如何修改用户角色

**方法一：用户管理页面**
1. super_admin登录
2. 进入用户管理
3. 找到目标用户
4. 点击"编辑"
5. 选择新角色
6. 保存

**方法二：数据库直接修改**
1. 进入云开发控制台 → 数据库 → users
2. 找到用户记录
3. 修改role字段
4. 保存

⚠️ **注意**：修改角色后，用户需要清除缓存或重新登录才能生效。

#### 如何导出访客数据

1. 选择要导出的日期
2. 点击"导出"按钮
3. 等待生成CSV文件
4. 通过微信分享文件给自己
5. 在电脑上接收并打开

---

## 🛠️ 开发文档

### 权限系统

权限管理基于`utils/auth.js`实现，核心方法：

```javascript
// 获取当前用户
auth.getCurrentUser()

// 检查页面权限
auth.checkPagePermission(pageName, callback)

// 检查操作权限
auth.checkActionPermission(action)

// 获取角色名称
auth.getRoleName(role)

// 获取所有角色
auth.getAllRoles()

// 清除用户缓存
auth.clearUserCache()
```

### 云函数说明

#### getUserInfo
```javascript
// 用途：用户登录认证
// 输入：{ userInfo, OPENID }
// 输出：{ success, user }
// 逻辑：
//   1. 检查用户是否存在
//   2. 不存在则创建（默认visitor角色）
//   3. 存在则更新最后登录时间
//   4. 返回用户信息
```

#### addVisitor
```javascript
// 用途：添加访客记录
// 输入：{ name, phone, department, ... }
// 输出：{ success, visitorId }
// 逻辑：
//   1. 验证必填字段
//   2. 保存到visitors集合
//   3. 返回访客ID
```

#### getVisitors
```javascript
// 用途：获取访客列表
// 输入：{ date, orgId }
// 输出：{ success, data, count }
// 逻辑：
//   1. 根据日期查询
//   2. 按时间倒序排列
//   3. 返回访客列表
```

#### updateVisitorStatus
```javascript
// 用途：更新访客状态
// 输入：{ visitorId, status }
// 输出：{ success }
// 逻辑：
//   1. 验证状态值
//   2. 更新数据库
//   3. 返回结果
```

#### manageUser
```javascript
// 用途：用户管理
// 输入：{ action, ... }
// 输出：根据action不同
// 支持操作：
//   - list: 获取用户列表
//   - get: 获取单个用户
//   - update: 更新用户信息
```

#### exportVisitors
```javascript
// 用途：导出访客数据
// 输入：{ date, orgId }
// 输出：{ success, data, filename }
// 逻辑：
//   1. 查询访客记录
//   2. 格式化为CSV
//   3. 返回CSV内容
```

### 数据库设计

详细的数据库设计请参考：`docs/数据库测试数据.md`

### 页面路由

```javascript
// app.json中的页面配置
{
  "pages": [
    "pages/login/login",           // 登录页面
    "pages/admin/admin",           // 访客管理
    "pages/user-manage/user-manage", // 用户管理
    "pages/index/index",           // 访客登记
    "pages/visitor-pass/visitor-pass", // 访客凭证
    "pages/scan-verify/scan-verify",  // 扫码核验
    "pages/settings/settings"      // 设置页面
  ]
}
```

---

## 📚 相关文档

详细文档请查看`docs/`目录：

- [需求文档](docs/需求文档.md) - 项目需求说明
- [用户权限管理方案](docs/用户权限管理方案.md) - 权限设计方案
- [用户权限系统测试指南](docs/用户权限系统测试指南.md) - 测试指南
- [角色修改后刷新缓存指南](docs/角色修改后刷新缓存指南.md) - 缓存处理
- [云函数部署说明](docs/云函数部署说明.md) - 部署指南
- [数据库测试数据](docs/数据库测试数据.md) - 测试数据

---

## 🔧 常见问题

### 1. 角色修改后不生效？

**原因**：本地缓存未更新

**解决方法**：
1. 微信开发者工具：工具 → 清除缓存 → 清除数据缓存
2. 手机端：长按小程序 → 删除 → 重新打开

详见：[角色修改后刷新缓存指南](docs/角色修改后刷新缓存指南.md)

### 2. 云函数调用失败？

**可能原因**：
- 云函数未部署
- 云环境未初始化
- 权限配置错误

**解决方法**：
1. 检查云函数是否已部署
2. 检查云环境ID是否正确
3. 查看云函数日志

### 3. 导出功能失败？

**可能原因**：
- exportVisitors云函数未部署
- 微信分享API权限问题
- 数据量过大

**解决方法**：
1. 确认云函数已部署
2. 在真机上测试（开发工具可能不支持分享）
3. 分批导出数据

### 4. 扫码无反应？

**可能原因**：
- 二维码格式错误
- 扫码权限未授权

**解决方法**：
1. 确认二维码包含正确的JSON数据
2. 在真机上测试
3. 检查云函数返回的数据格式

---

## 📝 版本历史

### v1.0.0 (2026-03-15)
- ✅ 基础访客登记功能
- ✅ 二维码生成与核验
- ✅ 四级权限系统
- ✅ 用户管理功能
- ✅ 访客数据导出
- ✅ 完整的UI设计

---

## 👥 贡献者

- 开发者：AI Commander
- 设计：紫色渐变主题

---

## 📄 许可证

MIT License

---

## 📞 联系方式

如有问题，请提交Issue或联系开发团队。

---

## 🎉 致谢

感谢使用访客登记小程序！

---

**最后更新时间**：2026年3月15日
