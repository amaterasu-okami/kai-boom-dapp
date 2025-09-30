import { useLocalStorage } from '@/hooks/common';
import { debugLog } from '@/utils/debugUtils';
import { useCallback, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark' | 'auto';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface Theme {
  mode: ThemeMode;
  colors: ThemeColors;
  shadows: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

// 预定义主题
const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: '#8B00FF',
    secondary: '#6366F1',
    accent: '#F59E0B',
    background: '#FFFFFF',
    surface: '#F8FAFC',
    text: '#1F2937',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
  },
  radius: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem'
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '3rem'
  }
};

const darkTheme: Theme = {
  ...lightTheme,
  mode: 'dark',
  colors: {
    primary: '#A855F7',
    secondary: '#818CF8',
    accent: '#FBBF24',
    background: '#111827',
    surface: '#1F2937',
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    border: '#374151',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA'
  }
};

// 获取系统偏好的主题
const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// 应用 CSS 变量
const applyCSSVariables = (theme: Theme) => {
  const root = document.documentElement;

  // 应用颜色变量
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${key}`, value);
  });

  // 应用阴影变量
  Object.entries(theme.shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${key}`, value);
  });

  // 应用圆角变量
  Object.entries(theme.radius).forEach(([key, value]) => {
    root.style.setProperty(`--radius-${key}`, value);
  });

  // 应用间距变量
  Object.entries(theme.spacing).forEach(([key, value]) => {
    root.style.setProperty(`--spacing-${key}`, value);
  });

  debugLog('🎨 [THEME] Applied CSS variables for theme:', theme.mode);
};

// 主题管理 Hook
export const useTheme = () => {
  const [themeMode, setThemeMode] = useLocalStorage<ThemeMode>('theme-mode', 'auto');

  // 计算当前主题
  const getCurrentTheme = useCallback((): Theme => {
    let mode: 'light' | 'dark';

    if (themeMode === 'auto') {
      mode = getSystemTheme();
    } else {
      mode = themeMode;
    }

    return mode === 'dark' ? darkTheme : lightTheme;
  }, [themeMode]);

  // 切换主题
  const toggleTheme = useCallback(() => {
    const newMode: ThemeMode = themeMode === 'light' ? 'dark' : themeMode === 'dark' ? 'auto' : 'light';
    setThemeMode(newMode);
  }, [themeMode, setThemeMode]);

  // 设置特定主题
  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
  }, [setThemeMode]);

  // 监听系统主题变化
  useEffect(() => {
    if (themeMode !== 'auto') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const currentTheme = getCurrentTheme();
      applyCSSVariables(currentTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [themeMode, getCurrentTheme]);

  // 应用主题
  useEffect(() => {
    const currentTheme = getCurrentTheme();
    applyCSSVariables(currentTheme);

    // 设置 data-theme 属性用于 CSS 选择器
    document.documentElement.setAttribute('data-theme', currentTheme.mode);
  }, [getCurrentTheme]);

  return {
    theme: getCurrentTheme(),
    themeMode,
    setTheme,
    toggleTheme,
    isDark: getCurrentTheme().mode === 'dark',
    isLight: getCurrentTheme().mode === 'light',
    isAuto: themeMode === 'auto'
  };
};

// 主题配置提供者
export const themeConfig = {
  light: lightTheme,
  dark: darkTheme,

  // 自定义主题创建器
  createTheme: (baseTheme: Theme, overrides: Partial<Theme>): Theme => ({
    ...baseTheme,
    ...overrides,
    colors: { ...baseTheme.colors, ...overrides.colors },
    shadows: { ...baseTheme.shadows, ...overrides.shadows },
    radius: { ...baseTheme.radius, ...overrides.radius },
    spacing: { ...baseTheme.spacing, ...overrides.spacing }
  }),

  // 获取 CSS 变量值
  getCSSVariable: (variable: string): string => {
    return getComputedStyle(document.documentElement).getPropertyValue(`--${variable}`).trim();
  },

  // 检查是否支持暗色模式
  supportsDarkMode: (): boolean => {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
};
