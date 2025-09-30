/**
 * 文件验证工具
 * 提供统一的文件格式和大小验证
 */

export interface FileValidationRule {
  maxSize: number; // 最大文件大小（MB）
  allowedTypes: string[]; // 允许的文件类型
  description: string; // 描述信息
}

/**
 * 文件验证规则配置
 */
export const FILE_VALIDATION_RULES = {
  // 头像验证规则
  avatar: {
    maxSize: 5, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    description: '支持 JPG、PNG、WEBP 格式，最大 5MB'
  },
  // 封面验证规则
  cover: {
    maxSize: 10, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    description: '支持 JPG、PNG、WEBP 格式，最大 10MB'
  },
  // 视频验证规则
  video: {
    maxSize: 500, // 500MB
    allowedTypes: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
    description: '支持 MP4、WebM、OGG、MOV 格式，最大 500MB'
  }
} as const;

export type FileType = keyof typeof FILE_VALIDATION_RULES;

/**
 * 验证文件是否符合规则
 * @param file 文件对象
 * @param fileType 文件类型
 * @returns 验证结果
 */
export const validateFile = (file: File, fileType: FileType) => {
  const rule = FILE_VALIDATION_RULES[fileType];
  
  // 检查文件类型
  if (!(rule.allowedTypes as readonly string[]).includes(file.type)) {
    return {
      isValid: false,
      error: `File format not supported. ${rule.description}`
    };
  }
  
  // 检查文件大小
  const fileSizeMB = file.size / 1024 / 1024;
  if (fileSizeMB > rule.maxSize) {
    return {
      isValid: false,
      error: `File too large. ${rule.description}`
    };
  }
  
  return {
    isValid: true,
    error: null
  };
};

/**
 * 获取文件类型的Accept属性值
 * @param fileType 文件类型
 * @returns accept字符串
 */
export const getFileAccept = (fileType: FileType): string => {
  return FILE_VALIDATION_RULES[fileType].allowedTypes.join(',');
};

/**
 * 视频内容验证配置
 */
export const VIDEO_VALIDATION_CONFIG = {
  minDuration: 1, // 最小时长（秒）
  maxDuration: 180, // 最大时长（秒，3分钟）
  minWidth: 420, // 最小宽度（像素）
} as const;

/**
 * 验证视频文件的内容（时长和分辨率）
 * @param file 视频文件
 * @returns Promise<验证结果>
 */
export const validateVideoContent = (file: File): Promise<{
  isValid: boolean;
  error: string | null;
  metadata?: {
    duration: number;
    width: number;
    height: number;
  };
}> => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      const duration = video.duration;
      const width = video.videoWidth;
      const height = video.videoHeight;

      const metadata = { duration, width, height };

      // 验证视频时长
      if (duration > VIDEO_VALIDATION_CONFIG.maxDuration || duration < VIDEO_VALIDATION_CONFIG.minDuration) {
        URL.revokeObjectURL(video.src);
        resolve({
          isValid: false,
          error: `Video duration must be between ${VIDEO_VALIDATION_CONFIG.minDuration} second and ${VIDEO_VALIDATION_CONFIG.maxDuration / 60} minutes`,
          metadata
        });
        return;
      }

      // 验证视频分辨率
      if (width < VIDEO_VALIDATION_CONFIG.minWidth) {
        URL.revokeObjectURL(video.src);
        resolve({
          isValid: false,
          error: `Video minimum resolution: ${VIDEO_VALIDATION_CONFIG.minWidth}p`,
          metadata
        });
        return;
      }

      // 验证通过
      URL.revokeObjectURL(video.src);
      resolve({
        isValid: true,
        error: null,
        metadata
      });
    };

    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      resolve({
        isValid: false,
        error: 'Failed to load video for validation',
      });
    };
  });
};

/**
 * 完整的视频文件验证（包含文件验证和内容验证）
 * @param file 视频文件
 * @returns Promise<验证结果>
 */
export const validateVideoFile = async (file: File): Promise<{
  isValid: boolean;
  error: string | null;
  metadata?: {
    duration: number;
    width: number;
    height: number;
  };
}> => {
  // 第一步：文件验证（类型和大小）
  const fileValidation = validateFile(file, 'video');
  if (!fileValidation.isValid) {
    return {
      isValid: false,
      error: fileValidation.error,
    };
  }

  // 第二步：视频内容验证（时长和分辨率）
  const contentValidation = await validateVideoContent(file);
  return contentValidation;
}; 