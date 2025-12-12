import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { LandingPage } from './routes/LandingPage';
import { UserDashboard } from './routes/UserDashboard';
import { UserOrders } from './routes/UserOrders';
import { ReturnRequestForm } from './routes/ReturnRequestForm';
import { UserReturnDetails } from './routes/UserReturnDetails';
import { AdminDashboard } from './routes/AdminDashboard';
import { AdminReviewDetail } from './routes/AdminReviewDetail';
import { AdminAiDecisionDetail } from './routes/AdminAiDecisionDetail';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/user',
    element: <UserDashboard />,
  },
  {
    path: '/user/orders',
    element: <UserOrders />,
  },
  {
    path: '/user/orders/:orderId/return',
    element: <ReturnRequestForm />,
  },
  {
    path: '/user/returns/:orderId',
    element: <UserReturnDetails />,
  },
  {
    path: '/admin',
    element: <AdminDashboard />,
  },
  {
    path: '/admin/reviews/:returnId',
    element: <AdminReviewDetail />,
  },
  {
    path: '/admin/ai-decisions/:returnId',
    element: <AdminAiDecisionDetail />,
  },
]);

export const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};

