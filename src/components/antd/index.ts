/**
 * Antd 组件按需导入工具
 * 减少 bundle 大小，提升加载性能
 */

import Button from 'antd/es/button';
import Input from 'antd/es/input';
import message from 'antd/es/message';
import Modal from 'antd/es/modal';
import Drawer from 'antd/es/drawer';
import Upload from 'antd/es/upload';
import Spin from 'antd/es/spin';
import Empty from 'antd/es/empty';
import Switch from 'antd/es/switch';
import List from 'antd/es/list';
import Avatar from 'antd/es/avatar';
import Checkbox from 'antd/es/checkbox';
import Tooltip from 'antd/es/tooltip';

// 导出组件
export {
  Button,
  Input,
  message,
  Modal,
  Drawer,
  Upload,
  Spin,
  Empty,
  Switch,
  List,
  Avatar,
  Checkbox,
  Tooltip
};

// 复合组件
export const { TextArea } = Input;

// 类型导出
export type {
  ButtonProps,
  InputProps,
  ModalProps,
  DrawerProps,
  UploadProps,
  UploadFile
} from 'antd';

export type { RcFile } from 'antd/es/upload/interface';
