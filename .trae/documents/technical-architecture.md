## 1. 架构设计
```mermaid
graph TD
    A["前端层 (React + Three.js)"] --> B["业务逻辑层 (Zustand)"]
    B --> C["数据层 (Local Storage / Mock API)"]
    A --> D["外部服务层 (Mapbox / Leaflet)"]
```

## 2. 技术说明
- 前端框架: React@18 + tailwindcss@3 + vite
- 3D渲染引擎: three, @react-three/fiber, @react-three/drei
- 2D地图引擎: leaflet, react-leaflet (用于2D平面地图展示)
- 状态管理: zustand
- 动画库: framer-motion (用于UI和弹窗的平滑过渡)
- 图标库: lucide-react
- 初始化工具: vite-init

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页，包含全屏地图（3D/2D切换）和悬浮的控制面板及弹窗 |

## 4. API 定义 (如果存在后端)
本项目暂时采用纯前端实现，使用 Local Storage 模拟后端数据库，存储用户的评论和图片（Base64）。

```typescript
// 模拟的评论数据结构
interface Comment {
  id: string;
  mountainId: string;
  username: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
}

// 模拟的山峰数据结构
interface Mountain {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  altitude: number;
  coverImage: string;
}
```

## 5. 服务器架构图 (如果存在后端)
*纯前端应用，暂无服务器架构*

## 6. 数据模型 (适用时)
### 6.1 数据模型定义
```mermaid
erDiagram
    MOUNTAIN ||--o{ COMMENT : "has"
    MOUNTAIN {
        string id
        string name
        float lat
        float lng
        string coverImage
    }
    COMMENT {
        string id
        string mountainId
        string username
        string content
        string imageUrl
        number timestamp
    }
```

### 6.2 数据定义语言
*由于使用 Local Storage，暂无 SQL DDL，数据以 JSON 格式存储。*