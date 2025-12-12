import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { Button } from '../components/Common/Button';
import { Loader } from '../components/Common/Loader';
import { StatusBadge } from '../components/Common/StatusBadge';
import { adminApi, ManualReviewDetail } from '../api/adminApi';
import { format } from 'date-fns';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Common/Toast';
import { parseMediaFiles } from '../utils/mediaUtils';

export const AdminAiDecisionDetail: React.FC = () => {
  const { returnId } = useParams<{ returnId: string }>();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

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
      const data = await adminApi.getAiDecisionDetail(parseInt(returnId));
      setReview(data);
    } catch (error) {
      console.error('Failed to load AI decision details:', error);
      addToast('Failed to load AI decision details', 'error');
      navigate('/admin');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <Loader text="Loading AI decision details..." />
        </div>
      </MainLayout>
    );
  }

  if (!review) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-white/60">AI decision not found</p>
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
  const decision = review.ai_decision || review.decision_type;
  const isApproved = decision === 'APPROVED';
  const isRejected = decision === 'REJECTED';
  const isEscalated = decision === 'ESCALATE_TO_HUMAN';
  
  // Parse media files (images and videos)
  const { images, videos } = parseMediaFiles(review.media_files);
  const videoData = videos.length > 0 ? videos[0] : null;

  return (
    <MainLayout title="AI Decision Details" subtitle={`Return ID: ${review.id}`}>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Info */}
        <GlassContainer className="p-6">
          <h2 className="text-xl font-bold mb-4">Order Information</h2>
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

        {/* AI Decision */}
        <GlassContainer className="p-6">
          <h2 className="text-xl font-bold mb-4">AI Decision</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {isApproved ? (
                <CheckCircle className="w-8 h-8 text-green-400" />
              ) : isRejected ? (
                <XCircle className="w-8 h-8 text-red-400" />
              ) : (
                <Clock className="w-8 h-8 text-yellow-400" />
              )}
              <div>
                <p className="text-sm text-white/60 mb-1">Decision</p>
                <StatusBadge status={review.status} />
                {decision && (
                  <p className="text-sm font-semibold mt-1">
                    {decision === 'APPROVED' ? '✓ APPROVED' :
                     decision === 'REJECTED' ? '✗ REJECTED' :
                     decision === 'ESCALATE_TO_HUMAN' ? '⏳ ESCALATED TO HUMAN' :
                     decision}
                  </p>
                )}
              </div>
            </div>
            {review.ai_confidence !== null && review.ai_confidence !== undefined && (
              <div>
                <p className="text-sm text-white/60 mb-1">Confidence</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white/10 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        isApproved ? 'bg-green-400' : 'bg-red-400'
                      }`}
                      style={{ width: `${(review.ai_confidence * 100).toFixed(0)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold">
                    {(review.ai_confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
            {review.probable_cause && (
              <div>
                <p className="text-sm text-white/60 mb-1">Probable Cause</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-block ${
                  review.probable_cause === 'manufacturing'
                    ? 'bg-green-500/20 text-green-300'
                    : review.probable_cause === 'user_damage'
                    ? 'bg-red-500/20 text-red-300'
                    : 'bg-yellow-500/20 text-yellow-300'
                }`}>
                  {review.probable_cause === 'manufacturing' ? 'Manufacturing Defect' :
                   review.probable_cause === 'user_damage' ? 'User Damage' :
                   'Uncertain'}
                </span>
              </div>
            )}
            {review.escalation_reason && (
              <div>
                <p className="text-sm text-white/60 mb-1">Escalation Reason</p>
                <p className="text-white/80 text-sm">{review.escalation_reason}</p>
              </div>
            )}
            {review.ai_reason && (
              <div>
                <p className="text-sm text-white/60 mb-1">AI Analysis</p>
                <p className="text-white/80 whitespace-pre-wrap">{review.ai_reason}</p>
              </div>
            )}
          </div>
        </GlassContainer>

        {/* Return Details */}
        <GlassContainer className="p-6 lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Return Request</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-white/60 mb-1">Status</p>
              <StatusBadge status={review.status} />
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Damage Type</p>
              <p className="font-semibold">{review.damage_type}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-white/60 mb-1">Description</p>
              <p className="text-white/80">{review.description}</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Requested On</p>
              <p className="font-semibold">{format(createdDate, 'MMM dd, yyyy HH:mm')}</p>
            </div>
          </div>
        </GlassContainer>

        {/* Images Preview (for damage types that use images) */}
        {review.damage_type !== 'FUNCTIONAL' && images.length > 0 && (
          <GlassContainer className="p-6 lg:col-span-2">
            <h2 className="text-xl font-bold mb-4">Image Evidence</h2>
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

        {/* Video Preview (for functional damage) */}
        {review.damage_type === 'FUNCTIONAL' && (
          <GlassContainer className="p-6 lg:col-span-2">
            <h2 className="text-xl font-bold mb-4">Video Evidence</h2>
            {videoData ? (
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
            ) : (
              <div className="aspect-video bg-white/5 rounded-lg flex items-center justify-center">
                <p className="text-white/50">No video available</p>
              </div>
            )}
          </GlassContainer>
        )}
      </div>
    </MainLayout>
  );
};

