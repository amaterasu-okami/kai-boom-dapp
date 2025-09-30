import React from 'react';

interface PodiumProps {
  height: 'tall' | 'medium' | 'short';
  width?: number;
  className?: string;
}

const PurplePodium: React.FC<PodiumProps> = ({ 
  height,
  width = 120,
  className = "" 
}) => {
  // 根据高度设置不同的尺寸
  const getHeightConfig = () => {
    switch (height) {
      case 'tall':
        return { svgHeight: 120, podiumHeight: 80, topY: 40 };
      case 'medium':
        return { svgHeight: 100, podiumHeight: 60, topY: 40 };
      case 'short':
        return { svgHeight: 85, podiumHeight: 45, topY: 40 };
      default:
        return { svgHeight: 100, podiumHeight: 60, topY: 40 };
    }
  };

  const { svgHeight, podiumHeight, topY } = getHeightConfig();

  return (
    <svg 
      width={width} 
      height={svgHeight} 
      viewBox={`0 0 ${width} ${svgHeight}`} 
      className={className}
    >
      <defs>
        {/* 紫色渐变 - 正面 */}
        <linearGradient id={`purpleGradient-${height}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="50%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#6B21A8" />
        </linearGradient>
        
        {/* 紫色渐变 - 侧面（更深） */}
        <linearGradient id={`purpleSideGradient-${height}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6B21A8" />
          <stop offset="50%" stopColor="#581C87" />
          <stop offset="100%" stopColor="#3F1A5B" />
        </linearGradient>
        
        {/* 紫色渐变 - 顶面（更亮） */}
        <linearGradient id={`purpleTopGradient-${height}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="50%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      
      {/* 底部阴影 */}
      <ellipse 
        cx={width/2} 
        cy={svgHeight - 5} 
        rx={width * 0.4} 
        ry="8" 
        fill="rgba(0,0,0,0.3)" 
      />
      
      {/* 台子主体 - 正面 */}
      <rect
        x={width * 0.1}
        y={topY}
        width={width * 0.8}
        height={podiumHeight}
        fill={`url(#purpleGradient-${height})`}
        stroke="rgba(147, 51, 234, 0.6)"
        strokeWidth="1"
      />
      
      {/* 台子 - 右侧面 */}
      <path 
        d={`M${width * 0.9} ${topY} L${width * 0.95} ${topY - 8} L${width * 0.95} ${topY + podiumHeight - 8} L${width * 0.9} ${topY + podiumHeight} Z`}
        fill={`url(#purpleSideGradient-${height})`}
        stroke="rgba(107, 33, 168, 0.8)"
        strokeWidth="0.5"
      />
      
      {/* 台子 - 顶面 */}
      <path 
        d={`M${width * 0.1} ${topY} L${width * 0.15} ${topY - 8} L${width * 0.95} ${topY - 8} L${width * 0.9} ${topY} Z`}
        fill={`url(#purpleTopGradient-${height})`}
        stroke="rgba(168, 85, 247, 0.8)"
        strokeWidth="1"
      />
      
      {/* 高光线条 */}
      <line 
        x1={width * 0.15} 
        y1={topY + 5} 
        x2={width * 0.85} 
        y2={topY + 5} 
        stroke="rgba(255,255,255,0.2)" 
        strokeWidth="1"
      />
    </svg>
  );
};

export default PurplePodium;