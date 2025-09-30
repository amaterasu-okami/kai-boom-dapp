import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { throttle } from '@/utils/debugUtils';
import classNames from 'classnames';

interface VirtualScrollItem {
  id: string | number;
  height?: number;
}

interface VirtualScrollProps<T extends VirtualScrollItem> {
  items: T[];
  itemHeight: number | ((item: T, index: number) => number);
  containerHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  overscan?: number; // 额外渲染的项目数量
  className?: string;
  onScroll?: (scrollTop: number, scrollLeft: number) => void;
  estimatedItemHeight?: number; // 用于动态高度时的估算
}

function VirtualScroll<T extends VirtualScrollItem>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 3,
  className,
  onScroll,
  estimatedItemHeight = 50
}: VirtualScrollProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const scrollElementRef = useRef<HTMLDivElement>(null);
  const heightCache = useRef<Map<number, number>>(new Map());

  // 计算项目高度
  const getItemHeight = useCallback((item: T, index: number): number => {
    if (typeof itemHeight === 'function') {
      const cached = heightCache.current.get(index);
      if (cached !== undefined) {
        return cached;
      }
      const height = itemHeight(item, index);
      heightCache.current.set(index, height);
      return height;
    }
    return itemHeight;
  }, [itemHeight]);

  // 计算总高度
  const totalHeight = useMemo(() => {
    if (typeof itemHeight === 'number') {
      return items.length * itemHeight;
    }

    return items.reduce((total, item, index) => {
      return total + getItemHeight(item, index);
    }, 0);
  }, [items, getItemHeight]);

  // 计算可见范围
  const visibleRange = useMemo(() => {
    if (typeof itemHeight === 'number') {
      const start = Math.floor(scrollTop / itemHeight);
      const end = Math.min(
        items.length - 1,
        Math.ceil((scrollTop + containerHeight) / itemHeight)
      );

      return {
        start: Math.max(0, start - overscan),
        end: Math.min(items.length - 1, end + overscan)
      };
    }

    // 动态高度的计算
    let accumulatedHeight = 0;
    let start = 0;
    let end = items.length - 1;

    // 找到开始位置
    for (let i = 0; i < items.length; i++) {
      const height = getItemHeight(items[i], i);
      if (accumulatedHeight + height > scrollTop) {
        start = Math.max(0, i - overscan);
        break;
      }
      accumulatedHeight += height;
    }

    // 找到结束位置
    accumulatedHeight = 0;
    for (let i = 0; i < items.length; i++) {
      const height = getItemHeight(items[i], i);
      accumulatedHeight += height;
      if (accumulatedHeight > scrollTop + containerHeight) {
        end = Math.min(items.length - 1, i + overscan);
        break;
      }
    }

    return { start, end };
  }, [scrollTop, containerHeight, items, getItemHeight, overscan]);

  // 计算偏移量
  const offsetY = useMemo(() => {
    if (typeof itemHeight === 'number') {
      return visibleRange.start * itemHeight;
    }

    let offset = 0;
    for (let i = 0; i < visibleRange.start; i++) {
      offset += getItemHeight(items[i], i);
    }
    return offset;
  }, [visibleRange.start, items, getItemHeight]);

  // 滚动处理
  const handleScroll = useCallback(
    throttle((e: React.UIEvent<HTMLDivElement>) => {
      const scrollTop = e.currentTarget.scrollTop;
      const scrollLeft = e.currentTarget.scrollLeft;
      setScrollTop(scrollTop);
      onScroll?.(scrollTop, scrollLeft);
    }, 16), // 60fps
    [onScroll]
  );

  // 可见项目
  const visibleItems = useMemo(() => {
    const items_ = [];
    for (let i = visibleRange.start; i <= visibleRange.end; i++) {
      if (items[i]) {
        items_.push({
          index: i,
          item: items[i]
        });
      }
    }
    return items_;
  }, [items, visibleRange]);

  // 滚动到指定项目
  const scrollToItem = useCallback((index: number, align: 'start' | 'center' | 'end' = 'start') => {
    if (!scrollElementRef.current) return;

    let targetScrollTop = 0;

    if (typeof itemHeight === 'number') {
      targetScrollTop = index * itemHeight;
    } else {
      for (let i = 0; i < index; i++) {
        targetScrollTop += getItemHeight(items[i], i);
      }
    }

    // 根据对齐方式调整
    if (align === 'center') {
      const itemHeight_ = getItemHeight(items[index], index);
      targetScrollTop -= (containerHeight - itemHeight_) / 2;
    } else if (align === 'end') {
      const itemHeight_ = getItemHeight(items[index], index);
      targetScrollTop -= containerHeight - itemHeight_;
    }

    scrollElementRef.current.scrollTop = Math.max(0, targetScrollTop);
  }, [items, containerHeight, getItemHeight]);

  return (
    <div
      ref={scrollElementRef}
      className={classNames('overflow-auto', className)}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      {/* 总高度容器 */}
      <div style={{ height: totalHeight, position: 'relative' }}>
        {/* 可见项目容器 */}
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: 'relative'
          }}
        >
          {visibleItems.map(({ item, index }) => (
            <div key={item.id} data-index={index}>
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default React.memo(VirtualScroll) as typeof VirtualScroll;
