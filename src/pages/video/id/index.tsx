import { Suspense, useEffect } from 'react';
import { history, useParams } from '@umijs/max';
import { VideoStack } from '../components/videoStack';
import { DEBUG } from '@/constants/env';

const VideoPage: React.FC = () => {
  const { id: targetVideoId } = useParams<{
    id: string;
  }>();

  useEffect(() => {
    if (!targetVideoId) {
      DEBUG && console.error('No target video ID provided in URL');
      history.push('/'); // Redirect to home or list page if no ID
    }
  }, [targetVideoId]);

  const handleBack = () => {
    history.back();
  };

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Header with Back Button */}
      <header className="flex-shrink-0 z-50 absolute top-0 left-0 right-0 pt-safe">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Back Button */}
            <button
              onClick={handleBack}
            >
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Video Stack - Takes full height */}
      <main className="flex-1 overflow-hidden">
        <Suspense fallback={
          <div className="h-full w-full bg-black flex items-center justify-center">
            <div className="flex items-center gap-2 text-white">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Loading video...</span>
            </div>
          </div>
        }>
          <VideoStack
            targetVideoId={targetVideoId!}
          />
        </Suspense>
      </main>
    </div>
  )
};

export default VideoPage;