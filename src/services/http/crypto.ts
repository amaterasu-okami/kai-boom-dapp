// utils/crypto.ts
import * as CryptoJS from 'crypto-js';

// 加密密钥 (可以放在环境变量或配置文件中)
const loginKey1 = `Dr1k`;
const loginKey2 = `Sacb`;
const loginKey3 = `d6CY`;
const loginKey4 = `iIL3`;
const loginKey5 = `PScD2g==`;

export const loginKey = `${loginKey1}${loginKey2}${loginKey3}${loginKey4}${loginKey5}`;

/**
 * 生成API请求签名 - 用于登录端点加密
 * @param data 要加密的数据
 * @returns Base64编码的加密签名
 */
export function cipherTextBase64(data: string): string {
  const encrypted = CryptoJS.AES.encrypt(data, CryptoJS.enc.Base64.parse(loginKey), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  const cipherTextBase64 = encrypted.ciphertext.toString(CryptoJS.enc.Base64);
  return cipherTextBase64;
}

/**
 * 将GET请求参数转换为签名字符串
 * @param params 请求参数对象
 * @returns 参数字符串
 */
export const getParamsSign = (params: any): string => {
  const data = Object.keys(params || {});
  let str = '';
  data.forEach((item: any, index) => {
    str += item + '=' + params[item] + (data.length - 1 !== index ? '&' : '');
  });
  return str;
};

/**
 * 递归解码URL编码的数据
 * @param data 要解码的数据
 * @returns 解码后的数据
 */
export const decodeValues = (data: any): any => {
  if (typeof data === 'string') {
    return decodeURIComponent(data);
  } else if (Array.isArray(data)) {
    return data.map((item) => decodeValues(item));
  } else if (typeof data === 'object' && data !== null) {
    return Object.keys(data).reduce(
      (acc, key) => {
        acc[key] = decodeValues(data[key]);
        return acc;
      },
      {} as Record<string, any>,
    );
  }
  return data;
};