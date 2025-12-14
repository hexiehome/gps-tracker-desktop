/**
 * 模拟数据库管理器 - 使用内存存储
 * 用于在 better-sqlite3 编译失败时提供基本功能
 */

import * as bcrypt from 'bcryptjs';
import type { GPSData, GPSDataQueryParams, GPSDataQueryResult } from '../../src/types/gps';
import type { User, Session } from '../../src/types/user';

export class MockDatabaseManager {
  private users: Map<number, User> = new Map();
  private sessions: Map<string, Session> = new Map();
  private gpsData: Map<number, GPSData> = new Map();
  private nextUserId = 1;
  private nextSessionId = 1;
  private nextGpsId = 1;

  constructor() {
    this.initializeDefaultData();
  }

  /**
   * 初始化默认数据
   */
  private async initializeDefaultData() {
    // 创建默认管理员账户
    const hashedPassword = await bcrypt.hash('admin', 10);
    this.users.set(this.nextUserId, {
      id: this.nextUserId++,
      username: 'admin',
      password: hashedPassword,
      realName: '系统管理员',
      role: 'admin' as any,
      status: 'active' as any,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    console.log('✅ Mock database initialized with default admin user');
    console.log('   Username: admin');
    console.log('   Password: admin');
  }

  initialize() {
    // 初始化已在构造函数中完成
  }

  close() {
    // 内存数据库不需要关闭
  }

  // ==================== 用户操作 ====================

  getUserByUsername(username: string): User | undefined {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  getUserById(id: number): User | undefined {
    return this.users.get(id);
  }

  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const newUser: User = {
      ...user,
      id: this.nextUserId++,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.users.set(newUser.id!, newUser);
    return newUser;
  }

  updateUser(id: number, updates: Partial<User>): User {
    const user = this.users.get(id);
    if (!user) {
      throw new Error('User not found');
    }
    const updatedUser = {
      ...user,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  deleteUser(id: number): boolean {
    return this.users.delete(id);
  }

  // ==================== 会话操作 ====================

  createSession(userId: number, token: string, expiresAt: string): Session {
    const session: Session = {
      id: this.nextSessionId++,
      userId,
      token,
      expiresAt,
      createdAt: new Date().toISOString(),
    };
    this.sessions.set(token, session);
    return session;
  }

  getSessionByToken(token: string): Session | undefined {
    return this.sessions.get(token);
  }

  deleteSession(token: string): boolean {
    return this.sessions.delete(token);
  }

  // ==================== GPS数据操作 ====================

  queryGPSData(params: GPSDataQueryParams): GPSDataQueryResult {
    console.log(`🔍 Querying GPS data. Total records in DB: ${this.gpsData.size}`);
    console.log('Query params:', JSON.stringify(params, null, 2));
    
    let data = Array.from(this.gpsData.values());
    console.log(`Initial data count: ${data.length}`);

    // 应用过滤条件
    if (params.vehicleNumber) {
      data = data.filter(d => d.vehicleNumber.includes(params.vehicleNumber!));
      console.log(`After vehicleNumber filter: ${data.length}`);
    }
    if (params.startTime) {
      data = data.filter(d => d.timestamp >= params.startTime!);
      console.log(`After startTime filter: ${data.length}`);
    }
    if (params.endTime) {
      data = data.filter(d => d.timestamp <= params.endTime!);
      console.log(`After endTime filter: ${data.length}`);
    }

    // 排序
    if (params.sortBy) {
      data.sort((a, b) => {
        const aVal = (a as any)[params.sortBy!];
        const bVal = (b as any)[params.sortBy!];
        const order = params.sortOrder === 'asc' ? 1 : -1;
        
        if (aVal < bVal) return -1 * order;
        if (aVal > bVal) return 1 * order;
        return 0;
      });
    }

    const total = data.length;
    const page = params.page || 1;
    const pageSize = params.pageSize || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    console.log(`✅ Query result: ${data.slice(start, end).length} records (page ${page}, total ${total})`);

    return {
      data: data.slice(start, end),
      total,
      page,
      pageSize,
    };
  }

  insertGPSData(data: GPSData | GPSData[]): number {
    const items = Array.isArray(data) ? data : [data];
    items.forEach(item => {
      const id = this.nextGpsId++;
      this.gpsData.set(id, { ...item, id });
    });
    return items.length;
  }

  updateGPSData(id: number, data: Partial<GPSData>): boolean {
    const existing = this.gpsData.get(id);
    if (!existing) return false;
    this.gpsData.set(id, { ...existing, ...data, id });
    return true;
  }

  deleteGPSData(id: number | number[]): boolean {
    const ids = Array.isArray(id) ? id : [id];
    ids.forEach(i => this.gpsData.delete(i));
    return true;
  }

  batchInsertGPSData(data: GPSData[]): { success: number; failed: number } {
    console.log(`📥 Batch inserting ${data.length} GPS records...`);
    const success = this.insertGPSData(data);
    console.log(`✅ Successfully inserted ${success} records. Total records: ${this.gpsData.size}`);
    return { success, failed: 0 };
  }
}
