import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { CategoryGrid } from '../components/User/CategoryGrid';

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleCategorySelect = (category: string) => {
    navigate(`/user/orders?category=${category}`);
  };

  return (
    <MainLayout title="User Dashboard" subtitle="Select a category to view your orders">
      <CategoryGrid onCategorySelect={handleCategorySelect} />
    </MainLayout>
  );
};

