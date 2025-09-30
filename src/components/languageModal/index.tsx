import React from 'react';
import { Drawer } from 'antd';
import { useIntl, setLocale, getLocale } from '@umijs/max';
import { MdClose } from 'react-icons/md';
import classNames from 'classnames';
import { LOCAL_LANGUAGE } from '@/constants/stroage';

interface LanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en-US', nativeName: '英文', englishName: 'English (language)' },
  { code: 'es-ES', nativeName: '西班牙语', englishName: 'Spanish language' },
  { code: 'de-DE', nativeName: '德语', englishName: 'German (language)' },
  { code: 'pt-BR', nativeName: '巴西语', englishName: 'Brazilian (language)' },
  { code: 'zh-TW', nativeName: '繁体中文', englishName: 'traditional Chinese' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'simplified Chinese' },
];

interface LanguageModalProps {
  open: boolean;
  onClose: () => void;
}

const LanguageModal: React.FC<LanguageModalProps> = ({ open, onClose }) => {
  const intl = useIntl();
  const currentLocale = getLocale() || 'en-US';

  const handleLanguageSelect = (languageCode: string) => {
    // Set locale without page refresh for smooth UX
    setLocale(languageCode, false);

    // Store in localStorage for persistence
    localStorage.setItem(LOCAL_LANGUAGE, languageCode);

    // Close modal
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      footer={null}
      closeIcon={null}
      placement="bottom"
      className="language-modal"
      height="auto"
      styles={{
        body: {
          backgroundColor: '#000000',
          padding: '24px 16px',
        },
        wrapper: {
          backgroundColor: 'rgba(0,0,0,0.8)',
        }
      }}
    >
      <div className="flex flex-col">
        {/* Language Options */}
        <div className="flex flex-col space-y-3 mb-8 gap-4">
          {LANGUAGE_OPTIONS.map((language) => {
            const isSelected = currentLocale === language.code;
            return (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                className={classNames(
                  'w-full p-5 rounded-2xl text-left transition-all duration-200',
                  'flex items-center justify-between',
                  {
                    'bg-purple-600 text-white': isSelected,
                    'bg-gray-800 text-gray-300 hover:bg-gray-700': !isSelected,
                  }
                )}
              >
                <div className="flex flex-col">
                  <span className="text-base font-medium">
                    {language.nativeName} - {language.englishName}
                  </span>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Cancel Button */}
        <button
          onClick={handleCancel}
          className="w-full p-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-medium transition-all duration-200 flex items-center justify-between"
        >
          <span className="text-base font-medium">
            {intl.formatMessage({
              id: 'component.languageModal.cancel',
              defaultMessage: 'Cancel',
            })}
          </span>
          <MdClose className="w-5 h-5" />
        </button>
      </div>
    </Drawer>
  );
};

export default LanguageModal;