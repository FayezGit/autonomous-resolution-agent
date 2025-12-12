import React from 'react';
import { format } from 'date-fns';
import { GlassContainer } from '../Layout/GlassContainer';
import { StatusBadge } from '../Common/StatusBadge';
import { Button } from '../Common/Button';
import { ManualReviewItem } from '../../api/adminApi';

interface ManualReviewCardProps {
  review: ManualReviewItem;
  onSelect: (review: ManualReviewItem) => void;
  reviewType?: 'manual' | 'ai-approved' | 'ai-rejected';
}

export const ManualReviewCard: React.FC<ManualReviewCardProps> = ({ review, onSelect, reviewType = 'manual' }) => {
  const createdDate = new Date(review.created_at);
  const descriptionPreview = review.description.length > 100
    ? `${review.description.substring(0, 100)}...`
    : review.description;

  const getStatus = () => {
    switch (reviewType) {
      case 'manual':
        return 'MANUAL_REVIEW_PENDING';
      case 'ai-approved':
        return 'RETURN_APPROVED';
      case 'ai-rejected':
        return 'RETURN_REJECTED';
      default:
        return 'MANUAL_REVIEW_PENDING';
    }
  };

  const getButtonText = () => {
    switch (reviewType) {
      case 'manual':
        return 'Review';
      case 'ai-approved':
      case 'ai-rejected':
        return 'View Details';
      default:
        return 'Review';
    }
  };

  return (
    <GlassContainer hover className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold">{review.product_name}</h3>
            <StatusBadge status={getStatus()} size="sm" />
          </div>
          <div className="space-y-1 text-sm text-white/70 mb-3">
            <p>Order ID: <span className="text-white">{review.order_id}</span></p>
            <p>Category: <span className="text-white">{review.product_category}</span></p>
            <p>Damage Type: <span className="text-white">{review.damage_type}</span></p>
            <p>Created: <span className="text-white">{format(createdDate, 'MMM dd, yyyy HH:mm')}</span></p>
          </div>
          <p className="text-sm text-white/80 italic">"{descriptionPreview}"</p>
        </div>
        <Button
          size="sm"
          variant="primary"
          onClick={() => onSelect(review)}
        >
          {getButtonText()}
        </Button>
      </div>
    </GlassContainer>
  );
};

