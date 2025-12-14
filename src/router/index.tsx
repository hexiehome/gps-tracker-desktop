import React from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout/Layout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { Login } from '../pages/Login/Login';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { DataGenerate } from '../pages/DataManagement/DataGenerate/DataGenerate';
import { DataImport } from '../pages/DataManagement/DataImport/DataImport';
import { DataQuery } from '../pages/DataManagement/DataQuery/DataQuery';
import { MapView } from '../pages/MapView/MapView';
import { Statistics } from '../pages/Statistics/Statistics';
import { ReportExport } from '../pages/ReportExport/ReportExport';
import { UserManagement } from '../pages/UserManagement/UserManagement';

/**
 * 路由配置
 */
export const router = createHashRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'data',
        children: [
          {
            index: true,
            element: <Navigate to="/data/generate" replace />,
          },
          {
            path: 'generate',
            element: <DataGenerate />,
          },
          {
            path: 'import',
            element: <DataImport />,
          },
          {
            path: 'query',
            element: <DataQuery />,
          },
        ],
      },
      {
        path: 'map',
        element: <MapView />,
      },
      {
        path: 'statistics',
        element: <Statistics />,
      },
      {
        path: 'report',
        element: <ReportExport />,
      },
      {
        path: 'users',
        element: (
          <ProtectedRoute requiredRole="admin">
            <UserManagement />
          </ProtectedRoute>
        ),
      },
      {
        path: 'settings',
        element: <div>设置页面开发中...</div>,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
