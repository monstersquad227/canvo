# Canvo

一个开源的画布平台，用户可接入自己的模型

## 功能

+ 创建画布
    + 添加节点
        + 文字节点
        + 图片节点
        + 视频节点

## 技术栈

+ **React 18 + Vite 5 + TypeScript**
+ **@xyflow/react**（XYFlow）作为核心画布引擎
+ **react-router-dom** 路由
+ **idb**（IndexedDB）本地持久化：画布数据 + 图片/视频二进制

## 快速开始

```bash
npm install
npm run dev      # 开发服务器
npm run build    # 生产构建
```

## 目录结构

```
src/
├── db.ts              # IndexedDB 持久化层（画布 / 资源）
├── types.ts           # 类型定义
├── hooks.ts           # useAssetUrl 等资源加载
├── pages/
│   ├── Home.tsx       # 首页：画布管理（查看 / 新建 / 重命名 / 删除 / 进入）
│   └── Editor.tsx     # 画布编辑器：拖拽 / 缩放 / 平移 + 节点增删改
├── nodes/             # 文字 / 图片 / 视频自定义节点
└── components/        # 工具栏等
```

> 画布数据（含图片、视频）默认保存在浏览器本地 IndexedDB，刷新不丢失。
