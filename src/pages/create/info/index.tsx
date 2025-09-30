import React, { useState, useCallback, useEffect } from 'react';
import { useIntl, history, useModel, useMutation, useQueryClient, useSearchParams } from '@umijs/max';
import {
  Input,
  Button,
  Drawer,
  List,
  Avatar,
  Checkbox,
  message,
  Upload,
  Tooltip,
  Modal,
  Spin
} from 'antd';
import {
  MdArrowBackIos,
  MdLock,
  MdPublic,
  MdPeople,
  MdPersonOutline,
  MdLockOutline,
  MdChevronRight,
  MdEdit,
  MdUpload,
  MdDrafts,
  MdDelete,
  MdPlayArrow
} from 'react-icons/md';
import PageHeader from '@/components/pageHeader';
import classNames from 'classnames';
import BorderButton from '@/components/buttons/border';
import PrimaryButton from '@/components/buttons/primary';
import { GoInbox } from 'react-icons/go';
import { IoPaperPlaneOutline } from 'react-icons/io5';
import { DEBUG, ENV } from '@/constants/env';
import { VIDEO_DRAFTS, VIDEO_RECORDED_URL, VIDEO_RECORDED_SIZE, VIDEO_RECORDED_TYPE, VIDEO_DRAFTS_TO_RESTORE } from '@/constants/stroage';
import ImgCrop from 'antd-img-crop';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import LoadImage from '@/components/loadImage';
import { IoClose } from 'react-icons/io5';
import { useCoverUpload, useVideoUpload } from '@/hooks/useFileUpload';
import { validateFile, getFileAccept, validateVideoFile } from '@/utils/fileValidation';
import { useWriteContract, useWaitForTransactionReceipt, useAccount, useReadContract, usePublicClient, useSwitchChain } from 'wagmi';
import { formatEther, parseEther } from 'viem';
import createAbi from '@/abis/createAbi';
import { apiService } from '@/services/http/vn';
import { tok } from '@/constants/chains/tok';
import { useQuery } from '@tanstack/react-query';

const { TextArea } = Input;

// 隱私設置選項
interface PrivacyOption {
  key: PrivacyType;
  label: string;
  icon: React.ComponentType<any>;
  description?: string;
}

// 用戶類型  
interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  isSelected?: boolean;
}



export type PrivacyType = 'public' | 'private' | 'friends' | 'mutual' | 'self';

// 敏感词信息类型定义
interface SensitiveInfo {
  word?: string;          // 用户输入词
  sensitiveWord?: string; // 敏感词
  suggestions?: string;   // 改进建议
  type?: number;          // 匹配类型 (1: 单词匹配, 2: 包含, 3: 去除特殊字符匹配)
}

// 草稿数据类型定义
interface DraftData {
  coinName: string;
  symbol: string;
  description: string;
  privacy: string;
  hashtags: string[];
  mentionedFriends: string[];
  videoUrl: string;
  videoFile: {
    name: string;
    size: number;
    type: string;
  } | null;
  coverUrl: string;
  coverFile: {
    name: string;
    size: number;
    type: string;
  } | null;
  createdAt: string;
}

const CreateInfoPage: React.FC = () => {
  const intl = useIntl();
  const { accessToken } = useModel("states.account");
  const [searchParams] = useSearchParams();

  // 基本信息狀態
  const [coinName, setCoinName] = useState<string>('');
  const [symbol, setSymbol] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>(''); // 視頻URL
  const [videoFile, setVideoFile] = useState<UploadFile | null>(null); // 視頻文件
  const [coverUrl, setCoverUrl] = useState<string>(''); // 封面圖片URL
  const [coverFile, setCoverFile] = useState<UploadFile | null>(null);

  // UI 狀態
  const [privacyDrawerVisible, setPrivacyDrawerVisible] = useState<boolean>(false);
  const [hashtagDrawerVisible, setHashtagDrawerVisible] = useState<boolean>(false);
  const [friendsDrawerVisible, setFriendsDrawerVisible] = useState<boolean>(false);
  const [selectedPrivacy, setSelectedPrivacy] = useState<PrivacyType>('public');
  const [coverHovered, setCoverHovered] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  // 數據狀態
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

  // 草稿相关状态
  const [drafts, setDrafts] = useState<DraftData[]>([]);
  const [draftsModalVisible, setDraftsModalVisible] = useState<boolean>(false);

  // 标签搜索相关状态
  const [tagSearchInput, setTagSearchInput] = useState<string>('');
  const [debouncedTagSearch, setDebouncedTagSearch] = useState<string>('');
  const [isSearchingTags, setIsSearchingTags] = useState<boolean>(false);

  // 朋友搜索状态
  const [friendSearchInput, setFriendSearchInput] = useState<string>('');

  // 使用新的文件上传 hooks
  const coverUploadMutation = useCoverUpload((coverUrl) => {
    setCoverUrl(coverUrl);
  });

  const videoUploadMutation = useVideoUpload((videoUrl) => {
    setVideoUrl(videoUrl);
  });

  const isUploadingCover = coverUploadMutation.isPending;
  const isUploadingVideo = videoUploadMutation.isPending;

  // 朋友搜索防抖状态
  const [debouncedFriendSearch, setDebouncedFriendSearch] = useState<string>('');

  // 朋友搜索防抖逻辑
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFriendSearch(friendSearchInput);
    }, 500); // 500ms 防抖延迟

    return () => {
      clearTimeout(timer);
    };
  }, [friendSearchInput]);

  // 朋友搜索查询 (搜索 x用户名称 和 vn用户名称)
  const { data: searchedFriends, isLoading: isLoadingFriends, error: friendSearchError } = useQuery({
    queryKey: ['friend-search', debouncedFriendSearch],
    queryFn: async () => {
      if (!debouncedFriendSearch.trim()) {
        // 如果搜索为空，返回默认的模拟朋友列表
        return [
          { id: '1', username: 'Atbrightone', displayName: 'Atbrightone', avatar: 'https://picsum.photos/40/40?random=1', dataType: 2 },
          { id: '2', username: 'bullacc', displayName: 'Bulla', avatar: 'https://picsum.photos/40/40?random=2', dataType: 3 },
          { id: '3', username: 'bradleyli', displayName: 'Bradley', avatar: 'https://picsum.photos/40/40?random=3', dataType: 2 },
          { id: '4', username: 'merchonchain', displayName: 'ishitapandey.eth', avatar: 'https://picsum.photos/40/40?random=4', dataType: 3 },
          { id: '5', username: 'udmurt_vorgoron', displayName: 'Maksimka', avatar: 'https://picsum.photos/40/40?random=5', dataType: 2 },
        ];
      }

      try {
        // 同时搜索 x用户名称(2) 和 vn用户名称(3)
        const [xUsers, vnUsers] = await Promise.all([
          apiService.video.searchRelated({
            query: debouncedFriendSearch.trim(),
            dataType: 2, // x用户名称
            pageSize: 10
          }),
          apiService.video.searchRelated({
            query: debouncedFriendSearch.trim(),
            dataType: 3, // vn用户名称
            pageSize: 10
          })
        ]);

        // 合并并转换为朋友对象格式
        const allUsers = [
          ...xUsers.list.map((user, index) => ({
            id: `x_${index}`,
            username: user.related,
            displayName: user.related,
            avatar: `https://picsum.photos/40/40?random=${index + 10}`,
            dataType: user.dataType
          })),
          ...vnUsers.list.map((user, index) => ({
            id: `vn_${index}`,
            username: user.related,
            displayName: user.related,
            avatar: `https://picsum.photos/40/40?random=${index + 20}`,
            dataType: user.dataType
          }))
        ];

        return allUsers;
      } catch (error) {
        DEBUG && console.error('朋友搜索失败:', error);
        throw error;
      }
    },
    enabled: friendsDrawerVisible, // 只在抽屉打开时进行查询
    staleTime: 3 * 60 * 1000, // 3分钟缓存
    retry: 2,
  });

  // 加载草稿列表
  useEffect(() => {
    const loadDrafts = () => {
      try {
        const savedDrafts = localStorage.getItem(VIDEO_DRAFTS);
        console.log('📝 [DRAFTS] 从localStorage加载草稿:', savedDrafts);

        if (savedDrafts) {
          const draftsData = JSON.parse(savedDrafts);
          console.log('📝 [DRAFTS] 解析后的草稿数据:', draftsData);

          // 按创建时间倒序排列
          draftsData.sort((a: DraftData, b: DraftData) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setDrafts(draftsData);
          console.log('📝 [DRAFTS] 设置草稿状态完成, 数量:', draftsData.length);
        } else {
          console.log('📝 [DRAFTS] 没有找到保存的草稿，创建测试草稿');
          // 为了测试，创建一个假的草稿
          const testDraft: DraftData = {
            coinName: '测试币种',
            symbol: 'TEST',
            description: '这是一个测试草稿',
            privacy: 'public',
            hashtags: ['test'],
            mentionedFriends: [],
            videoUrl: '',
            videoFile: null,
            coverUrl: '',
            coverFile: null,
            createdAt: new Date().toISOString(),
          };
          setDrafts([testDraft]);
          console.log('📝 [DRAFTS] 测试草稿创建完成');
        }
      } catch (error) {
        console.error('📝 [DRAFTS] 加载草稿失败:', error);
      }
    };

    loadDrafts();
  }, []);

  // 处理录制、上传或草稿恢复的视频
  useEffect(() => {
    const source = searchParams.get('source');

    // 处理录制来源的视频 - 自动上传到服务器
    if (source === 'record') {
      const recordedVideoUrl = sessionStorage.getItem(VIDEO_RECORDED_URL);
      const recordedVideoSize = sessionStorage.getItem(VIDEO_RECORDED_SIZE);
      const recordedVideoType = sessionStorage.getItem(VIDEO_RECORDED_TYPE);

      if (recordedVideoUrl && recordedVideoUrl.startsWith('blob:')) {
        console.log('📺 [CREATE-INFO] 检测到录制视频，开始自动上传:', recordedVideoUrl);
        console.log('📺 [CREATE-INFO] 视频大小:', ((parseInt(recordedVideoSize || '0')) / 1024 / 1024).toFixed(2), 'MB');

        // 先设置本地blob URL用于预览
        setVideoUrl(recordedVideoUrl);

        // 创建虚拟文件对象用于上传进度显示
        setVideoFile({
          uid: '-1',
          name: 'recorded-video.webm',
          status: 'uploading',
          url: recordedVideoUrl,
          size: parseInt(recordedVideoSize || '0'),
          type: recordedVideoType || 'video/webm'
        } as UploadFile);

        // 从blob URL获取文件并自动上传
        fetch(recordedVideoUrl)
          .then(response => response.blob())
          .then(blob => {
            const file = new File([blob], 'recorded-video.webm', {
              type: recordedVideoType || 'video/webm'
            });

            console.log('📺 [CREATE-INFO] 开始上传录制的视频文件');

            // 使用视频上传mutation自动上传
            return videoUploadMutation.mutateAsync({
              file,
              onProgress: (progress: number) => {
                console.log('📺 [CREATE-INFO] 录制视频上传进度:', progress + '%');
                setUploadProgress(progress);

                // 更新文件对象状态
                setVideoFile(prev => prev ? {
                  ...prev,
                  status: 'uploading',
                  percent: progress
                } as UploadFile : null);
              }
            });
          })
          .then(uploadedVideoUrl => {
            DEBUG && console.log('📺 [CREATE-INFO] 录制视频上传成功:', uploadedVideoUrl);

            // 更新为服务器上的视频URL
            setVideoUrl(uploadedVideoUrl);
            setUploadProgress(0);

            // 更新文件对象状态
            setVideoFile(prev => prev ? {
              ...prev,
              status: 'done',
              url: uploadedVideoUrl,
              percent: 100
            } as UploadFile : null);

            // 清理本地blob URL和sessionStorage
            URL.revokeObjectURL(recordedVideoUrl);
            sessionStorage.removeItem(VIDEO_RECORDED_URL);
            sessionStorage.removeItem(VIDEO_RECORDED_SIZE);
            sessionStorage.removeItem(VIDEO_RECORDED_TYPE);

            DEBUG && console.log('📺 [CREATE-INFO] 本地blob清理完成，现在使用服务器URL');
          })
          .catch(error => {
            DEBUG && console.error('📺 [CREATE-INFO] 录制视频上传失败:', error);

            // 上传失败，保持本地blob URL
            setUploadProgress(0);
            setVideoFile(prev => prev ? {
              ...prev,
              status: 'error'
            } as UploadFile : null);

            message.error(intl.formatMessage({
              id: 'error.create.recordedVideoUploadFailed',
              defaultMessage: 'Failed to upload recorded video. You can try re-uploading manually.'
            }));
          });
      } else {
        DEBUG && console.error('📺 [CREATE-INFO] 未找到录制的视频数据或URL格式错误');
      }
    }

    // 处理草稿恢复
    if (source === 'draft') {
      const draftDataStr = sessionStorage.getItem(VIDEO_DRAFTS_TO_RESTORE);
      if (draftDataStr) {
        try {
          const draftData = JSON.parse(draftDataStr);
          DEBUG && console.log('📝 [CREATE-INFO] 恢复草稿数据:', draftData);

          // 恢复所有表单数据
          setCoinName(draftData.coinName || '');
          setSymbol(draftData.symbol || '');
          setDescription(draftData.description || '');
          setSelectedPrivacy(draftData.privacy || 'public');
          setSelectedTags(draftData.hashtags || []);
          setSelectedFriends(draftData.mentionedFriends || []);

          // 恢复视频数据
          if (draftData.videoUrl) {
            setVideoUrl(draftData.videoUrl);
            if (draftData.videoFile) {
              setVideoFile({
                uid: '-1',
                name: draftData.videoFile.name,
                status: 'done',
                url: draftData.videoUrl,
                size: draftData.videoFile.size,
                type: draftData.videoFile.type
              } as UploadFile);
            }
          }

          // 恢复封面数据
          if (draftData.coverUrl) {
            setCoverUrl(draftData.coverUrl);
            if (draftData.coverFile) {
              setCoverFile({
                uid: '-1',
                name: draftData.coverFile.name,
                status: 'done',
                url: draftData.coverUrl,
                size: draftData.coverFile.size,
                type: draftData.coverFile.type
              } as UploadFile);
            }
          }

          DEBUG && console.log('📝 [CREATE-INFO] 草稿恢复完成');

          // 清理 sessionStorage
          sessionStorage.removeItem(VIDEO_DRAFTS_TO_RESTORE);

          message.success(intl.formatMessage({
            id: 'success.create.restoreDraftSuccess',
            defaultMessage: 'Draft restored successfully'
          }));

        } catch (error) {
          DEBUG && console.error('📝 [CREATE-INFO] 草稿恢复失败:', error);
          message.error(intl.formatMessage({
            id: 'error.create.restoreDraftFailed',
            defaultMessage: 'Failed to restore draft'
          }));
          sessionStorage.removeItem(VIDEO_DRAFTS_TO_RESTORE);
        }
      } else {
        DEBUG && console.error('📝 [CREATE-INFO] 未找到草稿数据');
      }
    }

    // 处理URL参数中的视频 (向后兼容)
    const videoParam = searchParams.get('video');
    if (videoParam && source !== 'record' && source !== 'draft') {
      try {
        const decodedVideoUrl = decodeURIComponent(videoParam);
        DEBUG && console.log('📺 [CREATE-INFO] 从URL参数获取视频:', decodedVideoUrl);
        setVideoUrl(decodedVideoUrl);

        // 如果是blob URL，需要创建一个虚拟的文件对象
        if (decodedVideoUrl.startsWith('blob:')) {
          DEBUG && console.log('📺 [CREATE-INFO] 检测到blob URL，创建虚拟文件对象');
          setVideoFile({
            uid: '-1',
            name: 'uploaded-video',
            status: 'done',
            url: decodedVideoUrl,
            size: 0,
            type: 'video/mp4'
          } as UploadFile);
        }
      } catch (error) {
        DEBUG && console.error('📺 [CREATE-INFO] 解析视频URL失败:', error);
      }
    }
  }, [searchParams]);

  // 页面卸载时清理录制视频的sessionStorage
  useEffect(() => {
    return () => {
      // 组件卸载时清理临时数据
      const source = searchParams.get('source');
      if (source === 'record') {
        const videoUrl = sessionStorage.getItem(VIDEO_RECORDED_URL);
        if (videoUrl && videoUrl.startsWith('blob:')) {
          URL.revokeObjectURL(videoUrl);
          DEBUG && console.log('📺 [CREATE-INFO] 清理blob URL:', videoUrl);
        }
        sessionStorage.removeItem(VIDEO_RECORDED_URL);
        sessionStorage.removeItem(VIDEO_RECORDED_SIZE);
        sessionStorage.removeItem(VIDEO_RECORDED_TYPE);
      }
    };
  }, [searchParams]);

  // 链上交互相关
  const { address, isConnected, chainId } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const { switchChainAsync } = useSwitchChain();
  const publicClient = usePublicClient();
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSwitchingChain, setIsSwitchingChain] = useState(false);

  // 获取目标链ID
  const targetChainId = tok.id; // 根据环境自动获取正确的TOK链ID

  // 获取合约创建费用
  const { data: contractFee, error: contractFeeError, isLoading: isLoadingFee } = useReadContract({
    abi: createAbi[ENV].abi,
    address: createAbi[ENV].address as `0x${string}`,
    functionName: 'fee',
    query: {
      enabled: isConnected && !!address, // 只在钱包连接时启用查询
      retry: 3, // 重试3次
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    }
  });

  // 检查是否需要切换链
  const needsChainSwitch = isConnected && chainId !== targetChainId;

  // 自动切换链的函数
  const ensureCorrectChain = async () => {
    if (!isConnected || !address) {
      throw new Error('Please connect wallet first');
    }

    if (chainId !== targetChainId) {
      DEBUG && console.log(`⛓️ [CHAIN-SWITCH] 当前链: ${chainId}, 目标链: ${targetChainId}, 需要切换`);
      setIsSwitchingChain(true);

      try {
        await switchChainAsync({ chainId: targetChainId });
        DEBUG && console.log(`⛓️ [CHAIN-SWITCH] 链切换成功: ${targetChainId}`);

        // 给一点时间让链切换完成
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error: any) {
        DEBUG && console.error('⛓️ [CHAIN-SWITCH] 链切换失败:', error);

        let errorMessage = intl.formatMessage({
          id: 'error.create.chainSwitchFailed',
          defaultMessage: 'Failed to switch to the correct network'
        });

        if (error?.message?.includes('User rejected')) {
          errorMessage = intl.formatMessage({
            id: 'error.create.chainSwitchRejected',
            defaultMessage: 'Network switch was rejected by user'
          });
        }

        throw new Error(errorMessage);
      } finally {
        setIsSwitchingChain(false);
      }
    } else {
      DEBUG && console.log(`⛓️ [CHAIN-SWITCH] 已在正确的链上: ${chainId}`);
    }
  };

  // 隱私選項
  const privacyOptions: PrivacyOption[] = [
    {
      key: 'public',
      label: intl.formatMessage({
        id: 'page.create.privacy.public',
        defaultMessage: 'Publicly visible'
      }),
      icon: MdPublic,
      description: intl.formatMessage({
        id: 'page.create.privacy.public.description',
        defaultMessage: 'Anyone can see this video',
      })
    },
    {
      key: 'private',
      label: intl.formatMessage({
        id: 'page.create.privacy.private',
        defaultMessage: 'Not for anyone',
      }),
      icon: MdLockOutline,
      description: intl.formatMessage({
        id: 'page.create.privacy.private.description',
        defaultMessage: 'Only you can see this video',
      })
    },
    {
      key: 'friends',
      label: intl.formatMessage({
        id: 'page.create.privacy.friends',
        defaultMessage: 'Only for anyone',
      }),
      icon: MdPeople,
      description: intl.formatMessage({
        id: 'page.create.privacy.friends.description',
        defaultMessage: 'Only your friends can see this video',
      })
    },
    {
      key: 'mutual',
      label: intl.formatMessage({
        id: 'page.create.privacy.mutual',
        defaultMessage: 'Only for mutual friends',
      }),
      icon: MdPeople,
      description: intl.formatMessage({
        id: 'page.create.privacy.mutual.description',
        defaultMessage: 'Only your mutual friends can see this video',
      })
    },
    {
      key: 'self',
      label: intl.formatMessage({
        id: 'page.create.privacy.self',
        defaultMessage: 'Only for yourself',
      }),
      icon: MdPersonOutline,
      description: intl.formatMessage({
        id: 'page.create.privacy.self.description',
        defaultMessage: 'Only you can see this video',
      })
    }
  ];





  const handleGoBack = () => {
    history.back();
  };

  const handlePrivacyChange = (option: PrivacyOption) => {
    setSelectedPrivacy(option.key);
    setPrivacyDrawerVisible(false);

    // 如果選擇特定用戶，打開用戶選擇
    if (option.key === 'private') {
      setFriendsDrawerVisible(true);
    }
  };

  // 處理封面上傳
  const handleCoverUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;

    try {
      setUploadProgress(0);

      // 检查用户是否已登录
      if (!accessToken) {
        message.error(intl.formatMessage({
          id: 'error.auth.userNotAuthenticated',
          defaultMessage: 'User not authenticated, please connect wallet first'
        }));
        onError?.(new Error('User not authenticated'));
        return;
      }

      // 使用新的封面上传 mutation
      const coverUrl = await coverUploadMutation.mutateAsync({
        file: file as File,
        onProgress: (progress: number) => {
          setUploadProgress(progress);
        }
      });

      setUploadProgress(0);
      setCoverFile(file as UploadFile);
      onSuccess?.(coverUrl);
    } catch (error) {
      DEBUG && console.error('Cover upload failed:', error);
      setUploadProgress(0);
      onError?.(error as Error);
    }
  };

  // 處理封面刪除
  const handleCoverRemove = () => {
    setCoverUrl('');
    setCoverFile(null);
    message.success(intl.formatMessage({
      id: 'success.create.coverRemovedSuccess',
      defaultMessage: 'Cover removed successfully'
    }));
  };

  // 封面上傳前驗證
  const beforeCoverUpload = (file: RcFile) => {
    // 检查用户登录状态
    if (!accessToken) {
      message.error(intl.formatMessage({
        id: 'error.auth.userNotAuthenticated',
        defaultMessage: 'User not authenticated, please connect wallet first'
      }));
      return Upload.LIST_IGNORE;
    }

    // 进行文件验证
    const validation = validateFile(file, 'cover');
    if (!validation.isValid) {
      message.error(validation.error);
      return Upload.LIST_IGNORE;
    }
    return file;
  };

  // 视频上傳前驗證  
  const beforeVideoUpload = async (file: RcFile) => {
    // 首先检查用户登录状态
    if (!accessToken) {
      message.error(intl.formatMessage({
        id: 'error.auth.userNotAuthenticated',
        defaultMessage: 'User not authenticated, please connect wallet first'
      }));
      return Upload.LIST_IGNORE;
    }

    // 检查文件大小 (500MB)
    if (file.size > 500 * 1024 * 1024) {
      message.error(intl.formatMessage({
        id: 'error.create.video.tooLarge',
        defaultMessage: 'Video file is too large. Maximum size: 500MB'
      }));
      return Upload.LIST_IGNORE;
    }

    // 进行完整的视频文件验证（包含文件验证和内容验证）
    const videoValidation = await validateVideoFile(file);
    if (!videoValidation.isValid) {
      // 显示国际化的错误消息
      let errorMessage = '';
      if (videoValidation.error?.includes('duration')) {
        errorMessage = intl.formatMessage({
          id: 'error.create.video.durationInvalid',
          defaultMessage: 'Video duration must be between 1 second and 3 minutes'
        });
      } else if (videoValidation.error?.includes('resolution')) {
        errorMessage = intl.formatMessage({
          id: 'error.create.video.resolutionTooLow',
          defaultMessage: 'Video minimum resolution: 420p'
        });
      } else if (videoValidation.error?.includes('Failed to load')) {
        errorMessage = intl.formatMessage({
          id: 'error.create.video.loadFailed',
          defaultMessage: 'Failed to load video for validation'
        });
      } else {
        // 其他错误（如文件类型、大小错误）直接显示
        errorMessage = videoValidation.error || intl.formatMessage({
          id: 'error.create.video.loadFailed',
          defaultMessage: 'Failed to load video for validation'
        });
      }
      message.error(errorMessage);
      return Upload.LIST_IGNORE;
    }

    // 输出调试信息
    if (DEBUG && videoValidation.metadata) {
      DEBUG && console.log(`视频校验通过 - 时长: ${videoValidation.metadata.duration}s, 分辨率: ${videoValidation.metadata.width}x${videoValidation.metadata.height}`);
    }

    return file;
  };

  // 處理視頻上傳
  const handleVideoUpload: UploadProps['customRequest'] = async (options) => {
    const { file, onSuccess, onError } = options;

    try {
      setUploadProgress(0);

      // 如果之前是录制的视频，清理录制数据
      const source = searchParams.get('source');
      if (source === 'record') {
        const recordedVideoUrl = sessionStorage.getItem(VIDEO_RECORDED_URL);
        if (recordedVideoUrl && recordedVideoUrl.startsWith('blob:')) {
          URL.revokeObjectURL(recordedVideoUrl);
          DEBUG && console.log('📺 [CREATE-INFO] 重新上传，清理录制的blob URL:', recordedVideoUrl);
        }
        sessionStorage.removeItem(VIDEO_RECORDED_URL);
        sessionStorage.removeItem(VIDEO_RECORDED_SIZE);
        sessionStorage.removeItem(VIDEO_RECORDED_TYPE);

        // 更新URL参数，移除录制来源标识
        history.replace('/create/info');
      }

      // 使用新的视频上传 mutation
      const videoUrl = await videoUploadMutation.mutateAsync({
        file: file as File,
        onProgress: (progress: number) => {
          setUploadProgress(progress);
        }
      });

      setUploadProgress(0);
      setVideoFile(file as UploadFile);
      onSuccess?.(videoUrl);

      DEBUG && console.log('📺 [CREATE-INFO] 视频重新上传成功:', videoUrl);
    } catch (error) {
      DEBUG && console.error('Video upload failed:', error);
      setUploadProgress(0);
      onError?.(error as Error);
    }
  };

  const handlePublish = useCallback(async () => {
    if (!coinName.trim()) {
      message.error(intl.formatMessage({
        id: 'error.create.coinNameRequired',
        defaultMessage: 'Coin name is required'
      }));
      return;
    }
    if (!symbol.trim()) {
      message.error(
        intl.formatMessage({
          id: 'error.create.tickerRequired',
          defaultMessage: 'Ticker is required'
        })
      );
      return;
    }
    if (!videoUrl.trim()) {
      message.error(intl.formatMessage({
        id: 'error.create.videoRequired',
        defaultMessage: 'Video is required'
      }));
      return;
    }

    setIsPublishing(true);

    try {
      DEBUG && console.log('Starting publish process...');

      // 步骤1：确保连接到正确的链
      await ensureCorrectChain();

      // 步骤2：创建标签（如果有）
      let tagIds: number[] = [];
      if (selectedTags.length > 0) {
        DEBUG && console.log('Creating tags:', selectedTags);
        tagIds = await apiService.trading.createTags(selectedTags);
        DEBUG && console.log('Tags created with IDs:', tagIds);
      }

      // 步骤3：在链上创建代币合约
      DEBUG && console.log('Creating token on blockchain...');

      // 确保钱包已连接和合约费用已获取
      if (!isConnected || !address) {
        throw new Error('Please connect wallet first');
      }

      if (!contractFee || typeof contractFee === 'undefined') {
        throw new Error('Failed to get contract fee, please check network connection');
      }

      DEBUG && console.log('Using contract fee:', contractFee);

      // 直接使用 writeContractAsync，链已经自动切换到正确的TOK链
      const txHash = await writeContractAsync({
        abi: createAbi[ENV].abi,
        address: createAbi[ENV].address as `0x${string}`,
        functionName: 'createPumpToken',
        args: [coinName.trim(), symbol.trim()],
        value: contractFee as bigint, // 使用从合约获取的创建费用
        account: address,
        chainId: targetChainId, // 使用目标链ID确保在正确的TOK链上执行交易
      });

      DEBUG && console.log('Transaction confirmed:', txHash);

      // 获取交易收据来提取合约地址
      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: txHash
      });

      if (!receipt) {
        throw new Error('Failed to get transaction receipt');
      }

      // 从交易收据中提取合约地址
      let contractAddress = '';

      if (receipt.logs && receipt.logs.length > 0) {
        // TokenCreated 事件的签名: TokenCreated(address,address,string,string)
        // 查找来自创建合约的日志

        for (const log of receipt.logs) {
          // 检查是否是来自创建合约的日志
          if (log.address.toLowerCase() === createAbi[ENV].address.toLowerCase()) {
            try {
              // TokenCreated 事件的第一个参数是 token 地址
              // 在 log.data 中，地址通常在开头
              if (log.data && log.data.length >= 66) {
                // 提取第一个参数（token地址）
                contractAddress = `0x${log.data.slice(26, 66)}`;
                break;
              }
            } catch (error) {
              DEBUG && console.warn('Failed to parse contract address from log:', error);
            }
          }
        }
      }

      if (!contractAddress) {
        // 如果无法从事件中解析，抛出错误
        throw new Error('Failed to get contract address from transaction receipt');
      }

      DEBUG && console.log('Token contract created at:', contractAddress);

      // 步骤3：调用后端API创建视频记录
      DEBUG && console.log('Creating video record in database...');
      const videoResult = await apiService.trading.createVideo({
        title: coinName.trim(),
        content: description.trim(),
        url: videoUrl,
        tokenName: coinName.trim(),
        tokenSymbol: symbol.trim(),
        tokenAmount: 1000000, // 默认发行量
        tokenImageUrl: coverUrl || '',
        tokenImage: coverUrl || '',
        contractAddress: contractAddress,
        tradeChannel: 1, // 默认内盘交易
        tagIds: tagIds,
      });

      DEBUG && console.log('Video created with ID:', videoResult.id);

      // 检查敏感词
      if (videoResult.sensitiveInfo) {
        const { word, sensitiveWord, suggestions, type } = videoResult.sensitiveInfo;

        // 根据匹配类型显示不同的警告信息
        let warningMessage = '';
        let matchTypeText = '';

        switch (type) {
          case 1:
            matchTypeText = intl.formatMessage({
              id: 'warning.sensitiveWord.type.exact',
              defaultMessage: 'exact word match'
            });
            break;
          case 2:
            matchTypeText = intl.formatMessage({
              id: 'warning.sensitiveWord.type.contains',
              defaultMessage: 'contains sensitive content'
            });
            break;
          case 3:
            matchTypeText = intl.formatMessage({
              id: 'warning.sensitiveWord.type.special',
              defaultMessage: 'special character match'
            });
            break;
          default:
            matchTypeText = intl.formatMessage({
              id: 'warning.sensitiveWord.type.unknown',
              defaultMessage: 'sensitive content detected'
            });
        }

        if (sensitiveWord && suggestions) {
          warningMessage = intl.formatMessage({
            id: 'warning.create.sensitiveContentWithSuggestion',
            defaultMessage: 'Sensitive word "{sensitiveWord}" detected ({matchType}). Suggestion: {suggestions}'
          }, {
            sensitiveWord,
            matchType: matchTypeText,
            suggestions
          });
        } else if (sensitiveWord) {
          warningMessage = intl.formatMessage({
            id: 'warning.create.sensitiveContentWithWord',
            defaultMessage: 'Sensitive word "{sensitiveWord}" detected ({matchType}). Please review your content.'
          }, {
            sensitiveWord,
            matchType: matchTypeText
          });
        } else {
          warningMessage = intl.formatMessage({
            id: 'warning.create.sensitiveContentDetected',
            defaultMessage: 'Sensitive content detected, please review your content'
          });
        }

        // 显示警告消息
        message.warning({
          content: warningMessage,
          duration: 8, // 延长显示时间以便用户阅读
        });

        DEBUG && console.log('Sensitive content detected:', videoResult.sensitiveInfo);
      }

      message.success(intl.formatMessage({
        id: 'success.create.publishSuccess',
        defaultMessage: 'Video published successfully'
      }));

      // 跳转到视频详情页
      history.push(`/video/id/${videoResult.id}`);

    } catch (error: any) {
      DEBUG && console.error('Publish failed:', error);

      let errorMessage = intl.formatMessage({
        id: 'error.pleaseTryAgainLater',
        defaultMessage: 'Please try again later'
      });

      if (error.message?.includes('User rejected')) {
        errorMessage = intl.formatMessage({
          id: 'error.create.userRejectedTransaction',
          defaultMessage: 'Transaction was rejected by user'
        });
      } else if (error.message?.includes('insufficient funds')) {
        errorMessage = intl.formatMessage({
          id: 'error.create.insufficientFunds',
          defaultMessage: 'Insufficient funds to create token'
        });
      }

      message.error(errorMessage);
    } finally {
      setIsPublishing(false);
    }
  }, [coinName, symbol, description, selectedPrivacy, selectedTags, selectedFriends, videoUrl, coverUrl, coverFile, isConnected, address, accessToken, writeContractAsync, contractFee, publicClient]);

  const handleSaveDraft = useCallback(() => {
    const draftData = {
      coinName,
      symbol,
      description,
      privacy: selectedPrivacy,
      hashtags: selectedTags,
      mentionedFriends: selectedFriends,
      videoUrl,
      videoFile: videoFile ? {
        name: videoFile.name,
        size: videoFile.size,
        type: videoFile.type
      } : null,
      coverUrl,
      coverFile: coverFile ? {
        name: coverFile.name,
        size: coverFile.size,
        type: coverFile.type
      } : null,
      createdAt: new Date().toISOString(),
    };

    // 保存到本地存儲
    const existingDrafts = JSON.parse(localStorage.getItem(VIDEO_DRAFTS) || '[]');
    existingDrafts.push(draftData);
    localStorage.setItem(VIDEO_DRAFTS, JSON.stringify(existingDrafts));

    // 更新本地草稿列表状态
    const sortedDrafts = [...existingDrafts].sort((a: DraftData, b: DraftData) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setDrafts(sortedDrafts);

    message.success(intl.formatMessage({
      id: 'success.create.saveDraftSuccess',
      defaultMessage: 'Draft saved successfully'
    }));
    history.back();
  }, [coinName, symbol, description, selectedPrivacy, selectedTags, selectedFriends, videoUrl, videoFile, coverUrl, coverFile]);

  // 草稿管理函数
  const handleRestoreDraft = (draft: DraftData, index: number) => {
    try {
      DEBUG && console.log('📝 [CREATE-INFO] 恢复草稿数据:', draft);

      // 恢复所有表单数据
      setCoinName(draft.coinName || '');
      setSymbol(draft.symbol || '');
      setDescription(draft.description || '');
      setSelectedPrivacy(draft.privacy as PrivacyType || 'public');
      setSelectedTags(draft.hashtags || []);
      setSelectedFriends(draft.mentionedFriends || []);

      // 恢复视频数据
      if (draft.videoUrl) {
        setVideoUrl(draft.videoUrl);
        if (draft.videoFile) {
          setVideoFile({
            uid: '-1',
            name: draft.videoFile.name,
            status: 'done',
            url: draft.videoUrl,
            size: draft.videoFile.size,
            type: draft.videoFile.type
          } as UploadFile);
        }
      }

      // 恢复封面数据
      if (draft.coverUrl) {
        setCoverUrl(draft.coverUrl);
        if (draft.coverFile) {
          setCoverFile({
            uid: '-1',
            name: draft.coverFile.name,
            status: 'done',
            url: draft.coverUrl,
            size: draft.coverFile.size,
            type: draft.coverFile.type
          } as UploadFile);
        }
      }

      // 关闭草稿模态框
      setDraftsModalVisible(false);

      DEBUG && console.log('📝 [CREATE-INFO] 草稿恢复完成');

      message.success(intl.formatMessage({
        id: 'success.create.restoreDraftSuccess',
        defaultMessage: 'Draft restored successfully'
      }));

    } catch (error) {
      DEBUG && console.error('📝 [CREATE-INFO] 草稿恢复失败:', error);
      message.error(intl.formatMessage({
        id: 'error.create.restoreDraftFailed',
        defaultMessage: 'Failed to restore draft'
      }));
    }
  };

  const handleDeleteDraft = (index: number) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'page.create.drafts.deleteConfirm',
        defaultMessage: 'Delete Draft'
      }),
      content: intl.formatMessage({
        id: 'page.create.drafts.deleteConfirmContent',
        defaultMessage: 'Are you sure you want to delete this draft? This action cannot be undone.'
      }),
      okText: intl.formatMessage({
        id: 'common.delete',
        defaultMessage: 'Delete'
      }),
      cancelText: intl.formatMessage({
        id: 'common.cancel',
        defaultMessage: 'Cancel'
      }),
      okType: 'danger',
      onOk: () => {
        try {
          const newDrafts = [...drafts];
          newDrafts.splice(index, 1);
          setDrafts(newDrafts);
          localStorage.setItem(VIDEO_DRAFTS, JSON.stringify(newDrafts));

          message.success(intl.formatMessage({
            id: 'success.create.deleteDraftSuccess',
            defaultMessage: 'Draft deleted successfully'
          }));
        } catch (error) {
          DEBUG && console.error('删除草稿失败:', error);
          message.error(intl.formatMessage({
            id: 'error.create.deleteDraftFailed',
            defaultMessage: 'Failed to delete draft'
          }));
        }
      }
    });
  };

  // 格式化时间
  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffHours / 24);

      if (diffDays > 0) {
        return intl.formatMessage({
          id: 'common.daysAgo',
          defaultMessage: '{days} days ago'
        }, { days: diffDays });
      } else if (diffHours > 0) {
        return intl.formatMessage({
          id: 'common.hoursAgo',
          defaultMessage: '{hours} hours ago'
        }, { hours: diffHours });
      } else {
        return intl.formatMessage({
          id: 'common.justNow',
          defaultMessage: 'Just now'
        });
      }
    } catch {
      return dateString;
    }
  };

  const handleHashtagSelect = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleFriendToggle = (userId: string) => {
    setSelectedFriends(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const getCurrentPrivacyOption = () => {
    return privacyOptions.find(option => option.key === selectedPrivacy) || privacyOptions[0];
  };

  // 防抖逻辑
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTagSearch(tagSearchInput);
    }, 500); // 500ms 防抖延迟

    return () => {
      clearTimeout(timer);
    };
  }, [tagSearchInput]);

  // 标签搜索查询
  const { data: searchedTags, isLoading: isLoadingTags, error: tagSearchError } = useQuery({
    queryKey: ['tag-search', debouncedTagSearch],
    queryFn: async () => {
      if (!debouncedTagSearch.trim()) {
        // 如果搜索为空，返回一些默认的热门标签
        return [
          { id: 1, name: 'TOK benefit' },
          { id: 2, name: 'crypto' },
          { id: 3, name: 'blockchain' },
          { id: 4, name: 'defi' },
          { id: 5, name: 'nft' },
        ];
      }

      try {
        return await apiService.trading.queryTags({
          text: debouncedTagSearch.trim(),
          pageSize: 20
        });
      } catch (error) {
        DEBUG && console.error('标签搜索失败:', error);
        // 搜索失败时返回空数组，UI会显示错误状态
        throw error;
      }
    },
    enabled: hashtagDrawerVisible, // 只在抽屉打开时进行查询
    staleTime: 5 * 60 * 1000, // 5分钟缓存
    retry: 2,
  });

  // 重置标签搜索状态当抽屉关闭时
  const handleHashtagDrawerClose = () => {
    setHashtagDrawerVisible(false);
    setTagSearchInput('');
    setDebouncedTagSearch('');
  };

  // 重置朋友搜索状态当抽屉关闭时
  const handleFriendsDrawerClose = () => {
    setFriendsDrawerVisible(false);
    setFriendSearchInput('');
    setDebouncedFriendSearch('');
  };

  return (
    <div className="h-svh bg-black flex flex-col">
      {/* 頁面頭部 */}
      <PageHeader
        title={{
          title: intl.formatMessage({
            id: 'page.create.info.post',
            defaultMessage: 'Post',
          }),
          leftIcon: {
            asset: MdArrowBackIos,
            onClick: handleGoBack,
            size: 20
          }
        }}
        action={{
          items: [{
            label: drafts.length > 0 ? intl.formatMessage({
              id: 'page.create.drafts.title',
              defaultMessage: 'My Drafts'
            }, {
              count: drafts.length
            }) : undefined,
            icon: MdDrafts,
            iconSize: 20,
            onClick: () => {
              DEBUG && console.log('📝 [DRAFTS] 草稿按钮被点击');
              DEBUG && console.log('📝 [DRAFTS] 当前草稿数量:', drafts.length);
              DEBUG && console.log('📝 [DRAFTS] 草稿数据:', drafts);
              DEBUG && console.log('📝 [DRAFTS] 抽屉当前状态:', draftsModalVisible);
              setDraftsModalVisible(true);
              DEBUG && console.log('📝 [DRAFTS] 抽屉设置为显示');
            },
            className: classNames(
              "relative",
              drafts.length > 0 ? 'text-purple-400' : 'text-gray-500'
            )
          }]
        }}
        className="border-b border-gray-800/50"
      />

      {/* 表單內容 */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {/* 幣種名稱 */}
        <div className="mb-6">
          <label className="block text-lg font-semibold text-white mb-3">
            {intl.formatMessage({
              id: 'page.create.info.coinName',
              defaultMessage: 'Coin Name'
            })}
          </label>
          <Input
            placeholder={intl.formatMessage({
              id: 'page.create.info.coinName.placeholder',
              defaultMessage: 'Add coin name [e.g. TOK]'
            })}
            value={coinName}
            onChange={(e) => setCoinName(e.target.value)}
            className="h-12 text-base bg-gray-800 border-gray-700 text-white placeholder-gray-400"
            maxLength={50}
          />
        </div>

        {/* 幣種代碼 */}
        <div className="mb-6">
          <label className="block text-lg font-semibold text-white mb-3">
            {intl.formatMessage({
              id: 'page.create.info.symbol',
              defaultMessage: 'Symbol'
            })}
          </label>
          <Input
            placeholder={intl.formatMessage({
              id: 'page.create.info.symbol.placeholder',
              defaultMessage: 'Add symbol [e.g. TOK]'
            })}
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            className="h-12 text-base bg-gray-800 border-gray-700 text-white placeholder-gray-400"
            maxLength={10}
          />
          <div className="flex items-center mt-2 text-sm text-gray-400">
            <MdLock className="mr-2" />
            {isLoadingFee ? (
              <span className="text-yellow-400">
                {intl.formatMessage({
                  id: 'page.create.info.loadingFee',
                  defaultMessage: 'Loading contract fee...'
                })}
              </span>
            ) : !isConnected ? (
              <span className="text-gray-500">
                {intl.formatMessage({
                  id: 'page.create.info.connectWallet',
                  defaultMessage: 'Please connect wallet to view creation fee.'
                })}
              </span>
            ) : contractFeeError ? (
              <span className="text-red-400">
                {intl.formatMessage({
                  id: 'page.create.info.feeError',
                  defaultMessage: 'Failed to load contract fee. Please check network connection.'
                })}
              </span>
            ) : contractFee ? (
              intl.formatMessage({
                id: 'page.create.info.symbol.description',
                defaultMessage: 'To issue your coins you need {value} {symbol} coins.'
              }, {
                value: formatEther(contractFee as bigint),
                symbol: symbol.toUpperCase() || 'TOK'
              })
            ) : (
              <span className="text-yellow-400">
                {intl.formatMessage({
                  id: 'page.create.info.loadingFee',
                  defaultMessage: 'Loading contract fee...'
                })}
              </span>
            )}
          </div>

          {/* 网络状态提示 */}
          {isConnected && (
            <div className="flex items-center mt-2 text-xs">
              {needsChainSwitch ? (
                <div className="flex items-center text-yellow-400">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></div>
                  {intl.formatMessage({
                    id: 'page.create.info.wrongNetwork',
                    defaultMessage: 'Wrong network - will auto-switch to {networkName}'
                  }, {
                    networkName: tok.name
                  })}
                </div>
              ) : (
                <div className="flex items-center text-green-400">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                  {intl.formatMessage({
                    id: 'page.create.info.correctNetwork',
                    defaultMessage: 'Connected to {networkName}'
                  }, {
                    networkName: tok.name
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 分隔線 */}
        <div className="border-t border-gray-800 my-6" />

        {/* 視頻上傳區域 */}
        <div className="mb-6">
          <label className="block text-lg font-semibold text-white mb-3">
            {intl.formatMessage({
              id: 'page.create.info.video',
              defaultMessage: 'Video'
            })}
            <span className="text-red-500 ml-1">*</span>
          </label>
          {videoUrl ? (
            <div className="relative">
              <video
                src={videoUrl}
                controls
                className="w-full h-48 bg-gray-800 rounded-lg object-cover"
              />

              {/* 上传进度遮罩 */}
              {(isUploadingVideo || videoFile?.status === 'uploading') && (
                <div className="absolute inset-0 bg-black/60 rounded-lg flex flex-col items-center justify-center">
                  <div className="text-white text-sm mb-3">
                    {intl.formatMessage({
                      id: 'page.create.info.uploadingVideo',
                      defaultMessage: 'Uploading video...'
                    })}
                  </div>
                  <div className="w-48 bg-gray-600 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress || videoFile?.percent || 0}%` }}
                    />
                  </div>
                  <div className="text-white text-xs mt-2">
                    {uploadProgress || videoFile?.percent || 0}%
                  </div>
                </div>
              )}

              {/* 视频来源标签 */}
              {searchParams.get('source') === 'record' && videoFile?.status === 'done' && (
                <div className="absolute bottom-2 left-2 bg-purple-600/80 text-white text-xs px-2 py-1 rounded-md">
                  📹 {intl.formatMessage({
                    id: 'page.create.info.recordedVideo',
                    defaultMessage: 'Recorded Video'
                  })}
                </div>
              )}

              {/* 上传错误提示 */}
              {videoFile?.status === 'error' && (
                <div className="absolute bottom-2 left-2 bg-red-600/80 text-white text-xs px-2 py-1 rounded-md">
                  ⚠️ {intl.formatMessage({
                    id: 'page.create.info.videoUploadError',
                    defaultMessage: 'Upload Failed'
                  })}
                </div>
              )}
              {/* 操作按钮 - 只在非上传状态时显示 */}
              {videoFile?.status !== 'uploading' && !isUploadingVideo && (
                <div className="absolute top-2 right-2 flex space-x-2">
                  {/* 重新上传按钮 */}
                  <Tooltip title={intl.formatMessage({
                    id: 'page.create.info.reuploadVideo',
                    defaultMessage: 'Re-upload video'
                  })}>
                    <Upload
                      customRequest={handleVideoUpload}
                      beforeUpload={beforeVideoUpload}
                      showUploadList={false}
                      accept={getFileAccept('video')}
                    >
                      <button className="w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors">
                        <MdEdit className="text-sm" />
                      </button>
                    </Upload>
                  </Tooltip>
                  {/* 删除按钮 */}
                  <Tooltip title={intl.formatMessage({
                    id: 'page.create.info.removeVideo',
                    defaultMessage: 'Remove video'
                  })}>
                    <button
                      onClick={() => {
                        // 清理录制视频的sessionStorage数据
                        const source = searchParams.get('source');
                        if (source === 'record') {
                          const videoUrl = sessionStorage.getItem(VIDEO_RECORDED_URL);
                          if (videoUrl && videoUrl.startsWith('blob:')) {
                            URL.revokeObjectURL(videoUrl);
                            console.log('📺 [CREATE-INFO] 用户删除视频，清理blob URL:', videoUrl);
                          }
                          sessionStorage.removeItem(VIDEO_RECORDED_URL);
                          sessionStorage.removeItem(VIDEO_RECORDED_SIZE);
                          sessionStorage.removeItem(VIDEO_RECORDED_TYPE);
                        }
                        setVideoUrl('');
                        setVideoFile(null);
                      }}
                      className="w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                    >
                      <IoClose />
                    </button>
                  </Tooltip>
                </div>
              )}
            </div>
          ) : (
            <Upload
              customRequest={handleVideoUpload}
              beforeUpload={beforeVideoUpload}
              showUploadList={false}
              accept={getFileAccept('video')}
            >
              <div className="w-full h-48 bg-gray-700 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-600 transition-colors border-2 border-dashed border-gray-600">
                <MdUpload className="text-gray-300 text-3xl mb-2" />
                <span className="text-gray-300 text-base font-medium">
                  {intl.formatMessage({
                    id: 'page.create.info.uploadVideo',
                    defaultMessage: 'Upload Video'
                  })}
                </span>
                <span className="text-gray-400 text-sm mt-1">
                  {intl.formatMessage({
                    id: 'page.create.info.videoHint',
                    defaultMessage: 'MP4, WebM, OGG, MOV (max 100MB)'
                  })}
                </span>
                {isUploadingVideo && (
                  <div className="mt-2 w-48 bg-gray-600 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}
              </div>
            </Upload>
          )}
        </div>

        {/* 描述和封面區域 */}
        <div className="flex space-x-4 mb-6">
          <div className="flex-1">
            <TextArea
              placeholder={intl.formatMessage({
                id: 'create.placeholder.describeVideo',
                defaultMessage: 'Describe your video'
              })}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-[120px] text-base resize-none bg-gray-800 border-gray-700 text-white placeholder-gray-400"
              maxLength={500}
              showCount
            />
          </div>

          {/* 封面上傳區域 */}
          <div
            className="w-[100px] h-[120px] relative"
            onMouseEnter={() => setCoverHovered(true)}
            onMouseLeave={() => setCoverHovered(false)}
          >
            {coverUrl ? (
              // 已上傳封面
              <div className="w-[100px] h-[120px] relative rounded-lg overflow-hidden">
                <LoadImage
                  image={coverUrl}
                  className="w-[100px] h-[120px] object-cover"
                />
                {/* 懸停時顯示操作按鈕 */}
                {coverHovered && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                    <div className="flex space-x-2">
                      <ImgCrop
                        rotationSlider
                        aspectSlider
                        showGrid
                        quality={0.8}
                        aspect={100 / 120}
                        modalTitle={intl.formatMessage({
                          id: 'page.create.info.editCover',
                          defaultMessage: 'Edit Cover'
                        })}
                        modalOk={intl.formatMessage({
                          id: 'common.confirm',
                          defaultMessage: 'Confirm'
                        })}
                        modalCancel={intl.formatMessage({
                          id: 'common.cancel',
                          defaultMessage: 'Cancel'
                        })}
                      >
                        <Upload
                          customRequest={handleCoverUpload}
                          beforeUpload={beforeCoverUpload}
                          showUploadList={false}
                          accept={getFileAccept('cover')}
                        >
                          <Button
                            type="text"
                            size="small"
                            className="text-white border-white/50 hover:border-white"
                            icon={<MdEdit />}
                          />
                        </Upload>
                      </ImgCrop>
                      <Button
                        type="text"
                        size="small"
                        className="text-white border-white/50 hover:border-white"
                        onClick={handleCoverRemove}
                      >
                        <IoClose />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // 未上傳封面
              <ImgCrop
                rotationSlider
                aspectSlider
                showGrid
                quality={0.8}
                aspect={100 / 120}
                modalTitle={intl.formatMessage({
                  id: 'page.create.info.uploadCover',
                  defaultMessage: 'Upload Cover'
                })}
                modalOk={intl.formatMessage({
                  id: 'common.confirm',
                  defaultMessage: 'Confirm'
                })}
                modalCancel={intl.formatMessage({
                  id: 'common.cancel',
                  defaultMessage: 'Cancel'
                })}
              >
                <Upload
                  customRequest={handleCoverUpload}
                  beforeUpload={beforeCoverUpload}
                  showUploadList={false}
                  accept={getFileAccept('cover')}
                >
                  <div className="w-[100px] h-[120px] bg-gray-700 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-600 transition-colors">
                    <MdUpload className="text-gray-300 text-xl mb-1" />
                    <span className="text-gray-300 text-xs font-medium text-center">
                      {intl.formatMessage({
                        id: 'page.create.info.yourCover',
                        defaultMessage: 'Your cover'
                      })}
                    </span>
                  </div>
                </Upload>
              </ImgCrop>
            )}
          </div>
        </div>

        {/* 標籤和朋友按鈕 */}
        <div className="flex space-x-3 mb-4 gap-3">
          <Button
            className="border-2 border-gray-700 text-gray-300 font-medium h-10 bg-transparent hover:bg-gray-800 hover:border-gray-600"
            onClick={() => setHashtagDrawerVisible(true)}
          >
            #{intl.formatMessage({
              id: 'page.create.addHashtag',
              defaultMessage: 'Add Hashtag'
            })}
            {selectedTags.length > 0 && ` (${selectedTags.length})`}
          </Button>
          <Button
            className="border-2 border-gray-700 text-gray-300 font-medium h-10 bg-transparent hover:bg-gray-800 hover:border-gray-600"
            onClick={() => setFriendsDrawerVisible(true)}
          >
            @{intl.formatMessage({
              id: 'page.create.friends',
              defaultMessage: 'Friends'
            })}
            {selectedFriends.length > 0 && ` (${selectedFriends.length})`}
          </Button>
        </div>

        {/* 已選擇的標籤展示 */}
        {selectedTags.length > 0 && (
          <div className="mb-4">
            <div className="text-sm text-gray-400 mb-2">
              {intl.formatMessage({
                id: 'page.create.selectedHashtags',
                defaultMessage: 'Selected Hashtags'
              })}:
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tag, index) => (
                <div
                  key={index}
                  className="inline-flex items-center px-3 py-1 bg-purple-600/20 border border-purple-600/40 rounded-full text-sm text-purple-300"
                >
                  <span>#{tag}</span>
                  <button
                    onClick={() => handleHashtagSelect(tag)}
                    className="ml-2 text-purple-300 hover:text-white transition-colors"
                  >
                    <IoClose />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 已選擇的朋友展示 */}
        {selectedFriends.length > 0 && (
          <div className="mb-6">
            <div className="text-sm text-gray-400 mb-2">
              {intl.formatMessage({
                id: 'page.create.selectedFriends',
                defaultMessage: 'Selected Friends'
              })}:
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedFriends.map((friendId) => {
                // 从搜索结果或默认朋友列表中查找朋友信息
                const friend = searchedFriends?.find((user: any) => user.id === friendId);
                if (!friend) {
                  // 如果找不到朋友信息，显示基本信息
                  return (
                    <div
                      key={friendId}
                      className="inline-flex items-center px-3 py-1 bg-green-600/20 border border-green-600/40 rounded-full text-sm text-green-300"
                    >
                      <Avatar
                        src={`https://picsum.photos/16/16?random=${friendId}`}
                        size={16}
                        className="mr-1"
                      />
                      <span>@{friendId}</span>
                      <button
                        onClick={() => handleFriendToggle(friendId)}
                        className="ml-2 text-green-300 hover:text-white transition-colors"
                      >
                        <IoClose />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={friendId}
                    className="inline-flex items-center px-3 py-1 bg-green-600/20 border border-green-600/40 rounded-full text-sm text-green-300"
                  >
                    <Avatar
                      src={friend.avatar}
                      size={16}
                      className="mr-1"
                    />
                    <span>@{friend.username}</span>
                    <button
                      onClick={() => handleFriendToggle(friendId)}
                      className="ml-2 text-green-300 hover:text-white transition-colors"
                    >
                      <IoClose />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 隱私設置 */}
        <div
          className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-800/50 rounded-lg"
          onClick={() => setPrivacyDrawerVisible(true)}
        >
          <div className="flex items-center">
            <MdLock className="text-gray-400 mr-3 text-base" />
            <span className="text-gray-300 text-sm">
              {intl.formatMessage({
                id: 'page.create.info.whoCanWatch',
                defaultMessage: 'Who can watch this video'
              })}
            </span>
          </div>
          <div className="flex items-center text-gray-500">
            <span className="mr-2 text-gray-400 text-sm">
              {getCurrentPrivacyOption().label}
            </span>
            <MdChevronRight />
          </div>
        </div>
      </div>

      {/* 底部按鈕 */}
      <div className="p-6 border-t border-gray-800">
        <div className="flex space-x-4 gap-4">
          <BorderButton
            label={{
              text: intl.formatMessage({
                id: 'page.create.info.saveDraft',
                defaultMessage: 'Save Draft'
              }),
              className: 'text-gray-300'
            }}
            icon={{
              asset: GoInbox,
              className: 'text-gray-400',
            }}
            className="flex-1 h-12 border-2 border-gray-700 text-gray-300 font-medium bg-transparent hover:bg-gray-800 hover:border-gray-600"
            onClick={handleSaveDraft}
          />
          <PrimaryButton
            label={{
              text: isSwitchingChain ? intl.formatMessage({
                id: 'page.create.info.switchingNetwork',
                defaultMessage: 'Switching Network...'
              }) : isPublishing ? intl.formatMessage({
                id: 'page.create.info.publishing',
                defaultMessage: 'Publishing...'
              }) : intl.formatMessage({
                id: 'page.create.info.boom',
                defaultMessage: 'Boom'
              }),
              className: 'text-white'
            }}
            icon={{
              asset: IoPaperPlaneOutline,
              className: 'text-white',
            }}
            className="flex-1 h-12 bg-purple-600 hover:bg-purple-700 border-purple-600 font-medium"
            onClick={handlePublish}
            loading={isPublishing || isSwitchingChain}
            disabled={isPublishing || isSwitchingChain || !isConnected || !address || !contractFee || !!contractFeeError}
          />
        </div>
      </div>

      {/* 隱私設置抽屜 */}
      <Drawer
        title={<span className="text-white">
          {intl.formatMessage({
            id: 'page.create.info.whoCanWatch',
            defaultMessage: 'Who can watch this video'
          })}
        </span>}
        placement="bottom"
        height="60%"
        onClose={() => setPrivacyDrawerVisible(false)}
        open={privacyDrawerVisible}
        styles={{
          body: { backgroundColor: 'rgba(38, 38, 38, 1)' },
          header: {
            backgroundColor: 'rgba(38, 38, 38, 1)',
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
          },
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
        }}
      >
        <div className="space-y-1">
          {privacyOptions.map((option) => (
            <div
              key={option.key}
              className={classNames(
                "flex items-center justify-between p-4 rounded-xl cursor-pointer transition-colors",
                selectedPrivacy === option.key
                  ? "bg-purple-900/30 border-2 border-purple-600/50"
                  : "hover:bg-gray-700/50 border-2 border-transparent"
              )}
              onClick={() => handlePrivacyChange(option)}
            >
              <div className="flex items-center">
                <option.icon className="text-xl mr-3 text-gray-400" />
                <span className="font-medium text-white">{option.label}</span>
              </div>
              {selectedPrivacy === option.key && (
                <div className="w-5 h-5 bg-purple-600 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Drawer>

      {/* 標籤抽屜 */}
      <Drawer
        title={<span className="text-white">
          {intl.formatMessage({
            id: 'page.create.addHashtag',
            defaultMessage: 'Add Hashtag'
          })} {selectedTags.length > 0 && `(${selectedTags.length})`}
        </span>}
        placement="bottom"
        height="70%"
        onClose={handleHashtagDrawerClose}
        open={hashtagDrawerVisible}
        styles={{
          body: { backgroundColor: 'rgba(38, 38, 38, 1)' },
          header: {
            backgroundColor: 'rgba(38, 38, 38, 1)',
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
          },
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
        }}
      >
        <div className="mb-4">
          <Input
            placeholder={intl.formatMessage({
              id: 'page.create.searchHashtags',
              defaultMessage: 'Search hashtags...'
            })}
            value={tagSearchInput}
            onChange={(e) => setTagSearchInput(e.target.value)}
            className="h-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
          />
        </div>

        {/* 搜索中的加载状态 */}
        {isLoadingTags && (
          <div className="flex justify-center py-4">
            <Spin size="small" />
          </div>
        )}

        {/* 错误状态 */}
        {tagSearchError && (
          <div className="flex flex-col items-center justify-center py-8 text-red-400">
            <div className="text-2xl mb-2">⚠️</div>
            <p className="text-center">
              {intl.formatMessage({
                id: 'page.create.hashtag.searchError',
                defaultMessage: 'Failed to search hashtags. Please try again.'
              })}
            </p>
          </div>
        )}

        <List
          dataSource={searchedTags || []}
          renderItem={(item: { id: number; name: string }) => (
            <List.Item
              className="cursor-pointer hover:bg-gray-700/50 px-4 py-3 border-none"
              onClick={() => handleHashtagSelect(item.name)}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex-1">
                  <div className="font-medium text-white">#{item.name}</div>
                  <div className="text-sm text-gray-400">
                    {/* API暂时没有提供浏览量，可以显示一个占位文本 */}
                    {intl.formatMessage({
                      id: 'page.create.hashtag.trending',
                      defaultMessage: 'Trending hashtag'
                    })}
                  </div>
                </div>
                <Checkbox
                  checked={selectedTags.includes(item.name)}
                  onChange={() => handleHashtagSelect(item.name)}
                  className="[&_.ant-checkbox-inner]:bg-gray-700 [&_.ant-checkbox-inner]:border-gray-600"
                />
              </div>
            </List.Item>
          )}
        />

        {/* 空状态提示 */}
        {!isLoadingTags && !tagSearchError && searchedTags && searchedTags.length === 0 && tagSearchInput.trim() && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <div className="text-2xl mb-2">🔍</div>
            <p className="text-center">
              {intl.formatMessage({
                id: 'page.create.hashtag.noResults',
                defaultMessage: 'No hashtags found for "{search}"'
              }, { search: tagSearchInput.trim() })}
            </p>
          </div>
        )}
      </Drawer>

      {/* 朋友抽屜 */}
      <Drawer
        title={<span className="text-white">
          {intl.formatMessage({
            id: 'page.create.friends',
            defaultMessage: 'Friends'
          })} {selectedFriends.length > 0 && `(${selectedFriends.length})`}
        </span>}
        placement="bottom"
        height="70%"
        onClose={handleFriendsDrawerClose}
        open={friendsDrawerVisible}
        styles={{
          body: { backgroundColor: 'rgba(38, 38, 38, 1)' },
          header: {
            backgroundColor: 'rgba(38, 38, 38, 1)',
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
          },
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
        }}
      >
        <div className="mb-4">
          <Input
            placeholder={intl.formatMessage({
              id: 'page.create.searchFriends',
              defaultMessage: 'Search friends...'
            })}
            value={friendSearchInput}
            onChange={(e) => setFriendSearchInput(e.target.value)}
            className="h-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
          />
        </div>

        {/* 搜索中的加载状态 */}
        {isLoadingFriends && (
          <div className="flex justify-center py-4">
            <Spin size="small" />
          </div>
        )}

        {/* 错误状态 */}
        {friendSearchError && (
          <div className="flex flex-col items-center justify-center py-8 text-red-400">
            <div className="text-2xl mb-2">⚠️</div>
            <p className="text-center">
              {intl.formatMessage({
                id: 'page.create.friends.searchError',
                defaultMessage: 'Failed to search friends. Please try again.'
              })}
            </p>
          </div>
        )}

        <List
          dataSource={searchedFriends || []}
          renderItem={(user: { id: string; username: string; displayName: string; avatar: string; dataType: number }) => (
            <List.Item
              className="cursor-pointer hover:bg-gray-700/50 px-4 py-3 border-none"
              onClick={() => handleFriendToggle(user.id)}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <Avatar src={user.avatar} size={40} className="mr-3" />
                  <div>
                    <div className="font-medium text-white">{user.displayName}</div>
                    <div className="text-sm text-gray-400 flex items-center">
                      @{user.username}
                      {user.dataType === 2 && (
                        <span className="ml-2 text-xs bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded">
                          {intl.formatMessage({
                            id: 'page.create.friends.xUser',
                            defaultMessage: 'X User'
                          })}
                        </span>
                      )}
                      {user.dataType === 3 && (
                        <span className="ml-2 text-xs bg-purple-600/20 text-purple-400 px-1.5 py-0.5 rounded">
                          {intl.formatMessage({
                            id: 'page.create.friends.vnUser',
                            defaultMessage: 'VN User'
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Checkbox
                  checked={selectedFriends.includes(user.id)}
                  onChange={() => handleFriendToggle(user.id)}
                  className="[&_.ant-checkbox-inner]:bg-gray-700 [&_.ant-checkbox-inner]:border-gray-600"
                />
              </div>
            </List.Item>
          )}
        />

        {/* 空状态提示 */}
        {!isLoadingFriends && !friendSearchError && searchedFriends && searchedFriends.length === 0 && friendSearchInput.trim() && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <div className="text-2xl mb-2">👥</div>
            <p className="text-center">
              {intl.formatMessage({
                id: 'page.create.friends.noResults',
                defaultMessage: 'No friends found for "{search}"'
              }, { search: friendSearchInput.trim() })}
            </p>
          </div>
        )}
      </Drawer>

      {/* 草稿抽屉 */}
      <Drawer
        title={
          <div className="text-white">
            {intl.formatMessage({
              id: 'page.create.drafts.title',
              defaultMessage: 'My Drafts'
            })} ({drafts.length})
          </div>
        }
        placement="bottom"
        height="70%"
        open={draftsModalVisible}
        onClose={() => {
          console.log('📝 [DRAFTS] 关闭草稿抽屉');
          setDraftsModalVisible(false);
        }}
        styles={{
          body: { backgroundColor: 'rgba(38, 38, 38, 1)' },
          header: {
            backgroundColor: 'rgba(38, 38, 38, 1)',
            borderBottomColor: 'rgba(255, 255, 255, 0.1)',
          },
          mask: { backgroundColor: 'rgba(0, 0, 0, 0.6)' }
        }}
      >
        <>
          <div className="text-yellow-400 text-xs mb-3 p-2 bg-yellow-900/20 rounded">
            🐛 调试: 抽屉状态={draftsModalVisible ? '显示' : '隐藏'}, 草稿数量={drafts.length}
          </div>
          {drafts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
              <div className="text-4xl mb-3">📄</div>
              <p className="text-center">
                {intl.formatMessage({
                  id: 'page.create.drafts.empty',
                  defaultMessage: 'No drafts yet'
                })}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {drafts.map((draft, index) => (
                <div
                  key={`${draft.createdAt}-${index}`}
                  className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    {/* 视频缩略图或占位符 */}
                    <div className="relative w-16 h-16 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                      {draft.videoUrl ? (
                        <video
                          src={draft.videoUrl}
                          className="w-full h-full object-cover"
                          muted
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                          <MdPlayArrow className="text-lg" />
                        </div>
                      )}
                    </div>

                    {/* 草稿信息 */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white text-sm font-medium truncate">
                        {draft.coinName || intl.formatMessage({
                          id: 'page.create.drafts.untitled',
                          defaultMessage: 'Untitled'
                        })}
                      </h4>
                      {draft.symbol && (
                        <p className="text-purple-400 text-xs">${draft.symbol}</p>
                      )}
                      {draft.description && (
                        <p className="text-gray-400 text-xs mt-1 line-clamp-1">
                          {draft.description}
                        </p>
                      )}
                      <p className="text-gray-500 text-xs mt-1">
                        {formatTime(draft.createdAt)}
                      </p>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRestoreDraft(draft, index)}
                        className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors"
                        title={intl.formatMessage({
                          id: 'page.create.drafts.restore',
                          defaultMessage: 'Restore draft'
                        })}
                      >
                        <MdEdit className="text-sm" />
                      </button>
                      <button
                        onClick={() => handleDeleteDraft(index)}
                        className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white hover:bg-red-700 transition-colors"
                        title={intl.formatMessage({
                          id: 'page.create.drafts.delete',
                          defaultMessage: 'Delete draft'
                        })}
                      >
                        <MdDelete className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      </Drawer>
    </div>
  );
};

export default CreateInfoPage;
