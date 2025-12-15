import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { ManualReviewList } from '../components/Admin/ManualReviewList';
import { adminApi, ManualReviewItem } from '../api/adminApi';
import { Loader } from '../components/Common/Loader';
import { RefreshCw } from 'lucide-react';
import { Button } from '../components/Common/Button';
import { GlassContainer } from '../components/Layout/GlassContainer';

type TabType = 'manual' | 'ai-approved' | 'ai-rejected' | 'manual-history';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabType>('manual');
  const [manualReviews, setManualReviews] = useState<ManualReviewItem[]>([]);
  const [aiApproved, setAiApproved] = useState<ManualReviewItem[]>([]);
  const [aiRejected, setAiRejected] = useState<ManualReviewItem[]>([]);
  const [manualHistory, setManualHistory] = useState<ManualReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [manual, approved, rejected, history] = await Promise.all([
        adminApi.getManualReviews(),
        adminApi.getAiApprovedReturns(),
        adminApi.getAiRejectedReturns(),
        adminApi.getManualReviewHistory(),
      ]);
      setManualReviews(manual);
      setAiApproved(approved);
      setAiRejected(rejected);
      setManualHistory(history);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSelect = (review: ManualReviewItem, type: TabType) => {
    if (type === 'manual') {
      navigate(`/admin/reviews/${review.return_id}`);
    } else if (type === 'manual-history') {
      navigate(`/admin/manual-history/${review.return_id}`);
    } else {
      navigate(`/admin/ai-decisions/${review.return_id}`);
    }
  };

  const getCurrentReviews = () => {
    switch (activeTab) {
      case 'manual':
        return manualReviews;
      case 'ai-approved':
        return aiApproved;
      case 'ai-rejected':
        return aiRejected;
      case 'manual-history':
        return manualHistory;
      default:
        return [];
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'manual':
        return 'Manual Reviews';
      case 'ai-approved':
        return 'AI-Approved Returns';
      case 'ai-rejected':
        return 'AI-Rejected Returns';
      case 'manual-history':
        return 'Manual Review History';
      default:
        return '';
    }
  };

  return (
    <MainLayout
      title="Admin Dashboard"
      subtitle="Manage return requests and review AI decisions"
    >
      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab('manual')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'manual'
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Manual Reviews
            {manualReviews.length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                {manualReviews.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('manual-history')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'manual-history'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Manual History
            {manualHistory.length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-purple-500/20 text-purple-400">
                {manualHistory.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('ai-approved')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'ai-approved'
                ? 'border-green-500 text-green-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            AI-Approved
            {aiApproved.length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">
                {aiApproved.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('ai-rejected')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'ai-rejected'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            AI-Rejected
            {aiRejected.length > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-orange-500/20 text-orange-400">
                {aiRejected.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">{getTabTitle()}</h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={loadAllData}
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <ManualReviewList
        reviews={getCurrentReviews()}
        isLoading={isLoading}
        onReviewSelect={(review) => handleReviewSelect(review, activeTab)}
        reviewType={activeTab}
      />
    </MainLayout>
  );
};

