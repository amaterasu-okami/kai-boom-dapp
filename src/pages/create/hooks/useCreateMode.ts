import { useState, useCallback } from 'react';

export type CreateMode = 'video' | 'shorts' | 'live' | 'post';

export interface CreateModeConfig {
  mode: CreateMode;
  maxDuration: number; // seconds
  defaultDuration: number; // seconds
  aspectRatio: number;
  quality: 'low' | 'medium' | 'high';
}

const modeConfigs: Record<CreateMode, CreateModeConfig> = {
  video: {
    mode: 'video',
    maxDuration: 300, // 5 minutes
    defaultDuration: 60, // 1 minute
    aspectRatio: 16 / 9,
    quality: 'high',
  },
  shorts: {
    mode: 'shorts',
    maxDuration: 60, // 1 minute
    defaultDuration: 15, // 15 seconds
    aspectRatio: 9 / 16,
    quality: 'medium',
  },
  live: {
    mode: 'live',
    maxDuration: 0, // unlimited
    defaultDuration: 0,
    aspectRatio: 16 / 9,
    quality: 'high',
  },
  post: {
    mode: 'post',
    maxDuration: 0, // no video
    defaultDuration: 0,
    aspectRatio: 1 / 1,
    quality: 'medium',
  },
};

export const useCreateMode = (initialMode: CreateMode = 'shorts') => {
  const [activeMode, setActiveMode] = useState<CreateMode>(initialMode);
  const [recordingTime, setRecordingTime] = useState(modeConfigs[initialMode].defaultDuration);

  const config = modeConfigs[activeMode];

  const switchMode = useCallback((mode: CreateMode) => {
    setActiveMode(mode);
    setRecordingTime(modeConfigs[mode].defaultDuration);
  }, []);

  const updateRecordingTime = useCallback((time: number) => {
    const maxTime = config.maxDuration;
    const clampedTime = maxTime > 0 ? Math.min(time, maxTime) : time;
    setRecordingTime(Math.max(clampedTime, 0));
  }, [config.maxDuration]);

  return {
    activeMode,
    recordingTime,
    config,
    switchMode,
    updateRecordingTime,
    setRecordingTime,
  };
};
