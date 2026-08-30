# Copaw Demo

面向家庭成员的多人宠物照护协作 App 交互 Demo。当前版本使用本地模拟数据，重点用于验证产品结构、核心任务流程、AI 入口和家庭 Plus 付费逻辑。

## 已实现

- 今日照护进度、宠物筛选和任务列表
- 原创 Copaw 宠物吉祥物与奶油色可爱视觉
- 可点击的宠物今日心情记录
- 领取任务、完成任务与家庭同步反馈
- 领取、开始、完成和提醒组成的家庭照护接力
- 喂食、饮水、排便和体重的一键生活记录
- 家庭动态流与 Copaw 宠物口吻今日小故事
- 手动创建照护任务
- AI 自然语言解析任务和安全确认
- AI 扫描疫苗资料并写入健康档案
- AI 照护周报展开演示
- 照护日历和每日任务时间线
- 健康时间线、个体基线异常提示和就诊资料包
- 家庭、宠物及成员管理页面
- 限时宠物保姆模式、用品库存与家庭账本
- 智能喂食器和饮水机数据同步演示
- 第三只宠物触发 Family Plus
- Family Plus 试用和解锁后的添加宠物流程

## 运行

```bash
npm run web
```

也可以运行 `npm start`，然后使用 Expo Go 扫描终端中的二维码在手机上预览。

## 验证

```bash
npm run typecheck
npm run export:web
```

## 下一阶段

接入 Firebase Authentication、Firestore、Storage 和消息推送；把当前本地状态替换为家庭级实时数据，并接入正式 AI 服务与 StoreKit / Google Play Billing。
