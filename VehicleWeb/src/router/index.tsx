import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';

import P_home from '../pages/p-home';
import P_news from '../pages/p-news';
import P_second_hand from '../pages/p-second_hand';
import P_second_hand_publish from '../pages/p-second_hand_publish';
import P_modification from '../pages/p-modification';
import P_compare from '../pages/p-compare';
import P_maintenance from '../pages/p-maintenance';

import P_detail from '../pages/p-detail';
import P_search_result from '../pages/p-search_result';
import P_user_center from '../pages/p-user_center';
import P_brand from '../pages/p-brand';
import P_brand_detail from '../pages/p-brand_detail';
import P_vehicle_detail from '../pages/p-vehicle-detail';
import P_vehicle from '../pages/p-vehicle';
// 管理后台页面
import AdminDashboard from '../pages/admin/dashboard';
import AdminUserManage from '../pages/admin/user-manage';
import AdminUserCreate from '../pages/admin/user-create';
import AdminUserEdit from '../pages/admin/user-edit';
import AdminUserDetail from '../pages/admin/user-detail';
import AdminRoleManage from '../pages/admin/role-manage';
import AdminRoleEdit from '../pages/admin/role-edit';
import AdminRoleDetail from '../pages/admin/role-detail';
import AdminPermissionManage from '../pages/admin/permission-manage';
import AdminPermissionEdit from '../pages/admin/permission-edit';
import AdminPermissionDetail from '../pages/admin/permission-detail';
import AdminVehicleManage from '../pages/admin/vehicle-manage';
import AdminVehicleEdit from '../pages/admin/vehicle-edit';
import AdminBrandManage from '../pages/admin/brand-manage';
import AdminBrandEdit from '../pages/admin/brand-edit';
import AdminArticleManage from '../pages/admin/article-manage';
import AdminArticleEdit from '../pages/admin/article-edit';
import P_login from '../pages/p-login';
import NotFoundPage from './NotFoundPage';
import ErrorPage from './ErrorPage';

function Listener() {
  const location = useLocation();
  useEffect(() => {
    const pageId = 'P-' + location.pathname.replace('/', '').toUpperCase();
    console.log('当前pageId:', pageId, ', pathname:', location.pathname, ', search:', location.search);
    if (typeof window === 'object' && window.parent && window.parent.postMessage) {
      window.parent.postMessage({
        type: 'chux-path-change',
        pageId: pageId,
        pathname: location.pathname,
        search: location.search,
      }, '*');
    }
  }, [location]);

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

// 使用 createBrowserRouter 创建路由实例
const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <ErrorBoundary>
        <P_login />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/',
    element: <Listener />,
    children: [
      {
    path: '/',
    element: <Navigate to='/home' replace={true} />,
  },
      {
    path: '/home',
    element: (
      <ErrorBoundary>
        <P_home />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/news',
    element: (
      <ErrorBoundary>
        <P_news />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/second-hand',
    element: (
      <ErrorBoundary>
        <P_second_hand />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/second-hand-publish',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_second_hand_publish />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/modification',
    element: (
      <ErrorBoundary>
        <P_modification />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/compare',
    element: (
      <ErrorBoundary>
        <P_compare />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/maintenance',
    element: (
      <ErrorBoundary>
        <P_maintenance />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/vehicle',
    element: (
      <ErrorBoundary>
        <P_vehicle />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },

      {
    path: '/detail',
    element: (
      <ErrorBoundary>
        <P_detail />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/vehicle/:id',
    element: (
      <ErrorBoundary>
        <P_vehicle_detail />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/search-result',
    element: (
      <ErrorBoundary>
        <P_search_result />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/user-center',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_user_center />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/brand',
    element: (
      <ErrorBoundary>
        <P_brand />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/brand-detail',
    element: (
      <ErrorBoundary>
        <P_brand_detail />
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },


      {
    path: '*',
    element: <NotFoundPage />,
  },
    ]
  },
  // 管理后台路由（独立布局）
  {
    path: '/admin',
    element: <Navigate to='/admin/dashboard' replace={true} />,
  },
  {
    path: '/admin/dashboard',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/user-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminUserManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/user-create',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminUserCreate />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/user-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminUserEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/user-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminUserDetail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/role-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminRoleManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/role-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminRoleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/role-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminRoleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/role-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminRoleDetail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/permission-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminPermissionManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/permission-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminPermissionEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/permission-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminPermissionEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/permission-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminPermissionDetail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/vehicle-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminVehicleManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/vehicle-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminVehicleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/vehicle-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminVehicleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/brand-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminBrandManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/brand-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminBrandEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/article-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminArticleManage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/article-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminArticleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/admin/article-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <AdminArticleEdit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  }
]);

export default router;