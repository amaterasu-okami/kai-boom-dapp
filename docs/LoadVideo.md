# LoadVideo 组件文档

## 概述

`LoadVideo` 是一个功能丰富的视频加载和播放组件，设计用于优化视频内容的加载体验。它提供了缓存机制、预加载策略、错误回退处理、播放控制等功能，并支持移动端优化。

## 特性

- 🎥 **智能视频加载**：支持渐进式加载和预加载策略
- 💾 **内置缓存机制**：利用 `mediaCache` 服务优化重复加载性能
- 🔄 **错误回退**：当主视频加载失败时，自动尝试备用视频源
- 🎛️ **播放控制**：提供完整的视频播放控制接口
- 📱 **移动端优化**：针对移动设备进行特殊优化
- ⚡ **性能监控**：集成视频性能监控功能
- 🎯 **Ref 支持**：通过 `forwardRef` 暴露视频控制方法

## 安装

```tsx
import { LoadVideo } from '@/components';
// 或
import LoadVideo from '@/components/loadVideo';
```

## 基本用法

```tsx
import React from 'react';
import { LoadVideo } from '@/components';

function VideoExample() {
  return (
    <LoadVideo
      src="https://example.com/video.mp4"
      poster="https://example.com/poster.jpg"
      className="video-container"
    />
  );
}
```

## Props

| 属性名 | 类型 | 默认值 | 必填 | 描述 |
|--------|------|--------|------|------|
| `src` | `string` | - | ✅ | 视频源地址 |
| `fallbackSrc` | `string` | - | ❌ | 备用视频源地址，主视频加载失败时使用 |
| `poster` | `string` | - | ❌ | 视频封面图片地址 |
| `preload` | `'none' \| 'metadata' \| 'auto'` | `'metadata'` | ❌ | 预加载策略 |
| `autoPlay` | `boolean` | `false` | ❌ | 是否自动播放 |
| `loop` | `boolean` | `false` | ❌ | 是否循环播放 |
| `muted` | `boolean` | `false` | ❌ | 是否静音 |
| `controls` | `boolean` | `true` | ❌ | 是否显示播放控件 |
| `playsInline` | `boolean` | `true` | ❌ | 是否内联播放（移动端重要） |
| `enableCache` | `boolean` | `true` | ❌ | 是否启用缓存机制 |
| `enablePerformanceMonitor` | `boolean` | `true` | ❌ | 是否启用性能监控 |
| `onLoadStart` | `() => void` | - | ❌ | 开始加载时的回调 |
| `onLoadEnd` | `() => void` | - | ❌ | 加载完成时的回调 |
| `onError` | `(error: Event) => void` | - | ❌ | 加载错误时的回调 |
| `onPlay` | `() => void` | - | ❌ | 开始播放时的回调 |
| `onPause` | `() => void` | - | ❌ | 暂停播放时的回调 |
| `onEnded` | `() => void` | - | ❌ | 播放结束时的回调 |
| `className` | `string` | - | ❌ | 额外的 CSS 类名 |
| `style` | `React.CSSProperties` | - | ❌ | 内联样式 |

## Ref 方法

通过 `useRef` 可以获取组件实例并调用以下方法：

```tsx
import React, { useRef } from 'react';
import { LoadVideo, LoadVideoRef } from '@/components';

function VideoWithRef() {
  const videoRef = useRef<LoadVideoRef>(null);

  const handlePlay = () => {
    videoRef.current?.play();
  };

  const handlePause = () => {
    videoRef.current?.pause();
  };

  return (
    <>
      <LoadVideo
        ref={videoRef}
        src="https://example.com/video.mp4"
      />
      <button onClick={handlePlay}>播放</button>
      <button onClick={handlePause}>暂停</button>
    </>
  );
}
```

### 可用的 Ref 方法

| 方法名 | 参数 | 返回值 | 描述 |
|--------|------|--------|------|
| `play()` | - | `Promise<void>` | 播放视频 |
| `pause()` | - | `void` | 暂停视频 |
| `seek(time: number)` | `time: number` | `void` | 跳转到指定时间（秒） |
| `setVolume(volume: number)` | `volume: number` | `void` | 设置音量（0-1） |
| `setMuted(muted: boolean)` | `muted: boolean` | `void` | 设置静音状态 |
| `setPlaybackRate(rate: number)` | `rate: number` | `void` | 设置播放速度 |
| `getCurrentTime()` | - | `number` | 获取当前播放时间 |
| `getDuration()` | - | `number` | 获取视频总时长 |
| `getVolume()` | - | `number` | 获取当前音量 |
| `isMuted()` | - | `boolean` | 获取静音状态 |
| `isPaused()` | - | `boolean` | 获取暂停状态 |
| `isEnded()` | - | `boolean` | 获取播放结束状态 |
| `getVideoElement()` | - | `HTMLVideoElement \| null` | 获取原生视频元素 |

## 高级用法

### 缓存控制

```tsx
import React from 'react';
import { LoadVideo } from '@/components';

function CachedVideo() {
  return (
    <LoadVideo
      src="https://example.com/large-video.mp4"
      enableCache={true}
      onLoadStart={() => console.log('开始从缓存加载')}
      onLoadEnd={() => console.log('缓存加载完成')}
    />
  );
}
```

### 错误回退

```tsx
import React from 'react';
import { LoadVideo } from '@/components';

function VideoWithFallback() {
  return (
    <LoadVideo
      src="https://primary-cdn.com/video.mp4"
      fallbackSrc="https://backup-cdn.com/video.mp4"
      onError={(error) => console.log('主视频加载失败，尝试备用源', error)}
    />
  );
}
```

### 性能监控

```tsx
import React from 'react';
import { LoadVideo } from '@/components';

function MonitoredVideo() {
  return (
    <LoadVideo
      src="https://example.com/video.mp4"
      enablePerformanceMonitor={true}
      onLoadEnd={() => {
        // 性能监控数据将自动收集
        console.log('视频加载完成，性能数据已记录');
      }}
    />
  );
}
```

### 移动端优化

```tsx
import React from 'react';
import { LoadVideo } from '@/components';

function MobileOptimizedVideo() {
  return (
    <LoadVideo
      src="https://example.com/video.mp4"
      playsInline={true}  // 防止全屏播放
      preload="none"      // 移动端节省流量
      controls={true}     // 显示原生控件
      muted={true}        // 允许自动播放
      autoPlay={true}
    />
  );
}
```

## 样式定制

组件提供了多个 CSS 类名用于样式定制：

```less
// 组件根容器
.load-video-container {
  position: relative;
  width: 100%;
  height: 100%;
}

// 视频元素
.load-video-element {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

// 加载状态
.load-video-loading {
  opacity: 0.7;
}

// 错误状态
.load-video-error {
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

// 错误消息
.load-video-error-message {
  color: #999;
  font-size: 14px;
}
```

### 自定义样式示例

```tsx
import React from 'react';
import { LoadVideo } from '@/components';
import './custom-video.less';

function CustomStyledVideo() {
  return (
    <LoadVideo
      src="https://example.com/video.mp4"
      className="my-custom-video"
      style={{
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}
    />
  );
}
```

## 最佳实践

### 1. 性能优化

- 为大视频文件启用缓存：`enableCache={true}`
- 根据场景选择合适的预加载策略：`preload`
- 移动端使用 `preload="none"` 节省流量

### 2. 用户体验

- 始终提供 `poster` 封面图片
- 为重要视频设置 `fallbackSrc` 备用源
- 移动端设置 `playsInline={true}` 避免全屏播放

### 3. 错误处理

- 监听 `onError` 事件处理加载失败
- 提供有意义的错误反馈给用户
- 考虑网络环境，合理设置超时时间

### 4. 无障碍访问

- 为视频提供适当的 `aria-label`
- 确保键盘导航可用
- 提供字幕支持（通过 `<track>` 元素）

## 技术实现

### 缓存机制

组件使用 `@/hooks/useMediaCache` 实现智能缓存：

1. 检查本地缓存是否存在
2. 如果存在，直接使用缓存版本
3. 如果不存在，下载并缓存视频文件
4. 支持缓存失效和清理策略

### 性能监控

集成 `@/hooks/useVideoPerformanceMonitor` 监控：

- 视频加载时间
- 播放流畅度
- 缓冲事件
- 错误率统计

### 移动端适配

- 使用 `playsInline` 属性避免全屏播放
- 优化触摸事件处理
- 适配不同屏幕尺寸和方向

## 故障排除

### 常见问题

**Q: 视频无法播放？**
A: 检查视频格式是否支持，确认网络连接，验证视频 URL 是否正确。

**Q: 移动端自动播放失败？**
A: 移动端需要设置 `muted={true}` 才能自动播放，这是浏览器安全策略。

**Q: 缓存不生效？**
A: 确认 `enableCache={true}` 且网络环境支持，检查浏览器存储配额。

**Q: 性能监控数据在哪里查看？**
A: 性能数据通过 `useVideoPerformanceMonitor` 收集，可在开发者工具控制台查看。

## 版本历史

- **v1.0.0**: 初始版本，支持基本的视频加载和播放功能
- **v1.1.0**: 添加缓存机制和错误回退功能
- **v1.2.0**: 集成性能监控和移动端优化
- **v1.3.0**: 添加 Ref 支持和完整的播放控制接口

## 相关组件

- [`LoadImage`](./LoadImage.md) - 图片加载组件
- [`VideoPlayer`](./VideoPlayer.md) - 视频播放器组件
- [`MediaCache`](./MEDIA_CACHE_README.md) - 媒体缓存服务

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个组件。在贡献代码前，请确保：

1. 运行测试套件：`npm run test`
2. 检查代码风格：`npm run lint`
3. 更新相关文档

## 许可证

此组件遵循项目的整体许可证。
