import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MainLayout } from '../components/Layout/MainLayout';
import { GlassContainer } from '../components/Layout/GlassContainer';
import { AiDecisionSummary } from '../components/User/AiDecisionSummary';
import { Button } from '../components/Common/Button';
import { Loader } from '../components/Common/Loader';
import { userApi, ReturnWithOrder } from '../api/userApi';
import { format } from 'date-fns';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { parseMediaFiles } from '../utils/mediaUtils';

export const UserReturnDetails: React.FC = () => {
  const { orderId } = useParams<{ returnId: string }>();
  const navigate = useNavigate();

  const [returnData, setReturnData] = useState<ReturnWithOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const loadReturn = React.useCallback(async (showLoading = true) => {
    if (!orderId) return;
    
    if (showLoading) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    
    try {
      const data = await userApi.getReturn(orderId);
      console.log('Return data loaded:', data);
      setReturnData(data);
      setNotFound(false);
    } catch (error: any) {
      console.error('Failed to load return:', error);
      if (error.response?.status === 404) {
        setNotFound(true);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (orderId) {
      loadReturn(true);
    }
  }, [orderId, loadReturn]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <Loader text="Loading return details..." />
        </div>
      </MainLayout>
    );
  }

  if (!returnData || notFound) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-white/60 mb-2">Return request not found</p>
          <p className="text-sm text-white/40 mb-4">
            No return request exists for this order. You can create one from the order details page.
          </p>
          <Button variant="primary" onClick={() => navigate('/user/orders')} className="mt-4">
            Back to Orders
          </Button>
        </div>
      </MainLayout>
    );
  }

  const order = returnData.order;
  const purchaseDate = new Date(order.purchase_date);
  const createdDate = new Date(returnData.created_at);
  
  // Parse media files (images and videos)
  const { images, videos } = parseMediaFiles(returnData.media_files);
  const videoData = videos.length > 0 ? videos[0] : null;

  // Check if return is still pending
  const isPending = returnData.status.includes('PENDING') || 
                    returnData.status === 'PROCESSING' ||
                    (returnData.status.includes('MANUAL_REVIEW') && !returnData.admin_decision);

  return (
    <MainLayout title="Return Details" subtitle={`Order: ${order.order_id}`}>
      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/user/orders?category=${order.product_category}`)}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Orders
        </Button>
        
        {isPending && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadReturn(false)}
            disabled={isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Status
          </Button>
        )}
      </div>

      <div className="space-y-6">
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

        {/* Return Details */}
        <GlassContainer className="p-6">
          <h2 className="text-xl font-bold mb-4">Return Request Details</h2>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-white/60 mb-1">Damage Type</p>
              <p className="font-semibold">{returnData.damage_type}</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Description</p>
              <p className="text-white/80">{returnData.description}</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Requested On</p>
              <p className="font-semibold">{format(createdDate, 'MMM dd, yyyy HH:mm')}</p>
            </div>
          </div>
        </GlassContainer>

        {/* Images Preview (for damage types that use images) */}
        {returnData.damage_type !== 'FUNCTIONAL' && images.length > 0 && (
          <GlassContainer className="p-6">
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
        {returnData.damage_type === 'FUNCTIONAL' && videoData && (
          <GlassContainer className="p-6">
            <h2 className="text-xl font-bold mb-4">Video Evidence</h2>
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

        {/* AI Decision Summary */}
        <AiDecisionSummary returnData={returnData} />
      </div>
    </MainLayout>
  );
};
