import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { Button } from '../components/Common/Button';
import { Loader } from '../components/Common/Loader';
import { StatusBadge } from '../components/Common/StatusBadge';
import { EmptyState } from '../components/Common/EmptyState';
import { userApi, ReturnWithOrder } from '../api/userApi';
import { format } from 'date-fns';
import { ArrowLeft, RefreshCw, Eye } from 'lucide-react';

type TabType = 'all' | 'pending' | 'approved' | 'rejected' | 'manual-review';

export const UserReturns: React.FC = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [returns, setReturns] = useState<ReturnWithOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadReturns(true);
  }, []);

  const loadReturns = async (showLoading = true) => {
    if (showLoading) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    try {
      const data = await userApi.getAllReturns();
      setReturns(data);
    } catch (error) {
      console.error('Failed to load returns:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const getFilteredReturns = () => {
    switch (activeTab) {
      case 'all':
        return returns;
      case 'pending':
        return returns.filter(r => 
          r.status.includes('PENDING') || 
          r.status === 'PROCESSING'
        );
      case 'approved':
        return returns.filter(r => r.status.includes('APPROVED'));
      case 'rejected':
        return returns.filter(r => r.status.includes('REJECTED'));
      case 'manual-review':
        return returns.filter(r => 
          r.status.includes('MANUAL_REVIEW') || 
          (r.status.includes('APPROVED_MANUAL') || r.status.includes('REJECTED_MANUAL'))
        );
      default:
        return returns;
    }
  };

  const filteredReturns = getFilteredReturns();

  const getTabTitle = () => {
    switch (activeTab) {
      case 'all':
        return 'All Returns';
      case 'pending':
        return 'Pending Returns';
      case 'approved':
        return 'Approved Returns';
      case 'rejected':
        return 'Rejected Returns';
      case 'manual-review':
        return 'Manual Review Returns';
      default:
        return '';
    }
  };

  const getCounts = () => {
    return {
      all: returns.length,
      pending: returns.filter(r => r.status.includes('PENDING') || r.status === 'PROCESSING').length,
      approved: returns.filter(r => r.status.includes('APPROVED')).length,
      rejected: returns.filter(r => r.status.includes('REJECTED')).length,
      manualReview: returns.filter(r => 
        r.status.includes('MANUAL_REVIEW') || 
        r.status.includes('APPROVED_MANUAL') || 
        r.status.includes('REJECTED_MANUAL')
      ).length,
    };
  };

  const counts = getCounts();

  return (
    <MainLayout
      title="My Returns"
      subtitle="View and track all your return requests"
    >
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/user')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'all'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            All Returns
            {counts.all > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-400">
                {counts.all}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'pending'
                ? 'border-yellow-500 text-yellow-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Pending
            {counts.pending > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">
                {counts.pending}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'approved'
                ? 'border-green-500 text-green-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Approved
            {counts.approved > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">
                {counts.approved}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'rejected'
                ? 'border-red-500 text-red-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Rejected
            {counts.rejected > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                {counts.rejected}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('manual-review')}
            className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
              activeTab === 'manual-review'
                ? 'border-purple-500 text-purple-400'
                : 'border-transparent text-white/60 hover:text-white/80'
            }`}
          >
            Manual Review
            {counts.manualReview > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-purple-500/20 text-purple-400">
                {counts.manualReview}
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
          onClick={() => loadReturns(false)}
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader text="Loading returns..." />
        </div>
      ) : filteredReturns.length === 0 ? (
        <EmptyState
          title="No returns found"
          description={
            activeTab === 'all'
              ? "You haven't submitted any return requests yet."
              : `You don't have any ${activeTab} returns.`
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredReturns.map((returnItem) => {
            const order = returnItem.order;
            const createdDate = new Date(returnItem.created_at);
            const hasAdminDecision = returnItem.admin_decision !== null;
            const hasAiDecision = returnItem.ai_decision !== null;

            return (
              <GlassContainer key={returnItem.id} className="p-6 hover:border-white/30 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold">{order.product_name}</h3>
                      <StatusBadge status={returnItem.status} />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                      <div>
                        <span className="text-white/60">Order ID: </span>
                        <span className="font-semibold">{order.order_id}</span>
                      </div>
                      <div>
                        <span className="text-white/60">Category: </span>
                        <span className="font-semibold">{order.product_category}</span>
                      </div>
                      <div>
                        <span className="text-white/60">Damage Type: </span>
                        <span className="font-semibold">{returnItem.damage_type}</span>
                      </div>
                    </div>

                    <div className="mt-2 text-sm text-white/60">
                      Requested on {format(createdDate, 'MMM dd, yyyy HH:mm')}
                    </div>

                    {/* Show decision info */}
                    {hasAdminDecision && (
                      <div className="mt-3 p-3 glass rounded-lg border border-purple-500/30">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-purple-300">Admin Decision:</span>
                          <span className={`text-sm font-bold ${
                            returnItem.admin_decision === 'APPROVED' ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {returnItem.admin_decision}
                          </span>
                        </div>
                        {returnItem.admin_note && (
                          <p className="text-sm text-white/80 mt-1">{returnItem.admin_note}</p>
                        )}
                      </div>
                    )}

                    {hasAiDecision && !hasAdminDecision && (
                      <div className="mt-3 p-3 glass rounded-lg border border-blue-500/30">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-blue-300">AI Decision:</span>
                          <span className={`text-sm font-bold ${
                            returnItem.ai_decision === 'APPROVED' ? 'text-green-400' : 
                            returnItem.ai_decision === 'REJECTED' ? 'text-red-400' : 'text-yellow-400'
                          }`}>
                            {returnItem.ai_decision}
                          </span>
                          {returnItem.ai_confidence && (
                            <span className="text-sm text-white/60">
                              ({(returnItem.ai_confidence * 100).toFixed(0)}% confidence)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/user/returns/${order.order_id}`)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </GlassContainer>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
};

