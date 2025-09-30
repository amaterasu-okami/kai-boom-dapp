import React, { useState } from 'react';
import { useIntl, history } from '@umijs/max';
import { NavBar } from '@/layouts/navbar';
import PageHeader from '@/components/pageHeader';
import LoadImage from '@/components/loadImage';
import { Input } from 'antd';
import { MdArrowBackIos } from 'react-icons/md';
import { IoSearchOutline } from 'react-icons/io5';
import { FaPlus, FaCheck } from 'react-icons/fa';

// 用户数据接口
interface AddTokenUser {
  id: string;
  name: string;
  avatar: string;
  tokenBalance: string;
  tokenSymbol: string;
  isAdded: boolean;
}

// 生成 mock 用户数据
const generateMockUsers = (): AddTokenUser[] => {
  const users: AddTokenUser[] = [
    {
      id: '1',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=6366f1&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '2',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=8b5cf6&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '3',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=ec4899&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '4',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=f59e0b&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '5',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=10b981&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '6',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=3b82f6&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '7',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=ef4444&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: false,
    },
    {
      id: '8',
      name: 'Blanchett',
      avatar: 'https://ui-avatars.com/api/?name=Blanchett&background=6366f1&color=fff',
      tokenBalance: '789,123.1951',
      tokenSymbol: 'TOK',
      isAdded: true, // 最后一个设为已添加状态
    },
  ];

  return users;
};

const AddTokenPage: React.FC = () => {
  const intl = useIntl();
  const [searchValue, setSearchValue] = useState<string>('');
  const [users, setUsers] = useState<AddTokenUser[]>(generateMockUsers());

  // 处理返回按钮
  const handleBack = () => {
    history.back();
  };

  // 处理搜索输入变化
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  // 处理添加/取消添加代币
  const handleToggleAdd = (userId: string) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === userId
          ? { ...user, isAdded: !user.isAdded }
          : user
      )
    );
  };

  // 根据搜索值过滤用户
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    user.tokenSymbol.toLowerCase().includes(searchValue.toLowerCase())
  );

  // 用户项组件
  const UserItem: React.FC<{ user: AddTokenUser }> = ({ user }) => (
    <div className="user-item flex items-center px-6 py-4 hover:bg-gray-900/30 active:bg-gray-800/50 transition-colors duration-200">
      {/* 用户头像 */}
      <div className="flex-shrink-0 mr-4">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-700 border-2 border-purple-500/30">
          <LoadImage
            image={user.avatar}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* 用户信息 */}
      <div className="flex-1 min-w-0">
        <div className="text-white font-medium text-lg mb-1">
          {user.name}
        </div>
        <div className="flex items-center text-green-400 text-sm">
          <span className="text-yellow-500 mr-1">💰</span>
          <span className="font-mono font-medium">{user.tokenBalance}</span>
          <span className="ml-1 text-green-300">{user.tokenSymbol}</span>
        </div>
      </div>

      {/* 添加按钮 */}
      <div className="flex-shrink-0 ml-4">
        <button
          onClick={() => handleToggleAdd(user.id)}
          className={`
            add-button w-16 h-8 rounded-full flex items-center justify-center transition-all duration-200 font-medium
            ${user.isAdded
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-purple-600 hover:bg-purple-700 text-white hover:scale-105'
            }
          `}
        >
          {user.isAdded ? (
            <FaCheck className="w-4 h-4" />
          ) : (
            <FaPlus className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <NavBar>
      <div className="flex flex-col h-full bg-black text-white">
        {/* Header */}
        <PageHeader
          title={{
            title: intl.formatMessage({
              id: 'page.add.title',
              defaultMessage: 'Add'
            }),
            leftIcon: {
              asset: MdArrowBackIos,
              onClick: handleBack,
            }
          }}
        />

        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* 用户列表 */}
          <div className="flex-1 overflow-y-auto user-list">
            <div className="pb-24"> {/* 为底部搜索框留出空间 */}
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <UserItem key={user.id} user={user} />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-6">
                  <div className="text-gray-400 text-lg mb-2">
                    {intl.formatMessage({
                      id: 'page.add.noResults',
                      defaultMessage: 'No results found'
                    })}
                  </div>
                  <div className="text-gray-500 text-sm text-center">
                    {intl.formatMessage({
                      id: 'page.add.noResultsDescription',
                      defaultMessage: 'Try searching with different keywords'
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 底部搜索框 */}
          <div className="absolute bottom-0 left-0 right-0 bg-black/95 backdrop-blur-sm border-t border-gray-800 p-4 z-10">
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                <IoSearchOutline className="w-5 h-5 text-gray-400" />
              </div>
              <Input
                value={searchValue}
                onChange={handleSearchChange}
                placeholder={intl.formatMessage({
                  id: 'page.add.searchPlaceholder',
                  defaultMessage: 'Search...'
                })}
                className="search-input"
                allowClear
                style={{
                  backgroundColor: '#374151',
                  borderColor: '#4B5563',
                  color: 'white',
                  borderRadius: '16px',
                  paddingLeft: '48px',
                  paddingRight: '16px',
                  height: '48px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </NavBar>
  );
};

export default AddTokenPage;