import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { Button } from '../components/Common/Button';
import { Loader } from '../components/Common/Loader';
import { StatusBadge } from '../components/Common/StatusBadge';
import { adminApi, ManualReviewDetail } from '../api/adminApi';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { parseMediaFiles } from '../utils/mediaUtils';

export const AdminManualHistoryDetail: React.FC = () => {
  const { returnId } = useParams<{ returnId: string }>();
  const navigate = useNavigate();

  const [review, setReview] = useState<ManualReviewDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (returnId) {
      loadReview();
    }
  }, [returnId]);

  const loadReview = async () => {
    if (!returnId) return;
    setIsLoading(true);
    try {
      const data = await adminApi.getManualReviewHistoryDetail(parseInt(returnId));
      setReview(data);
    } catch (error) {
      console.error('Failed to load review:', error);
      navigate('/admin');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <Loader text="Loading review details..." />
        </div>
      </MainLayout>
    );
  }

  if (!review) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-white/60">Review not found</p>
          <Button variant="primary" onClick={() => navigate('/admin')} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </MainLayout>
    );
  }

  const order = review.order;
  const purchaseDate = new Date(order.purchase_date);
  const createdDate = new Date(review.created_at);
  const updatedDate = new Date(review.updated_at);

  const { images, videos } = parseMediaFiles(review.media_files);
  const videoData = videos.length > 0 ? videos[0] : null;

  const isApproved = review.admin_decision === 'APPROVED';

  return (
    <MainLayout
      title="Manual Review History"
      subtitle={`Return ID: ${review.id} | Order: ${order.order_id}`}
    >
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      <div className="space-y-6">
        {/* Admin Decision Summary */}
        <GlassContainer className="p-6">
          <div className="flex items-center gap-4 mb-4">
            {isApproved ? (
              <CheckCircle className="w-12 h-12 text-green-400" />
            ) : (
              <XCircle className="w-12 h-12 text-red-400" />
            )}
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">
                {isApproved ? 'Approved' : 'Rejected'} by Admin
              </h2>
              <StatusBadge status={review.status} />
            </div>
          </div>

          {review.admin_note && (
            <div className="p-4 glass rounded-lg border border-white/20">
              <h4 className="text-sm font-semibold mb-2 text-white/70">Admin Note</h4>
              <p className="text-white/90 leading-relaxed">{review.admin_note}</p>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-white/60">Reviewed On</p>
              <p className="font-semibold">{format(updatedDate, 'MMM dd, yyyy HH:mm')}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Decision</p>
              <p className={`font-semibold ${isApproved ? 'text-green-400' : 'text-red-400'}`}>
                {review.admin_decision}
              </p>
            </div>
          </div>
        </GlassContainer>

        {/* Order Information */}
        <GlassContainer className="p-6">
          <h3 className="text-xl font-bold mb-4">Order Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-white/60">Order ID</p>
              <p className="font-semibold">{order.order_id}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Product Name</p>
              <p className="font-semibold">{order.product_name}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Category</p>
              <p className="font-semibold">{order.product_category}</p>
            </div>
            <div>
              <p className="text-sm text-white/60">Purchase Date</p>
              <p className="font-semibold">{format(purchaseDate, 'MMM dd, yyyy')}</p>
            </div>
          </div>
        </GlassContainer>

        {/* Return Request Details */}
        <GlassContainer className="p-6">
          <h3 className="text-xl font-bold mb-4">Return Request Details</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-white/60 mb-1">Damage Type</p>
              <p className="font-semibold">{review.damage_type}</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Description</p>
              <p className="text-white/80">{review.description}</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Requested On</p>
              <p className="font-semibold">{format(createdDate, 'MMM dd, yyyy HH:mm')}</p>
            </div>
          </div>
        </GlassContainer>

        {/* Images Preview */}
        {review.damage_type !== 'FUNCTIONAL' && images.length > 0 && (
          <GlassContainer className="p-6">
            <h3 className="text-xl font-bold mb-4">Image Evidence</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {images.map((image, index) => (
                <div key={index} className="relative bg-black/20 rounded-lg overflow-hidden">
                  <img
                    src={image.src}
                    alt={`Evidence ${index + 1}`}
                    className="w-full h-auto object-contain max-h-96"
                  />
                </div>
              ))}
            </div>
          </GlassContainer>
        )}

        {/* Video Preview */}
        {review.damage_type === 'FUNCTIONAL' && videoData && (
          <GlassContainer className="p-6">
            <h3 className="text-xl font-bold mb-4">Video Evidence</h3>
            <div className="aspect-video bg-black/20 rounded-lg overflow-hidden">
              <video
                src={videoData.src}
                controls
                className="w-full h-full object-contain"
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </GlassContainer>
        )}
      </div>
    </MainLayout>
  );
};

