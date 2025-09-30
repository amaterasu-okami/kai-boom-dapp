import React from 'react';
import { Drawer, message } from 'antd';
import { useIntl } from '@umijs/max';
import { IoClose } from 'react-icons/io5';
import { 
  FaTwitter, 
  FaTelegram,
  FaDownload,
  FaLink
} from 'react-icons/fa6';
import { VideoTypes } from '@/types/video';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  video: VideoTypes.Video;
}

interface ShareOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ open, onClose, video }) => {
  const intl = useIntl();

  // 生成视频分享链接
  const shareUrl = `${window.location.origin}/video/id?id=${video.id}`;
  const shareText = `Check out this amazing video by @${video.kolDid || video.kolName}: ${video.title}`;

  // 复制链接到剪贴板
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      message.success(intl.formatMessage({
        id: 'component.shareModal.copySuccess',
        defaultMessage: 'Link copied to clipboard!'
      }));
      onClose();
    } catch (error) {
      message.error(intl.formatMessage({
        id: 'component.shareModal.copyError',
        defaultMessage: 'Failed to copy link'
      }));
    }
  };

  // 分享到 Telegram
  const handleShareTelegram = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(telegramUrl, '_blank');
    onClose();
  };

  // 分享到 Twitter/X
  const handleShareTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
    onClose();
  };

  // 下载视频（保存本地）
  const handleDownloadVideo = () => {
    const link = document.createElement('a');
    link.href = video.url;
    link.download = `${video.kolDid || video.kolName}_${video.id}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    message.success(intl.formatMessage({
      id: 'component.shareModal.downloadStarted',
      defaultMessage: 'Download started'
    }));
    onClose();
  };

  const shareOptions: ShareOption[] = [
    {
      id: 'telegram',
      label: 'telegram',
      icon: <FaTelegram size={32} />,
      action: handleShareTelegram,
    },
    {
      id: 'link',
      label: intl.formatMessage({
        id: 'component.shareModal.linkOption',
        defaultMessage: '链接'
      }),
      icon: <FaLink size={32} />,
      action: handleCopyLink,
    },
    {
      id: 'twitter',
      label: 'Twitter',
      icon: <FaTwitter size={32} />,
      action: handleShareTwitter,
    },
    {
      id: 'download',
      label: intl.formatMessage({
        id: 'component.shareModal.saveLocal',
        defaultMessage: '保存本地'
      }),
      icon: <FaDownload size={32} />,
      action: handleDownloadVideo,
    }
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      closable={false}
      height="auto"
      styles={{
        body: {
          backgroundColor: '#1a1a1a',
          padding: 0,
          borderTopLeftRadius: '16px',
          borderTopRightRadius: '16px',
        },
        mask: {
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(4px)',
        },
      }}
    >
      <div className="w-full max-w-screen-sm mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-safe">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h3 className="text-white text-lg sm:text-xl font-medium">
            {intl.formatMessage({
              id: 'component.shareModal.shareToTitle',
              defaultMessage: '分享给'
            })}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white transition-colors rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800"
            aria-label="关闭"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Share Options Grid */}
        <div className="grid grid-cols-4 gap-4 sm:gap-6 justify-items-center px-2">
          {shareOptions.map((option) => (
            <div 
              key={option.id}
              className="flex flex-col items-center w-full max-w-[72px]"
            >
              <button
                onClick={option.action}
                className="w-14 h-14 sm:w-16 sm:h-16 min-w-[44px] min-h-[44px] rounded-full bg-gray-700/80 hover:bg-gray-600/80 active:bg-gray-500/80 flex items-center justify-center transition-all duration-200 active:scale-95 backdrop-blur-sm border border-gray-600/30 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 select-none"
                aria-label={option.label}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                <div className="text-white flex items-center justify-center">
                  {option.icon}
                </div>
              </button>
              <span className="text-white text-xs sm:text-sm font-normal mt-2 sm:mt-3 text-center leading-tight px-1 select-none">
                {option.label}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom spacing for safe area */}
        <div className="h-4 sm:h-6"></div>
      </div>
    </Drawer>
  );
};

export default ShareModal; 