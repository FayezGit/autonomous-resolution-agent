import React from 'react';
import { ManualReviewCard } from './ManualReviewCard';
import { EmptyState } from '../Common/EmptyState';
import { Loader } from '../Common/Loader';
import { ManualReviewItem } from '../../api/adminApi';

interface ManualReviewListProps {
  reviews: ManualReviewItem[];
  isLoading?: boolean;
  onReviewSelect: (review: ManualReviewItem) => void;
  reviewType?: 'manual' | 'ai-approved' | 'ai-rejected' | 'manual-history';
}

export const ManualReviewList: React.FC<ManualReviewListProps> = ({
  reviews,
  isLoading,
  onReviewSelect,
  reviewType = 'manual',
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader text="Loading reviews..." />
      </div>
    );
  }

  if (reviews.length === 0) {
    const emptyMessages = {
      'manual': { title: 'No pending reviews', description: 'All return requests have been reviewed.' },
      'ai-approved': { title: 'No AI-approved returns', description: 'No returns have been approved by AI yet.' },
      'ai-rejected': { title: 'No AI-rejected returns', description: 'No returns have been rejected by AI yet.' },
      'manual-history': { title: 'No manual review history', description: 'No returns have been manually reviewed yet.' },
    };
    const message = emptyMessages[reviewType];
    return (
      <EmptyState
        title={message.title}
        description={message.description}
      />
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <ManualReviewCard
          key={review.return_id}
          review={review}
          onSelect={onReviewSelect}
          reviewType={reviewType}
        />
      ))}
    </div>
  );
};

