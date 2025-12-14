import Database from 'better-sqlite3';
import * as fs from 'fs';
import * as path from 'path';
import type {
  GPSData,
  GPSDataQueryParams,
  GPSDataQueryResult,
} from '../../src/types/gps';
import type { User, Session, UserRole, UserStatus } from '../../src/types/user';
import type { PDFTemplate } from '../../src/types/pdf';

/**
 * 数据库管理器
 * 负责所有数据库操作，提供CRUD接口
 */
export class DatabaseManager {
  private db: Database.Database;

  constructor(dbPath: string) {
    // 确保数据库目录存在
    const dbDir = path.dirname(dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL'); // 启用WAL模式提高性能
  }

  /**
   * 初始化数据库，执行迁移脚本
   */
  initialize(): void {
    const migrationPath = path.join(__dirname, '../../database/migrations/001_initial_schema.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    // 执行迁移脚本
    this.db.exec(migrationSQL);

    console.log('Database initialized successfully');
  }

  // ==================== GPS数据操作 ====================

  /**
   * 插入GPS数据
   */
  insertGPSData(data: GPSData | GPSData[]): number {
    const dataArray = Array.isArray(data) ? data : [data];
    const stmt = this.db.prepare(`
      INSERT INTO gps_data 
      (vehicle_number, longitude, latitude, altitude, speed, direction, timestamp, gps_status, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insert = this.db.transaction((items: GPSData[]) => {
      for (const item of items) {
        stmt.run(
          item.vehicleNumber,
          item.longitude,
          item.latitude,
          item.altitude || null,
          item.speed || null,
          item.direction || null,
          item.timestamp,
          item.gpsStatus || null,
          item.address || null
        );
      }
    });

    insert(dataArray);
    return dataArray.length;
  }

  /**
   * 查询GPS数据（支持分页、筛选、排序）
   */
  queryGPSData(params: GPSDataQueryParams): GPSDataQueryResult {
    let sql = 'SELECT * FROM gps_data WHERE 1=1';
    const conditions: any[] = [];

    if (params.vehicleNumber) {
      sql += ' AND vehicle_number = ?';
      conditions.push(params.vehicleNumber);
    }

    if (params.startTime) {
      sql += ' AND timestamp >= ?';
      conditions.push(params.startTime);
    }

    if (params.endTime) {
      sql += ' AND timestamp <= ?';
      conditions.push(params.endTime);
    }

    // 排序
    if (params.sortBy) {
      sql += ` ORDER BY ${params.sortBy} ${params.sortOrder || 'DESC'}`;
    } else {
      sql += ' ORDER BY timestamp DESC';
    }

    // 总数查询
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as count');
    const countResult = this.db.prepare(countSql).get(...conditions) as { count: number };
    const total = countResult.count;

    // 分页查询
    sql += ' LIMIT ? OFFSET ?';
    const limit = params.pageSize || 20;
    const offset = ((params.page || 1) - 1) * limit;
    conditions.push(limit, offset);

    const data = this.db.prepare(sql).all(...conditions) as any[];

    // 转换字段名
    const formattedData: GPSData[] = data.map(row => ({
      id: row.id,
      vehicleNumber: row.vehicle_number,
      longitude: row.longitude,
      latitude: row.latitude,
      altitude: row.altitude,
      speed: row.speed,
      direction: row.direction,
      timestamp: row.timestamp,
      gpsStatus: row.gps_status,
      address: row.address,
      createdAt: row.created_at,
    }));

    return {
      data: formattedData,
      total,
      page: params.page || 1,
      pageSize: limit,
    };
  }

  /**
   * 更新GPS数据
   */
  updateGPSData(id: number, data: Partial<GPSData>): boolean {
    const fields: string[] = [];
    const values: any[] = [];

    if (data.vehicleNumber !== undefined) {
      fields.push('vehicle_number = ?');
      values.push(data.vehicleNumber);
    }
    if (data.longitude !== undefined) {
      fields.push('longitude = ?');
      values.push(data.longitude);
    }
    if (data.latitude !== undefined) {
      fields.push('latitude = ?');
      values.push(data.latitude);
    }
    if (data.altitude !== undefined) {
      fields.push('altitude = ?');
      values.push(data.altitude);
    }
    if (data.speed !== undefined) {
      fields.push('speed = ?');
      values.push(data.speed);
    }
    if (data.direction !== undefined) {
      fields.push('direction = ?');
      values.push(data.direction);
    }
    if (data.timestamp !== undefined) {
      fields.push('timestamp = ?');
      values.push(data.timestamp);
    }
    if (data.gpsStatus !== undefined) {
      fields.push('gps_status = ?');
      values.push(data.gpsStatus);
    }
    if (data.address !== undefined) {
      fields.push('address = ?');
      values.push(data.address);
    }

    if (fields.length === 0) return false;

    values.push(id);
    const sql = `UPDATE gps_data SET ${fields.join(', ')} WHERE id = ?`;
    const result = this.db.prepare(sql).run(...values);

    return result.changes > 0;
  }

  /**
   * 删除GPS数据
   */
  deleteGPSData(id: number | number[]): boolean {
    const ids = Array.isArray(id) ? id : [id];
    const placeholders = ids.map(() => '?').join(',');
    const sql = `DELETE FROM gps_data WHERE id IN (${placeholders})`;
    const result = this.db.prepare(sql).run(...ids);

    return result.changes > 0;
  }

  /**
   * 批量插入GPS数据（使用事务）
   */
  batchInsertGPSData(data: GPSData[]): { success: number; failed: number } {
    const stmt = this.db.prepare(`
      INSERT INTO gps_data 
      (vehicle_number, longitude, latitude, altitude, speed, direction, timestamp, gps_status, address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = this.db.transaction((items: GPSData[]) => {
      let success = 0;
      let failed = 0;

      for (const item of items) {
        try {
          stmt.run(
            item.vehicleNumber,
            item.longitude,
            item.latitude,
            item.altitude || null,
            item.speed || null,
            item.direction || null,
            item.timestamp,
            item.gpsStatus || null,
            item.address || null
          );
          success++;
        } catch (error) {
          failed++;
          console.error('Insert failed:', error);
        }
      }

      return { success, failed };
    });

    return insertMany(data);
  }

  // ==================== 用户操作 ====================

  /**
   * 创建用户
   */
  createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const stmt = this.db.prepare(`
      INSERT INTO users (username, password, role, status)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(user.username, user.password, user.role, user.status);

    return {
      id: result.lastInsertRowid as number,
      ...user,
    };
  }

  /**
   * 根据用户名查询用户
   */
  getUserByUsername(username: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE username = ?');
    const row = stmt.get(username) as any;

    if (!row) return null;

    return {
      id: row.id,
      username: row.username,
      password: row.password,
      role: row.role as UserRole,
      status: row.status as UserStatus,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * 根据ID查询用户
   */
  getUserById(id: number): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
    const row = stmt.get(id) as any;

    if (!row) return null;

    return {
      id: row.id,
      username: row.username,
      password: row.password,
      role: row.role as UserRole,
      status: row.status as UserStatus,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * 获取所有用户
   */
  getAllUsers(): User[] {
    const stmt = this.db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    const rows = stmt.all() as any[];

    return rows.map(row => ({
      id: row.id,
      username: row.username,
      password: row.password,
      role: row.role as UserRole,
      status: row.status as UserStatus,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * 更新用户
   */
  updateUser(id: number, user: Partial<User>): User {
    const fields: string[] = [];
    const values: any[] = [];

    if (user.username !== undefined) {
      fields.push('username = ?');
      values.push(user.username);
    }
    if (user.password !== undefined) {
      fields.push('password = ?');
      values.push(user.password);
    }
    if (user.role !== undefined) {
      fields.push('role = ?');
      values.push(user.role);
    }
    if (user.status !== undefined) {
      fields.push('status = ?');
      values.push(user.status);
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    this.db.prepare(sql).run(...values);

    return this.getUserById(id)!;
  }

  /**
   * 删除用户
   */
  deleteUser(id: number): boolean {
    const stmt = this.db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);

    return result.changes > 0;
  }

  // ==================== 会话操作 ====================

  /**
   * 创建会话
   */
  createSession(userId: number, token: string, expiresAt: string): Session {
    const stmt = this.db.prepare(`
      INSERT INTO user_sessions (user_id, token, expires_at)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(userId, token, expiresAt);

    return {
      id: result.lastInsertRowid as number,
      userId,
      token,
      expiresAt,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * 根据token查询会话
   */
  getSessionByToken(token: string): Session | null {
    const stmt = this.db.prepare('SELECT * FROM user_sessions WHERE token = ?');
    const row = stmt.get(token) as any;

    if (!row) return null;

    return {
      id: row.id,
      userId: row.user_id,
      token: row.token,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    };
  }

  /**
   * 删除会话
   */
  deleteSession(token: string): boolean {
    const stmt = this.db.prepare('DELETE FROM user_sessions WHERE token = ?');
    const result = stmt.run(token);

    return result.changes > 0;
  }

  /**
   * 删除过期会话
   */
  deleteExpiredSessions(): number {
    const stmt = this.db.prepare('DELETE FROM user_sessions WHERE expires_at < ?');
    const result = stmt.run(new Date().toISOString());

    return result.changes;
  }

  // ==================== PDF模板操作 ====================

  /**
   * 创建PDF模板
   */
  createPDFTemplate(template: Omit<PDFTemplate, 'id' | 'createdAt' | 'updatedAt'>): PDFTemplate {
    const stmt = this.db.prepare(`
      INSERT INTO pdf_templates (name, template_config, is_default)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(
      template.name,
      JSON.stringify(template.templateConfig),
      template.isDefault ? 1 : 0
    );

    return {
      id: result.lastInsertRowid as number,
      ...template,
    };
  }

  /**
   * 获取PDF模板
   */
  getPDFTemplate(id: number): PDFTemplate | null {
    const stmt = this.db.prepare('SELECT * FROM pdf_templates WHERE id = ?');
    const row = stmt.get(id) as any;

    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      templateConfig: JSON.parse(row.template_config),
      isDefault: row.is_default === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * 获取所有PDF模板
   */
  getAllPDFTemplates(): PDFTemplate[] {
    const stmt = this.db.prepare('SELECT * FROM pdf_templates ORDER BY created_at DESC');
    const rows = stmt.all() as any[];

    return rows.map(row => ({
      id: row.id,
      name: row.name,
      templateConfig: JSON.parse(row.template_config),
      isDefault: row.is_default === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * 获取默认PDF模板
   */
  getDefaultPDFTemplate(): PDFTemplate | null {
    const stmt = this.db.prepare('SELECT * FROM pdf_templates WHERE is_default = 1 LIMIT 1');
    const row = stmt.get() as any;

    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      templateConfig: JSON.parse(row.template_config),
      isDefault: true,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * 更新PDF模板
   */
  updatePDFTemplate(id: number, template: Partial<PDFTemplate>): PDFTemplate {
    const fields: string[] = [];
    const values: any[] = [];

    if (template.name !== undefined) {
      fields.push('name = ?');
      values.push(template.name);
    }
    if (template.templateConfig !== undefined) {
      fields.push('template_config = ?');
      values.push(JSON.stringify(template.templateConfig));
    }
    if (template.isDefault !== undefined) {
      fields.push('is_default = ?');
      values.push(template.isDefault ? 1 : 0);
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const sql = `UPDATE pdf_templates SET ${fields.join(', ')} WHERE id = ?`;
    this.db.prepare(sql).run(...values);

    return this.getPDFTemplate(id)!;
  }

  /**
   * 删除PDF模板
   */
  deletePDFTemplate(id: number): boolean {
    const stmt = this.db.prepare('DELETE FROM pdf_templates WHERE id = ?');
    const result = stmt.run(id);

    return result.changes > 0;
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    this.db.close();
  }
}
