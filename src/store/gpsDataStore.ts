import { create } from 'zustand';
import type { GPSData, GPSDataQueryParams, GPSDataQueryResult } from '../types/gps';

interface GPSDataState {
  data: GPSData[];
  total: number;
  isLoading: boolean;
  error: string | null;
  queryParams: GPSDataQueryParams;

  // Actions
  query: (params: GPSDataQueryParams) => Promise<void>;
  insert: (data: Omit<GPSData, 'id'>) => Promise<number>;
  update: (id: number, data: Partial<GPSData>) => Promise<void>;
  deleteData: (id: number) => Promise<void>;
  batchInsert: (data: Omit<GPSData, 'id'>[]) => Promise<number>;
  setQueryParams: (params: Partial<GPSDataQueryParams>) => void;
  clearError: () => void;
  reset: () => void;
}

const defaultQueryParams: GPSDataQueryParams = {
  page: 1,
  pageSize: 50,
  sortBy: 'timestamp',
  sortOrder: 'desc',
};

export const useGPSDataStore = create<GPSDataState>((set, get) => ({
  data: [],
  total: 0,
  isLoading: false,
  error: null,
  queryParams: defaultQueryParams,

  query: async (params: GPSDataQueryParams) => {
    set({ isLoading: true, error: null, queryParams: params });

    try {
      const result: GPSDataQueryResult = await window.electronAPI.db.query(params);

      set({
        data: result.data,
        total: result.total,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        data: [],
        total: 0,
        isLoading: false,
        error: error.message || '查询失败',
      });
      throw error;
    }
  },

  insert: async (data: Omit<GPSData, 'id'>) => {
    set({ isLoading: true, error: null });

    try {
      const id = await window.electronAPI.db.insert(data);

      // 重新查询当前页
      const { queryParams } = get();
      await get().query(queryParams);

      set({ isLoading: false });
      return id;
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '插入失败',
      });
      throw error;
    }
  },

  update: async (id: number, data: Partial<GPSData>) => {
    set({ isLoading: true, error: null });

    try {
      await window.electronAPI.db.update(id, data);

      // 重新查询当前页
      const { queryParams } = get();
      await get().query(queryParams);

      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '更新失败',
      });
      throw error;
    }
  },

  deleteData: async (id: number) => {
    set({ isLoading: true, error: null });

    try {
      await window.electronAPI.db.delete(id);

      // 重新查询当前页
      const { queryParams } = get();
      await get().query(queryParams);

      set({ isLoading: false });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || '删除失败',
      });
      throw error;
    }
  },

  batchInsert: async (data: Omit<GPSData, 'id'>[]) => {
    console.log('🔵 Store batchInsert called with', data.length, 'records');
    set({ isLoading: true, error: null });

    try {
      console.log('🔵 Calling window.electronAPI.db.batchInsert...');
      const result = await window.electronAPI.db.batchInsert(data);
      console.log('🔵 batchInsert result:', result);
      const count = typeof result === 'number' ? result : result.success;

      // 重新查询当前页
      console.log('🔵 Re-querying data...');
      const { queryParams } = get();
      await get().query(queryParams);

      set({ isLoading: false });
      console.log('🔵 batchInsert completed, count:', count);
      return count;
    } catch (error: any) {
      console.error('🔴 batchInsert error:', error);
      set({
        isLoading: false,
        error: error.message || '批量插入失败',
      });
      throw error;
    }
  },

  setQueryParams: (params: Partial<GPSDataQueryParams>) => {
    set((state) => ({
      queryParams: { ...state.queryParams, ...params },
    }));
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set({
      data: [],
      total: 0,
      isLoading: false,
      error: null,
      queryParams: defaultQueryParams,
    });
  },
}));
