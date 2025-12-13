import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { CategoryGrid } from '../components/User/CategoryGrid';
import { Button } from '../components/Common/Button';
import { FileText } from 'lucide-react';

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleCategorySelect = (category: string) => {
    navigate(`/user/orders?category=${category}`);
  };

  return (
    <MainLayout title="User Dashboard" subtitle="Select a category to view your orders">
      <div className="mb-6 flex justify-end">
        <Button
          variant="secondary"
          onClick={() => navigate('/user/returns')}
        >
          <FileText className="w-4 h-4 mr-2" />
          View All My Returns
        </Button>
      </div>
      <CategoryGrid onCategorySelect={handleCategorySelect} />
    </MainLayout>
  );
};

