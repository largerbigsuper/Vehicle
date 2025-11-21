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
import P_brand_edit from '../pages/p-brand-edit';
import P_brand_manage from '../pages/p-brand-manage';
import P_article_manage from '../pages/p-article-manage';
import P_article_edit from '../pages/p-article-edit';
import P_vehicle_detail from '../pages/p-vehicle-detail';
import P_vehicle_manage from '../pages/p-vehicle-manage';
import P_vehicle_edit from '../pages/p-vehicle-edit';
import P_vehicle from '../pages/p-vehicle';
import P_user_manage from '../pages/p-user-manage';
import P_user_create from '../pages/p-user-create';
import P_user_edit from '../pages/p-user-edit';
import P_role_manage from '../pages/p-role-manage';
import P_role_edit from '../pages/p-role-edit';
import P_role_detail from '../pages/p-role-detail';
import P_permission_manage from '../pages/p-permission-manage';
import P_permission_edit from '../pages/p-permission-edit';
import P_permission_detail from '../pages/p-permission-detail';
import P_user_detail from '../pages/p-user-detail';
import P_admin from '../pages/p-admin';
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
    path: '/brand-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_brand_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/brand-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_brand_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/article-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_article_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/article-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_article_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/article-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_article_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/vehicle-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_vehicle_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/vehicle-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_vehicle_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/vehicle-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_vehicle_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/user-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_user_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/user-create',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_user_create />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/user-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_user_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/role-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_role_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/role-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_role_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/role-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_role_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },

      {
    path: '/permission-manage',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_permission_manage />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/permission-edit',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_permission_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
      {
    path: '/permission-edit/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_permission_edit />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },


      {
    path: '/admin',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_admin />
        </ProtectedRoute>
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
  {
    path: '/user-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_user_detail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/role-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_role_detail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/permission-detail/:id',
    element: (
      <ErrorBoundary>
        <ProtectedRoute>
          <P_permission_detail />
        </ProtectedRoute>
      </ErrorBoundary>
    ),
    errorElement: <ErrorPage />,
  }
  }
]);

export default router;