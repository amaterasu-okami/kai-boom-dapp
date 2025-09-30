import React from 'react';
import { MdMusicNote, MdPhoto, MdFlashOn, MdFlashOff, MdCameraswitch } from 'react-icons/md';
import classNames from 'classnames';
import styles from './recordingControls.less';

interface RecordingControlsProps {
  isRecording: boolean;
  flashEnabled: boolean;
  currentTime: number;
  maxTime: number;
  onRecord: () => void;
  onFlashToggle: () => void;
  onCameraSwitch: () => void;
  onSelectFile: () => void;
  onSelectMusic?: () => void;
  disabled?: boolean;
}

const RecordingControls: React.FC<RecordingControlsProps> = ({
  isRecording,
  flashEnabled,
  currentTime,
  maxTime,
  onRecord,
  onFlashToggle,
  onCameraSwitch,
  onSelectFile,
  onSelectMusic,
  disabled = false,
}) => {
  const progress = maxTime > 0 ? (currentTime / maxTime) * 100 : 0;
  const remainingTime = maxTime - currentTime;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.controls}>
      {/* 時間顯示 */}
      {maxTime > 0 && (
        <div className={styles.timeDisplay}>
          <div className={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(maxTime)}
          </div>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* 頂部控制按鈕 */}
      <div className={styles.topControls}>
        <button
          type="button"
          className={styles.controlButton}
          onClick={onFlashToggle}
          disabled={disabled}
          aria-label="切換閃光燈"
        >
          {flashEnabled ? <MdFlashOn size={24} /> : <MdFlashOff size={24} />}
        </button>

        <button
          type="button"
          className={styles.controlButton}
          onClick={onCameraSwitch}
          disabled={disabled}
          aria-label="切換攝像頭"
        >
          <MdCameraswitch size={24} />
        </button>
      </div>

      {/* 底部控制按鈕 */}
      <div className={styles.bottomControls}>
        {onSelectMusic && (
          <button
            type="button"
            className={styles.sideButton}
            onClick={onSelectMusic}
            disabled={disabled || isRecording}
            aria-label="選擇音樂"
          >
            <MdMusicNote size={24} />
          </button>
        )}

        {/* 錄製按鈕 */}
        <button
          type="button"
          className={classNames(styles.recordButton, {
            [styles.recording]: isRecording,
            [styles.disabled]: disabled,
          })}
          onClick={onRecord}
          disabled={disabled}
          aria-label={isRecording ? '停止錄製' : '開始錄製'}
        >
          <div className={styles.recordButtonInner} />
        </button>

        <button
          type="button"
          className={styles.sideButton}
          onClick={onSelectFile}
          disabled={disabled || isRecording}
          aria-label="選擇文件"
        >
          <MdPhoto size={24} />
        </button>
      </div>

      {/* 剩餘時間警告 */}
      {isRecording && remainingTime <= 10 && remainingTime > 0 && (
        <div className={styles.warningMessage}>
          剩餘 {remainingTime} 秒
        </div>
      )}
    </div>
  );
};

export default React.memo(RecordingControls);
