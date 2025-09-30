import React from 'react';
import classNames from 'classnames';
import styles from './skeleton.less';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rectangular' | 'circular';
  animation?: 'pulse' | 'wave' | 'none';
  className?: string;
  style?: React.CSSProperties;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  variant = 'text',
  animation = 'pulse',
  className,
  style: customStyle,
}) => {
  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    ...customStyle,
  };

  return (
    <div
      className={classNames(
        styles.skeleton,
        styles[variant],
        styles[animation],
        className
      )}
      style={style}
    />
  );
};

// 預設的骨架屏組件
export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 1,
  className,
}) => (
  <div className={className}>
    {Array.from({ length: lines }, (_, index) => (
      <Skeleton
        key={index}
        height={16}
        width={index === lines - 1 ? '60%' : '100%'}
        style={{ marginBottom: index === lines - 1 ? 0 : 8 }}
      />
    ))}
  </div>
);

export const SkeletonAvatar: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className,
}) => (
  <Skeleton
    variant="circular"
    width={size}
    height={size}
    className={className}
  />
);

export const SkeletonButton: React.FC<{ width?: string | number; className?: string }> = ({
  width = 100,
  className,
}) => (
  <Skeleton
    variant="rectangular"
    width={width}
    height={36}
    className={className}
  />
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={classNames(styles.skeletonCard, className)}>
    <Skeleton variant="rectangular" height={200} />
    <div className={styles.skeletonCardContent}>
      <Skeleton height={24} width="80%" />
      <Skeleton height={16} width="60%" />
      <Skeleton height={16} width="40%" />
    </div>
  </div>
);

// 視頻列表骨架屏
export const VideoListSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className={styles.videoListSkeleton}>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={styles.videoItem}>
        <Skeleton variant="rectangular" height={200} />
        <div className={styles.videoInfo}>
          <div className={styles.videoMeta}>
            <SkeletonAvatar size={32} />
            <div className={styles.videoText}>
              <Skeleton height={16} width="70%" />
              <Skeleton height={14} width="50%" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

// 交易頁面骨架屏
export const TradingSkeleton: React.FC = () => (
  <div className={styles.tradingSkeleton}>
    {/* 頭部信息 */}
    <div className={styles.tradingHeader}>
      <Skeleton height={32} width="60%" />
      <Skeleton height={24} width="40%" />
    </div>

    {/* 圖表區域 */}
    <div className={styles.chartArea}>
      <Skeleton variant="rectangular" height={300} />
    </div>

    {/* 交易控制 */}
    <div className={styles.tradingControls}>
      <div className={styles.controlRow}>
        <Skeleton height={40} width="48%" />
        <Skeleton height={40} width="48%" />
      </div>
      <Skeleton height={50} width="100%" />
    </div>

    {/* 交易記錄 */}
    <div className={styles.tradingHistory}>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className={styles.historyItem}>
          <Skeleton height={16} width="30%" />
          <Skeleton height={16} width="25%" />
          <Skeleton height={16} width="20%" />
          <Skeleton height={16} width="25%" />
        </div>
      ))}
    </div>
  </div>
);

// 用戶資料骨架屏
export const ProfileSkeleton: React.FC = () => (
  <div className={styles.profileSkeleton}>
    <div className={styles.profileHeader}>
      <SkeletonAvatar size={80} />
      <div className={styles.profileInfo}>
        <Skeleton height={24} width="60%" />
        <Skeleton height={16} width="40%" />
        <Skeleton height={16} width="50%" />
      </div>
    </div>

    <div className={styles.profileStats}>
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className={styles.statItem}>
          <Skeleton height={32} width="80%" />
          <Skeleton height={16} width="60%" />
        </div>
      ))}
    </div>

    <div className={styles.profileTabs}>
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} height={40} width="30%" />
      ))}
    </div>
  </div>
);

// 創建頁面骨架屏
export const CreateSkeleton: React.FC = () => (
  <div className={styles.createSkeleton}>
    <div className={styles.createHeader}>
      <Skeleton height={24} width="40%" />
    </div>

    <div className={styles.createCamera}>
      <Skeleton variant="rectangular" height={400} />
      <div className={styles.createControls}>
        <Skeleton variant="circular" width={60} height={60} />
        <Skeleton variant="circular" width={80} height={80} />
        <Skeleton variant="circular" width={60} height={60} />
      </div>
    </div>

    <div className={styles.createModes}>
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} height={36} width="20%" />
      ))}
    </div>
  </div>
);

export default Skeleton;
