import { useRef, useCallback, useState } from 'react';
import { message } from 'antd';
import { useIntl } from '@umijs/max';
import { DEBUG } from '@/constants/env';

export type CameraFacing = 'user' | 'environment';

export interface UseMediaRecorderOptions {
  onRecordingComplete?: (blob: Blob, url: string) => void;
  maxRecordingTime?: number;
  cameraFacing?: CameraFacing;
}

export const useMediaRecorder = (options: UseMediaRecorderOptions = {}) => {
  const intl = useIntl();
  const {
    onRecordingComplete,
    maxRecordingTime = 60,
    cameraFacing = 'user'
  } = options;

  const [isRecording, setIsRecording] = useState(false);
  const [isStreamReady, setIsStreamReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [flashEnabled, setFlashEnabled] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 初始化攝像頭
  const initializeCamera = useCallback(async () => {
    try {
      // 停止現有流
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: cameraFacing,
          width: { ideal: 720 },
          height: { ideal: 1280 },
        },
        audio: true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStreamReady(true);
        };
      }

      // 設置 MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);

        DEBUG && console.log('📹 [RECORDER] 錄製完成，創建 blob URL:', url);
        DEBUG && console.log('📹 [RECORDER] Blob 大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');

        onRecordingComplete?.(blob, url);
        recordedChunksRef.current = [];
      };

      mediaRecorderRef.current = mediaRecorder;

    } catch (error) {
      console.error('初始化攝像頭失敗:', error);
      setIsStreamReady(false);

      message.error(intl.formatMessage({
        id: 'create.error.cameraInitFailed',
        defaultMessage: '攝像頭初始化失敗'
      }));
    }
  }, [cameraFacing, onRecordingComplete, intl]);

  // 開始計時器
  const startTimer = useCallback(() => {
    setCurrentTime(0);
    timerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        if (newTime >= maxRecordingTime) {
          stopRecording();
          return maxRecordingTime;
        }
        return newTime;
      });
    }, 1000);
  }, [maxRecordingTime]);

  // 停止計時器
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCurrentTime(0);
  }, []);

  // 開始錄製
  const startRecording = useCallback(() => {
    if (!mediaRecorderRef.current) {
      message.error(intl.formatMessage({
        id: 'create.error.recorderNotReady',
        defaultMessage: '錄製器未準備好'
      }));
      return;
    }

    try {
      mediaRecorderRef.current.start();
      setIsRecording(true);
      startTimer();

      message.success(intl.formatMessage({
        id: 'page.create.recording.start',
        defaultMessage: '開始錄製'
      }));
    } catch (error) {
      console.error('開始錄製失敗:', error);
      message.error(intl.formatMessage({
        id: 'create.error.startRecordingFailed',
        defaultMessage: '開始錄製失敗'
      }));
    }
  }, [intl, startTimer]);

  // 停止錄製
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        stopTimer();

        message.success(intl.formatMessage({
          id: 'page.create.recording.stop',
          defaultMessage: '錄製完成'
        }));
      } catch (error) {
        console.error('停止錄製失敗:', error);
        message.error(intl.formatMessage({
          id: 'create.error.stopRecordingFailed',
          defaultMessage: '停止錄製失敗'
        }));
      }
    }
  }, [isRecording, stopTimer, intl]);

  // 切換錄製狀態
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  // 切換閃光燈
  const toggleFlash = useCallback(async () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      const capabilities = videoTrack.getCapabilities() as any;

      if ('torch' in capabilities) {
        try {
          await videoTrack.applyConstraints({
            advanced: [{ torch: !flashEnabled } as any]
          });
          setFlashEnabled(!flashEnabled);
        } catch (error) {
          console.error('切換閃光燈失敗:', error);
          message.error(intl.formatMessage({
            id: 'create.error.flashToggleFailed',
            defaultMessage: '閃光燈切換失敗'
          }));
        }
      } else {
        message.warning(intl.formatMessage({
          id: 'create.warning.flashNotSupported',
          defaultMessage: '此設備不支持閃光燈'
        }));
      }
    }
  }, [flashEnabled, intl]);

  // 切換攝像頭
  const switchCamera = useCallback(() => {
    const newFacing = cameraFacing === 'user' ? 'environment' : 'user';
    initializeCamera();
  }, [cameraFacing, initializeCamera]);

  // 清理資源
  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    stopTimer();
    setIsStreamReady(false);
    setIsRecording(false);
  }, [stopTimer]);

  return {
    // State
    isRecording,
    isStreamReady,
    currentTime,
    flashEnabled,
    maxRecordingTime,

    // Refs
    videoRef,

    // Actions
    initializeCamera,
    startRecording,
    stopRecording,
    toggleRecording,
    toggleFlash,
    switchCamera,
    cleanup,

    // Progress
    progress: (currentTime / maxRecordingTime) * 100,
    remainingTime: maxRecordingTime - currentTime,
  };
};
