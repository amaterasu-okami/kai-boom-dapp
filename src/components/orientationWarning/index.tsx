import React, { useEffect, useState } from 'react';
import { useIntl } from '@umijs/max';

interface OrientationWarningProps {
  className?: string;
}

export function OrientationWarning({ className = '' }: OrientationWarningProps) {
  const [isLandscape, setIsLandscape] = useState(false);
  const intl = useIntl();

  useEffect(() => {
    const checkOrientation = () => {
      // Check if device is in landscape mode and is a mobile device
      const isCurrentlyLandscape = window.innerWidth > window.innerHeight;
      const isMobile = window.innerWidth <= 896; // Typical mobile breakpoint
      setIsLandscape(isCurrentlyLandscape && isMobile);
    };

    // Initial check
    checkOrientation();

    // Listen for orientation changes
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    // Listen for orientation API if available
    if (screen.orientation) {
      screen.orientation.addEventListener('change', checkOrientation);
    }

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      if (screen.orientation) {
        screen.orientation.removeEventListener('change', checkOrientation);
      }
    };
  }, []);

  if (!isLandscape) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 bg-black flex flex-col items-center justify-center z-[9999] text-white text-center ${className}`}
      style={{
        fontSize: '18px',
        lineHeight: '1.5',
      }}
    >
      <div
        className="text-6xl mb-5"
        style={{
          animation: 'rotatePhone 2s infinite ease-in-out',
        }}
      >
        📱
      </div>

      <div className="text-lg leading-relaxed max-w-sm px-4">
        <div className="mb-2">
          {intl.formatMessage({
            id: 'component.orientation.warning.title',
            defaultMessage: 'Please rotate your device to portrait mode',
          })}
        </div>
      </div>

      <div className="mt-8 text-sm text-white/50">
        {intl.formatMessage({
          id: 'component.orientation.warning.description',
          defaultMessage: 'This app is designed for portrait viewing',
        })}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes rotatePhone {
            0%, 100% { 
              transform: rotate(0deg); 
            }
            25% { 
              transform: rotate(-15deg); 
            }
            75% { 
              transform: rotate(15deg); 
            }
          }
        `
      }} />
    </div>
  );
}

export default OrientationWarning;
