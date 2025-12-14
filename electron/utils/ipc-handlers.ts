import { ipcMain, dialog, shell } from 'electron';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { IPCChannel } from '../../src/types/ipc';
import type { GPSDataQueryParams } from '../../src/types/gps';
import type { LoginRequest, User } from '../../src/types/user';

/**
 * 设置所有IPC处理器
 */
export function setupIPCHandlers(dbManager: any) {
  // 检查数据库是否可用的辅助函数
  const checkDatabase = () => {
    if (!dbManager) {
      throw new Error('数据库不可用。请安装 Python 并运行 "npm rebuild better-sqlite3" 来启用数据库功能。');
    }
  };
  // ==================== 数据库操作 ====================

  ipcMain.handle(IPCChannel.DB_QUERY, async (_, params: GPSDataQueryParams) => {
    try {
      checkDatabase();
      return dbManager!.queryGPSData(params);
    } catch (error: any) {
      console.error('DB_QUERY error:', error);
      throw new Error(`查询失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.DB_INSERT, async (_, data) => {
    try {
      checkDatabase();
      return dbManager!.insertGPSData(data);
    } catch (error: any) {
      console.error('DB_INSERT error:', error);
      throw new Error(`插入失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.DB_UPDATE, async (_, id: number, data) => {
    try {
      checkDatabase();
      return dbManager!.updateGPSData(id, data);
    } catch (error: any) {
      console.error('DB_UPDATE error:', error);
      throw new Error(`更新失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.DB_DELETE, async (_, id) => {
    try {
      checkDatabase();
      return dbManager!.deleteGPSData(id);
    } catch (error: any) {
      console.error('DB_DELETE error:', error);
      throw new Error(`删除失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.DB_BATCH_INSERT, async (_, data) => {
    try {
      console.log('🎯 IPC DB_BATCH_INSERT called with', data?.length || 0, 'records');
      checkDatabase();
      const result = dbManager!.batchInsertGPSData(data);
      console.log('🎯 IPC DB_BATCH_INSERT result:', result);
      return result;
    } catch (error: any) {
      console.error('DB_BATCH_INSERT error:', error);
      throw new Error(`批量插入失败: ${error.message}`);
    }
  });

  // ==================== 用户操作 ====================

  ipcMain.handle(IPCChannel.USER_LOGIN, async (_, req: LoginRequest) => {
    try {
      checkDatabase();
      const user = dbManager!.getUserByUsername(req.username);
      if (!user || user.status !== 'active') {
        throw new Error('用户不存在或已被禁用');
      }

      const isValid = await bcrypt.compare(req.password, user.password!);
      if (!isValid) {
        throw new Error('用户名或密码错误');
      }

      // 生成token
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24小时过期

      dbManager!.createSession(user.id!, token, expiresAt.toISOString());

      return {
        token,
        user: { ...user, password: undefined },
        expiresAt: expiresAt.toISOString(),
      };
    } catch (error: any) {
      console.error('USER_LOGIN error:', error);
      throw error;
    }
  });

  ipcMain.handle(IPCChannel.USER_LOGOUT, async (_, token: string) => {
    try {
      checkDatabase();
      return dbManager!.deleteSession(token);
    } catch (error: any) {
      console.error('USER_LOGOUT error:', error);
      throw new Error(`登出失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.USER_GET_CURRENT, async (_, token: string) => {
    try {
      checkDatabase();
      const session = dbManager!.getSessionByToken(token);
      if (!session || new Date(session.expiresAt) < new Date()) {
        return null;
      }
      const user = dbManager!.getUserById(session.userId);
      return user ? { ...user, password: undefined } : null;
    } catch (error: any) {
      console.error('USER_GET_CURRENT error:', error);
      return null;
    }
  });

  ipcMain.handle(IPCChannel.USER_LIST, async () => {
    try {
      checkDatabase();
      return dbManager!.getAllUsers().map((u: any) => ({ ...u, password: undefined }));
    } catch (error: any) {
      console.error('USER_LIST error:', error);
      throw new Error(`获取用户列表失败: ${error.message}`);
    }
  });

  ipcMain.handle(
    IPCChannel.USER_CREATE,
    async (_, user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        checkDatabase();
        const hashedPassword = await bcrypt.hash(user.password!, 10);
        const newUser = dbManager!.createUser({ ...user, password: hashedPassword });
        return { ...newUser, password: undefined };
      } catch (error: any) {
        console.error('USER_CREATE error:', error);
        throw new Error(`创建用户失败: ${error.message}`);
      }
    }
  );

  ipcMain.handle(IPCChannel.USER_UPDATE, async (_, id: number, user: Partial<User>) => {
    try {
      checkDatabase();
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 10);
      }
      const updatedUser = dbManager!.updateUser(id, user);
      return { ...updatedUser, password: undefined };
    } catch (error: any) {
      console.error('USER_UPDATE error:', error);
      throw new Error(`更新用户失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.USER_DELETE, async (_, id: number) => {
    try {
      checkDatabase();
      return dbManager!.deleteUser(id);
    } catch (error: any) {
      console.error('USER_DELETE error:', error);
      throw new Error(`删除用户失败: ${error.message}`);
    }
  });

  // ==================== 文件操作 ====================

  ipcMain.handle(IPCChannel.FILE_OPEN_DIALOG, async (_, options?: any) => {
    try {
      const result = await dialog.showOpenDialog({
        filters: [
          { name: 'Excel文件', extensions: ['xlsx', 'xls'] },
          { name: '所有文件', extensions: ['*'] },
        ],
        ...options,
      });
      return result.canceled ? null : result.filePaths;
    } catch (error: any) {
      console.error('FILE_OPEN_DIALOG error:', error);
      throw new Error(`打开文件对话框失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.FILE_SAVE_DIALOG, async (_, options?: any) => {
    try {
      const result = await dialog.showSaveDialog({
        filters: [
          { name: 'Excel文件', extensions: ['xlsx'] },
          { name: 'PDF文件', extensions: ['pdf'] },
        ],
        ...options,
      });
      return result.canceled ? null : result.filePath || null;
    } catch (error: any) {
      console.error('FILE_SAVE_DIALOG error:', error);
      throw new Error(`保存文件对话框失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.FILE_READ_EXCEL, async (_, filePath: string) => {
    try {
      const ExcelJS = require('exceljs');
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);

      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        throw new Error('Excel文件中没有工作表');
      }

      const data: any[] = [];
      const errors: Array<{ row: number; message: string }> = [];
      let successCount = 0;
      let errorCount = 0;

      // 跳过表头，从第二行开始读取
      worksheet.eachRow((row: any, rowNumber: number) => {
        if (rowNumber === 1) return; // 跳过表头

        try {
          const vehicleNumber = row.getCell(1).value?.toString() || '';
          const longitude = Number(row.getCell(2).value);
          const latitude = Number(row.getCell(3).value);
          const timestamp = row.getCell(4).value?.toString() || '';
          const speed = Number(row.getCell(5).value) || 0;
          const direction = Number(row.getCell(6).value) || 0;
          const address = row.getCell(7).value?.toString() || '';

          // 基本验证
          if (!vehicleNumber || isNaN(longitude) || isNaN(latitude)) {
            errors.push({ row: rowNumber, message: '数据格式错误' });
            errorCount++;
          } else {
            data.push({
              vehicleNumber,
              longitude,
              latitude,
              timestamp,
              speed,
              direction,
              address,
            });
            successCount++;
          }
        } catch (error: any) {
          errors.push({ row: rowNumber, message: `解析错误: ${error.message}` });
          errorCount++;
        }
      });

      return {
        data,
        successCount,
        errorCount,
        errors,
      };
    } catch (error: any) {
      console.error('FILE_READ_EXCEL error:', error);
      throw error;
    }
  });

  ipcMain.handle(IPCChannel.FILE_WRITE_EXCEL, async (_, filePath: string, data: any) => {
    try {
      const ExcelJS = require('exceljs');
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('GPS数据');

      // 设置列
      worksheet.columns = [
        { header: '车牌号', key: 'vehicleNumber', width: 15 },
        { header: '经度', key: 'longitude', width: 12 },
        { header: '纬度', key: 'latitude', width: 12 },
        { header: '时间戳', key: 'timestamp', width: 20 },
        { header: '速度(km/h)', key: 'speed', width: 12 },
        { header: '方向', key: 'direction', width: 10 },
        { header: '地址', key: 'address', width: 30 },
      ];

      // 添加数据行
      if (Array.isArray(data)) {
        data.forEach((row: any) => {
          worksheet.addRow(row);
        });
      }

      // 设置表头样式
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };

      // 保存文件
      await workbook.xlsx.writeFile(filePath);
      return { success: true, filePath };
    } catch (error: any) {
      console.error('FILE_WRITE_EXCEL error:', error);
      throw error;
    }
  });

  ipcMain.handle(IPCChannel.FILE_OPEN_PATH, async (_, filePath: string) => {
    try {
      await shell.openPath(filePath);
    } catch (error: any) {
      console.error('FILE_OPEN_PATH error:', error);
      throw new Error(`打开文件失败: ${error.message}`);
    }
  });

  // ==================== 地图服务 ====================

  ipcMain.handle(IPCChannel.MAP_GEOCODE, async (_, _address: string) => {
    try {
      // TODO: 实现地理编码逻辑
      // 这将在后续任务中实现
      throw new Error('地理编码功能尚未实现');
    } catch (error: any) {
      console.error('MAP_GEOCODE error:', error);
      throw error;
    }
  });

  ipcMain.handle(IPCChannel.MAP_REVERSE_GEOCODE, async (_, _lng: number, _lat: number) => {
    try {
      // TODO: 实现逆地理编码逻辑
      // 这将在后续任务中实现
      throw new Error('逆地理编码功能尚未实现');
    } catch (error: any) {
      console.error('MAP_REVERSE_GEOCODE error:', error);
      throw error;
    }
  });

  // ==================== PDF导出 ====================

  ipcMain.handle(IPCChannel.PDF_EXPORT, async (_, _params: any) => {
    try {
      // TODO: 实现PDF导出逻辑
      // 这将在后续任务中实现
      throw new Error('PDF导出功能尚未实现');
    } catch (error: any) {
      console.error('PDF_EXPORT error:', error);
      throw error;
    }
  });

  // ==================== 应用配置 ====================

  ipcMain.handle(IPCChannel.APP_GET_CONFIG, async (_, _key: string) => {
    try {
      // TODO: 实现配置读取逻辑
      // 这将在后续任务中实现
      return null;
    } catch (error: any) {
      console.error('APP_GET_CONFIG error:', error);
      throw new Error(`获取配置失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.APP_SET_CONFIG, async (_, _key: string, _value: any) => {
    try {
      // TODO: 实现配置保存逻辑
      // 这将在后续任务中实现
      return true;
    } catch (error: any) {
      console.error('APP_SET_CONFIG error:', error);
      throw new Error(`保存配置失败: ${error.message}`);
    }
  });

  ipcMain.handle(IPCChannel.APP_GET_PATH, async (_, name: 'userData' | 'temp' | 'downloads') => {
    try {
      const { app } = require('electron');
      return app.getPath(name);
    } catch (error: any) {
      console.error('APP_GET_PATH error:', error);
      throw new Error(`获取路径失败: ${error.message}`);
    }
  });
}
