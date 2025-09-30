import { IoSearch, IoWalletOutline, IoNotificationsOutline, IoMenuOutline } from 'react-icons/io5';
import { HeaderButton, TabHeaderProps } from './index';

export type PresetTabsType = {
  key: string;
  label: string;
  badge?: {
    text?: string;
    className?: string;
  };
}

// 預設的左側按鈕配置
export const presetLeftButtons = {
  search: (onClick?: () => void): HeaderButton => ({
    icon: IoSearch,
    onClick,
    className: '',
  }),

  menu: (onClick?: () => void): HeaderButton => ({
    icon: IoMenuOutline,
    onClick,
    className: '',
  }),
};

// 預設的右側按鈕配置
export const presetRightButtons = {
  wallet: (onClick?: () => void): HeaderButton => ({
    icon: IoWalletOutline,
    onClick,
    className: '',
  }),

  notification: (onClick?: () => void, badgeCount?: number): HeaderButton => ({
    icon: IoNotificationsOutline,
    onClick,
    className: '',
    badge: badgeCount && badgeCount > 0 ? {
      text: badgeCount > 99 ? '99+' : badgeCount.toString(),
      className: 'bg-red-500 text-white text-[10px]',
    } : undefined,
  }),
};

// 常用的標籤配置
export const presetTabs: {
  videoTabs: PresetTabsType[];
  profileTabs: PresetTabsType[];
} = {
  // 視頻頁面的標籤配置
  videoTabs: [
    {
      key: 'short',
      label: 'SHO&T',
    },
    // {
    //   key: 'drama',
    //   label: 'DRA&MA',
    //   badge: {
    //     text: 'live',
    //     className: 'bg-red-500 text-white text-[10px]',
    //   },
    // },
  ],

  profileTabs: [
    {
      key: 'videos',
      label: 'Videos',
    },
    {
      key: 'likes',
      label: 'Likes',
    },
    {
      key: 'transactions',
      label: 'Transactions',
    },
  ],
};

// 預設的 TabHeader 配置組合
export const presetConfigs = {
  // 視頻頁面：透明背景 + 遮罩 + 固定頂部
  videoPage: {
    background: 'transparent' as const,
    fixed: true,
    showOverlay: true,
    showSafeArea: true,
    zIndex: 50,
  },

  // 列表頁面：固體背景 + 正常佈局
  listPage: {
    background: 'solid' as const,
    fixed: false,
    showOverlay: false,
    showSafeArea: true,
    zIndex: 10,
  },

  // 模糊背景：半透明 + 模糊效果
  blurOverlay: {
    background: 'blur' as const,
    fixed: true,
    showOverlay: false,
    showSafeArea: true,
    zIndex: 40,
  },
} satisfies Record<string, Partial<TabHeaderProps>>;