import React from 'react';
import { useIntl } from '@umijs/max';
import classNames from 'classnames';
import { CreateMode } from '../hooks/useCreateMode';
import styles from './modeSelector.less';

interface ModeSelectorProps {
  activeMode: CreateMode;
  onModeChange: (mode: CreateMode) => void;
  disabled?: boolean;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({
  activeMode,
  onModeChange,
  disabled = false,
}) => {
  const intl = useIntl();

  const modes: { key: CreateMode; labelId: string; defaultLabel: string }[] = [
    {
      key: 'video',
      labelId: 'create.mode.video',
      defaultLabel: '視頻',
    },
    {
      key: 'shorts',
      labelId: 'create.mode.shorts',
      defaultLabel: '短視頻',
    },
    {
      key: 'live',
      labelId: 'create.mode.live',
      defaultLabel: '直播',
    },
    {
      key: 'post',
      labelId: 'create.mode.post',
      defaultLabel: '動態',
    },
  ];

  return (
    <div className={styles.modeSelector}>
      {modes.map((mode) => (
        <button
          key={mode.key}
          type="button"
          className={classNames(styles.modeButton, {
            [styles.active]: activeMode === mode.key,
            [styles.disabled]: disabled,
          })}
          onClick={() => !disabled && onModeChange(mode.key)}
          disabled={disabled}
        >
          {intl.formatMessage({
            id: mode.labelId,
            defaultMessage: mode.defaultLabel,
          })}
        </button>
      ))}
    </div>
  );
};

export default React.memo(ModeSelector);
