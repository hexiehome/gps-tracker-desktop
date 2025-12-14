/**
 * 用户角色枚举
 */
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

/**
 * 用户状态枚举
 */
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

/**
 * 用户实体类型
 */
export interface User {
  id?: number;
  username: string;
  password?: string; // 仅在创建/更新时使用
  realName?: string; // 真实姓名
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * 登录请求
 */
export interface LoginRequest {
  username: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  token: string;
  user: Omit<User, 'password'>;
  expiresAt: string;
}

/**
 * 会话信息
 */
export interface Session {
  id: number;
  userId: number;
  token: string;
  expiresAt: string;
  createdAt: string;
}
