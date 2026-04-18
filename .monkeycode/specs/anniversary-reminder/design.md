# 纪念日提醒小程序

Feature Name: anniversary-reminder
Created: 2026-04-18

## Description

一个精简的微信小程序，帮助用户管理重要纪念日，支持公历/农历切换和微信消息提醒。

## 架构设计

```mermaid
graph TB
    subgraph "Pages"
        Index["首页<br/>(纪念日列表)"]
        Add["添加页<br/>(新增纪念日)"]
        Edit["编辑页<br/>(修改纪念日)"]
    end
    
    subgraph "Utils"
        Storage["本地存储"]
        Lunar["农历转换"]
        Reminder["消息提醒"]
    end
    
    Index -->|添加| Add
    Index -->|编辑| Edit
    Add -->|保存| Storage
    Edit -->|保存| Storage
    Storage -->|读取| Index
    Reminder -->|发送消息| Index
```

## 页面结构

| 页面 | 文件 | 功能 |
|------|------|------|
| 首页 | pages/index/* | 显示纪念日列表、倒计时、删除功能 |
| 添加页 | pages/add/* | 新建纪念日表单 |
| 编辑页 | pages/edit/* | 编辑已有纪念日 |

## 数据模型

```javascript
{
  id: string,                    // UUID v4
  title: string,                // 纪念日标题 (最多20字符)
  dateType: 'solar' | 'lunar', // 日期类型
  lunarDate: {                  // 农历日期 (如果dateType为lunar)
    year: number,
    month: number,
    day: number,
    isLeapMonth: boolean        // 是否闰月
  },
  solarDate: string,            // 公历日期 (YYYY-MM-DD格式)
  repeatType: 'yearly' | 'once', // 重复规则
  reminderEnabled: boolean,     // 是否启用提醒
  createdAt: string,            // 创建时间
  updatedAt: string              // 更新时间
}
```

## 核心算法

### 农历转公历

1. 使用 lunar-javascript 库创建农历日期对象
2. 调用 `.getSolar()` 方法转换为公历日期
3. 提取年月日用于计算倒计时

### 倒计时计算

1. 获取当前日期
2. 如果是农历，计算当年对应的公历日期
3. 计算目标日期与当前日期的天数差
4. 处理已过日期和"每年重复"的情况

### 消息提醒流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant App as 小程序
    participant WeChat as 微信
    
    User->>App: 点击启用提醒
    App->>WeChat: 请求订阅消息授权
    WeChat-->>User: 弹出授权框
    User->>WeChat: 授权/拒绝
    WeChat-->>App: 返回授权结果
    
    Note over App: 保存授权状态
    
    Alt 纪念日当天
        App->>WeChat: 发送订阅消息
        WeChat-->>User: 推送提醒
    End
```

## 文件结构

```
anniversary-reminder/
├── app.js                 # 小程序入口
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── project.config.json    # 项目配置
├── utils/
│   ├── lunar.js           # 农历转换工具 (lunar-javascript)
│   ├── storage.js         # 本地存储封装
│   ├── reminder.js        # 订阅消息封装
│   └── dateCalculator.js  # 日期计算工具
├── pages/
│   ├── index/
│   │   ├── index.js
│   │   ├── index.wxml
│   │   ├── index.wxss
│   │   └── index.json
│   ├── add/
│   │   ├── add.js
│   │   ├── add.wxml
│   │   ├── add.wxss
│   │   └── add.json
│   └── edit/
│       ├── edit.js
│       ├── edit.wxml
│       ├── edit.wxss
│       └── edit.json
└── components/
    └── anniversary-card/
        ├── anniversary-card.js
        └── anniversary-card.wxml
```

## 微信消息订阅配置

### 所需权限

需要在 `app.json` 中声明：
```json
{
  "permission": {
    "subscribedMessage": {
      "desc": "纪念日当天接收提醒通知"
    }
  }
}
```

### 订阅消息模板

建议使用微信提供的订阅消息模板，例如：
- 生日祝福类模板
- 日期提醒类模板

## 注意事项

1. **用户隐私**: 尊重用户选择，不强制要求订阅消息授权
2. **农历闰月**: 闰月生日需要特殊处理，默认取闰月前或后的第一个符合日期
3. **时间精度**: 订阅消息可能存在延迟，不保证精确到分钟
4. **存储限制**: 本地存储有上限，建议定期清理过期数据
