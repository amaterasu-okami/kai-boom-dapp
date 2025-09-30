import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useIntl, history } from '@umijs/max';
import { message } from 'antd';
import classNames from 'classnames';
import {
  MdClose,
  MdMusicNote,
  MdPhoto,
  MdFlashOn,
  MdFlashOff,
  MdCameraswitch
} from 'react-icons/md';
import { DEBUG } from '@/constants/env';
import { VIDEO_RECORDED_SIZE, VIDEO_RECORDED_TYPE, VIDEO_RECORDED_URL } from '@/constants/stroage';

// 創建模式類型
type CreateMode = 'video' | 'shorts' | 'live' | 'post';
type CameraFacing = 'user' | 'environment';

const CreatePage: React.FC = () => {
  const intl = useIntl();
  const [activeMode, setActiveMode] = useState<CreateMode>('shorts');
  const [isRecording, setIsRecording] = useState(false);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [recordingTime, setRecordingTime] = useState(15);
  const [currentTime, setCurrentTime] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<CameraFacing>('user');
  const [isStreamReady, setIsStreamReady] = useState(false);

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
        videoRef.current.play();
        setIsStreamReady(true);
      }

      // 設置 MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        };
      };

      mediaRecorder.onstop = () => {
        handleRecordingComplete();
      };

    } catch (error) {
      DEBUG && console.error('📷 攝像頭初始化失敗:', error);
      message.error(intl.formatMessage({
        id: 'page.create.camera.error',
        defaultMessage: 'Unable to access camera, please check permissions',
      }));
    }
  }, [cameraFacing, intl]);

  // 組件掛載時初始化攝像頭
  useEffect(() => {
    initializeCamera();

    return () => {
      // 清理資源
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      };

      if (timerRef.current) {
        clearInterval(timerRef.current);
      };
    };
  }, [initializeCamera]);

  // 處理錄製完成
  const handleRecordingComplete = useCallback(() => {
    const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);

    DEBUG && console.log('📹 [CREATE] 录制完成，创建blob URL:', url);
    DEBUG && console.log('📹 [CREATE] Blob大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');

    // 将blob URL存储到sessionStorage，确保跨页面传递
    sessionStorage.setItem(VIDEO_RECORDED_URL, url);
    sessionStorage.setItem(VIDEO_RECORDED_SIZE, blob.size.toString());
    sessionStorage.setItem(VIDEO_RECORDED_TYPE, blob.type);

    // 跳轉到發布頁面
    history.push('/create/info?source=record');

    // 重置錄製數據
    recordedChunksRef.current = [];
  }, []);

  // 停止計時器
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCurrentTime(0);
  }, []);

  // 自動停止錄製
  const stopRecordingAuto = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        stopTimer();
        console.log('自動停止錄製');
        
        message.success(intl.formatMessage({
          id: 'page.create.recording.autoStop',
          defaultMessage: '錄製時間已到，自動停止'
        }));
      } catch (error) {
        console.error('自動停止錄製失敗:', error);
      }
    }
  }, [isRecording, stopTimer, intl]);

  // 開始錄製計時器
  const startTimer = useCallback(() => {
    setCurrentTime(0);
    timerRef.current = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        if (newTime >= recordingTime) {
          stopRecordingAuto(); // 自動停止錄製
          return recordingTime;
        }
        return newTime;
      });
    }, 1000);
  }, [recordingTime, stopRecordingAuto]);

  const handleClose = () => {
    // 停止錄製和攝像頭
    if (isRecording) {
      setIsRecording(false);
      mediaRecorderRef.current?.stop();
      stopTimer();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    window.history.back();
  };

  const handleAddSound = () => {
    console.log('添加音樂');
    // 可以打開音樂選擇彈窗
  };

  const handleAddPhoto = () => {
    console.log('添加照片');
    // 可以打開相冊選擇
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        console.log('選擇的照片:', file);
        // 處理照片邏輯
      }
    };
    input.click();
  };

  const handleRecord = useCallback(() => {
    if (!mediaRecorderRef.current) {
      message.error(intl.formatMessage({
        id: 'create.error.recorderNotReady',
        defaultMessage: 'Recorder not ready'
      }));
      return;
    }

    if (!isRecording) {
      // 開始錄製
      try {
        mediaRecorderRef.current.start();
        setIsRecording(true);
        startTimer();
        console.log('開始錄製');

        message.success(intl.formatMessage({
          id: 'page.create.recording.start',
          defaultMessage: '開始錄製'
        }));
      } catch (error) {
        console.error('開始錄製失敗:', error);
        message.error(intl.formatMessage({
          id: 'create.error.startRecordingFailed',
          defaultMessage: 'Failed to start recording'
        }));
      }
    } else {
      // 停止錄製
      try {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        stopTimer();
        console.log('停止錄製');

        message.success(intl.formatMessage({
          id: 'page.create.recording.stop',
          defaultMessage: '錄製完成'
        }));
      } catch (error) {
        console.error('停止錄製失敗:', error);
        message.error(intl.formatMessage({
          id: 'create.error.stopRecordingFailed',
          defaultMessage: 'Failed to stop recording'
        }));
      }
    }
  }, [isRecording, startTimer, stopTimer, intl]);

  const handleFlashToggle = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack && 'torch' in videoTrack.getCapabilities()) {
        videoTrack.applyConstraints({
          advanced: [{ torch: !flashEnabled } as any]
        }).then(() => {
          setFlashEnabled(!flashEnabled);
        }).catch((error) => {
          console.error('閃光燈控制失敗:', error);
          message.error(intl.formatMessage({
            id: 'create.error.flashNotSupported',
            defaultMessage: 'Flash control not supported on this device'
          }));
        });
      } else {
        message.error(intl.formatMessage({
          id: 'create.error.flashNotSupported',
          defaultMessage: 'Flash control not supported on this device'
        }));
      }
    }
  };

  const handleCameraSwitch = () => {
    const newFacing = cameraFacing === 'user' ? 'environment' : 'user';
    setCameraFacing(newFacing);
    setIsStreamReady(false);
  };

  // 處理模式切換
  const handleModeChange = (mode: CreateMode) => {
    setActiveMode(mode);

    // 根據模式設置不同的錄製時長
    switch (mode) {
      case 'shorts':
        setRecordingTime(15);
        break;
      case 'video':
        setRecordingTime(60);
        break;
    }
  };

  const createModes: { key: CreateMode; label: string }[] = [
    {
      key: 'video', label:
        intl.formatMessage({
          id: 'page.create.video',
          defaultMessage: 'Video'
        })
    },
    {
      key: 'shorts', label:
        intl.formatMessage({
          id: 'page.create.shorts',
          defaultMessage: 'Shorts'
        })
    },
  ];

  return (
    <div className="h-svh w-full bg-black relative overflow-hidden">
      {/* 攝像頭預覽區域 */}
      <div className="absolute inset-0">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />

        {/* 加載狀態 */}
        {!isStreamReady && (
          <div className="absolute inset-0 bg-black flex items-center justify-center">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4" />
              <p>
                {intl.formatMessage({
                  id: 'page.create.initializingCamera',
                  defaultMessage: 'Initializing camera...'
                })}
              </p>
            </div>
          </div>
        )}

        {/* 錄製狀態指示器 */}
        {isRecording && (
          <div className="absolute top-25 left-1/2 transform -translate-x-1/2 bg-red-500 rounded-full px-4 py-2 flex items-center space-x-2">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
            <span className="text-white text-sm font-medium">
              {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')} / {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
            </span>
          </div>
        )}
      </div>

      {/* 頂部控制欄 */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-8 pb-4">
        <div className="flex items-center justify-between px-6">
          {/* 關閉按鈕 */}
          <button
            onClick={handleClose}
            className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm"
          >
            <MdClose className="text-white text-2xl" />
          </button>

          {/* 添加音樂按鈕 */}
          <button
            onClick={handleAddSound}
            className="flex items-center space-x-2 bg-black/50 backdrop-blur-sm rounded-full px-4 py-2"
            disabled={isRecording}
          >
            <MdMusicNote className="text-white text-xl" />
            <span className="text-white text-sm font-medium">
              {intl.formatMessage({
                id: 'page.create.addSound',
                defaultMessage: 'Add sound'
              })}
            </span>
          </button>

          {/* 錄製時間設置 */}
          <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
            <span className="text-white text-sm font-medium">
              {recordingTime}
            </span>
          </div>
        </div>
      </div>

      {/* 右側工具欄 */}
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20">
        <div className="flex flex-col space-y-6">
          {/* 閃光燈 */}
          <button
            onClick={handleFlashToggle}
            className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm"
            disabled={isRecording}
          >
            {flashEnabled ? (
              <MdFlashOn className="text-yellow-400 text-2xl" />
            ) : (
              <MdFlashOff className="text-white text-2xl" />
            )}
          </button>

          {/* 切換攝像頭 */}
          <button
            onClick={handleCameraSwitch}
            className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm"
            disabled={isRecording}
          >
            <MdCameraswitch className="text-white text-2xl" />
          </button>
        </div>
      </div>

      {/* 左下角添加照片 */}
      <div className="absolute bottom-32 left-6 z-20">
        <button
          onClick={handleAddPhoto}
          className="flex flex-col items-center space-y-2"
          disabled={isRecording}
        >
          <div className="w-16 h-16 bg-black/50 rounded-xl flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
            <MdPhoto className="text-white text-2xl" />
          </div>
          <span className="text-white text-xs font-medium">
            {intl.formatMessage({
              id: 'page.create.addPhoto',
              defaultMessage: 'add photo'
            })}
          </span>
        </button>
      </div>

      {/* 中間錄製按鈕 */}
      <div className="absolute bottom-23 left-1/2 transform -translate-x-1/2 z-20">
        <button
          onClick={handleRecord}
          className={classNames(
            "w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all duration-200",
            isRecording
              ? "bg-red-500 scale-110"
              : "bg-gradient-to-br from-purple-500 to-pink-500",
            !isStreamReady && "opacity-50 cursor-not-allowed"
          )}
          disabled={!isStreamReady}
        >
          {isRecording ? (
            <div className="w-6 h-6 bg-white rounded-sm"></div>
          ) : (
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full"></div>
          )}
        </button>
      </div>

      {/* 底部模式選擇 */}
      <div className="absolute bottom-0 left-0 right-0 z-20 pb-8">
        <div className="flex items-center justify-center">
          <div className="flex items-center bg-black/50 backdrop-blur-sm rounded-full px-2 py-2">
            {createModes.map((mode) => (
              <button
                key={mode.key}
                onClick={() => handleModeChange(mode.key)}
                className={classNames(
                  "px-6 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  activeMode === mode.key
                    ? "bg-white/20 text-white"
                    : "text-white/70",
                  isRecording && "cursor-not-allowed opacity-50"
                )}
                disabled={isRecording}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePage;